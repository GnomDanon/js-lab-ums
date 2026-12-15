import { BadRequestException, Injectable } from '@nestjs/common';
import { verify } from '@node-rs/argon2';
import { isUUID } from 'class-validator';
import { passwordHash, assertPasswordsMatch } from '../common/crypto';
import { invalid } from '../common/errors';
import { Tx, Db, lockUser } from '../database/db.service';
import { Identity, lockAccount } from '../session/identity';
import { action, take, ActionService } from '../common/action.service';
import { Email, Password, Code } from '../common/inputs.dto';
import { Reset, Change } from './password.dto';

async function replacePassword(tx: Tx, userId: string, passwordHash: string, keep?: string) {
	await tx.user.update({ where: { id: userId }, data: { passwordHash } });
	await tx.action.deleteMany({ where: { userId } });
	await tx.session.deleteMany({ where: { userId, ...(keep ? { id: { not: keep } } : {}) } });
	return { ok: true };
}

@Injectable()
export class PasswordService {
	constructor(
		private readonly db: Db,
		private readonly actions: ActionService,
	) {
	}

	async start({ email }: Email) {
		const user = await this.db.user.findUnique({ where: { email } });
		// Return the same shape for unknown and passwordless accounts.
		return this.actions.start(action('RESET', { email }, user?.passwordHash ? user.id : undefined));
	}

	async verify(body: Code) {
		const op = await this.actions.check(body, 'RESET');
		if (!op.userId) {
			throw invalid();
		}

		const userId = op.userId;

		return this.db.$transaction(async (tx) => {
			await lockUser(tx, userId);
			await take(tx, op.id, 'RESET');

			const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
			if (user.email !== (op.data as { email: string }).email || !user.passwordHash) {
				throw invalid();
			}

			return tx.action.create({
				data: action('GRANT', {}, userId, undefined, 300),
				select: { id: true },
			});
		});
	}

	async reset(body: Reset) {
		assertPasswordsMatch(body);

		const op = await this.db.action.findFirst({ where: { id: body.id, purpose: 'GRANT' } });
		if (!op?.userId) {
			throw invalid();
		}

		const userId = op.userId;
		const hash = await passwordHash(body.password);

		return this.db.$transaction(async (tx) => {
			await lockUser(tx, userId);
			await take(tx, body.id, 'GRANT');
			return replacePassword(tx, userId, hash);
		});
	}

	async change(who: Identity, body: Change) {
		assertPasswordsMatch(body);

		const user = await this.db.user.findUniqueOrThrow({ where: { id: who.sub } });
		if (!user.passwordHash || !(await verify(user.passwordHash, body.current))) {
			throw new BadRequestException('Текущий пароль неверен.');
		}

		if (body.current === body.password) {
			throw new BadRequestException('Новый пароль должен отличаться от текущего.');
		}

		const hash = await passwordHash(body.password);

		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);

			const current = await tx.user.findUniqueOrThrow({ where: { id: who.sub } });
			if (current.passwordHash !== user.passwordHash) {
				throw invalid();
			}

			return replacePassword(tx, who.sub, hash, who.sid);
		});
	}

	async set(who: Identity, body: Password, id: unknown) {
		assertPasswordsMatch(body);

		if (typeof id !== 'string' || !isUUID(id, '4')) {
			throw invalid();
		}

		const hash = await passwordHash(body.password);

		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			await take(tx, id, 'SET_PASSWORD', who);

			const user = await tx.user.findUniqueOrThrow({ where: { id: who.sub } });
			if (user.passwordHash) {
				throw invalid();
			}

			return replacePassword(tx, who.sub, hash, who.sid);
		});
	}
}
