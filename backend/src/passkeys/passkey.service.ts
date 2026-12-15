import { BadRequestException, Injectable } from '@nestjs/common';
import {
	generateRegistrationOptions,
	generateAuthenticationOptions,
	verifyAuthenticationResponse,
	verifyRegistrationResponse,
	AuthenticatorTransportFuture,
} from '@simplewebauthn/server';
import { origin } from '../common/config';
import { invalid } from '../common/errors';
import { Db, lockUser } from '../database/db.service';
import { Identity, lockAccount } from '../session/identity';
import { SessionService } from '../session/session.service';
import { action, take, ActionService } from '../common/action.service';
import { Enrollment, Assertion } from './passkey.dto';
import { ensureLoginMethod } from '../common/login-methods';

const rpID = new URL(origin).hostname;
const failed = () => new BadRequestException('Проверка ключа доступа не пройдена. Повторите попытку.');
const publicFields = { id: true, name: true, createdAt: true };

@Injectable()
export class PasskeyService {
	constructor(
		private readonly db: Db,
		private readonly actions: ActionService,
		private readonly sessions: SessionService,
	) {
	}

	list(who: Identity) {
		return this.db.passkey.findMany({
			where: { userId: who.sub },
			select: publicFields,
			orderBy: { createdAt: 'desc' },
		});
	}

	async createOptions(who: Identity) {
		const u = await this.db.user.findUniqueOrThrow({
			where: { id: who.sub },
			include: { passkeys: true },
		});

		const options = await generateRegistrationOptions({
			rpName: 'UMS',
			rpID,
			userName: u.username,
			userID: new TextEncoder().encode(u.id),
			userDisplayName: u.firstName + ' ' + u.lastName,
			attestationType: 'none',
			authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
			excludeCredentials: u.passkeys.map((p) => ({
				id: p.id,
				transports: p.transports as AuthenticatorTransportFuture[],
			})),
		});

		const { id } = await this.actions.start(
			action('ENROLL', { challenge: options.challenge }, who.sub, who.sid, 180),
		);

		return { id, options };
	}

	async enroll(who: Identity, dto: Enrollment) {
		const op = await take(this.db, dto.id, 'ENROLL', who);

		const { verified, registrationInfo: info } = await verifyRegistrationResponse({
			response: dto.response,
			expectedChallenge: (op.data as { challenge: string }).challenge,
			expectedOrigin: origin,
			expectedRPID: rpID,
			requireUserVerification: true,
		}).catch(() => {
			throw failed();
		});

		if (!verified || !info) {
			throw failed();
		}

		const c = info.credential;

		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			return tx.passkey.create({
				data: {
					id: c.id,
					name: dto.name.trim(),
					publicKey: new Uint8Array(c.publicKey),
					counter: c.counter,
					userId: who.sub,
					transports: c.transports ?? [],
				},
				select: publicFields,
			});
		});
	}

	async remove(who: Identity, id: string) {
		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			const result = await tx.passkey.deleteMany({ where: { userId: who.sub, id } });
			if (!result.count) {
				throw invalid();
			}
			await ensureLoginMethod(tx, who.sub);
			return { ok: true };
		});
	}

	async loginOptions() {
		const options = await generateAuthenticationOptions({ rpID, userVerification: 'required' });
		const { id } = await this.actions.start(
			action('LOGIN', { challenge: options.challenge }, undefined, undefined, 180),
		);
		return { id, options };
	}

	async login(dto: Assertion) {
		const op = await take(this.db, dto.id, 'LOGIN');

		if (typeof dto.response.id !== 'string') {
			throw failed();
		}

		const key = await this.db.passkey.findUnique({ where: { id: dto.response.id } });
		if (!key) {
			throw failed();
		}

		const handle = dto.response.response?.userHandle;
		if (!handle || handle !== Buffer.from(key.userId).toString('base64url')) {
			throw failed();
		}

		const result = await verifyAuthenticationResponse({
			response: dto.response,
			expectedOrigin: origin,
			expectedRPID: rpID,
			requireUserVerification: true,
			expectedChallenge: (op.data as { challenge: string }).challenge,
			credential: {
				id: key.id,
				publicKey: new Uint8Array(key.publicKey),
				counter: Number(key.counter),
				transports: key.transports as AuthenticatorTransportFuture[],
			},
		}).catch(() => {
			throw failed();
		});

		if (!result.verified) {
			throw failed();
		}

		return this.db.$transaction(async (tx) => {
			await lockUser(tx, key.userId);
			const update = await tx.passkey.updateMany({
				where: { id: key.id, userId: key.userId, counter: key.counter },
				data: { counter: result.authenticationInfo.newCounter },
			});

			if (!update.count) {
				throw failed();
			}

			return this.sessions.open(tx, key.userId, dto.remember);
		});
	}
}
