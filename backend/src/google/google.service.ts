import { Injectable } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { random, digest } from '../common/crypto';
import { invalid, duplicate } from '../common/errors';
import { Db, lockUser } from '../database/db.service';
import { Identity, lockAccount } from '../session/identity';
import { matchesRefreshToken } from '../session/rotation';
import { SessionService } from '../session/session.service';
import { action, take, ActionService } from '../common/action.service';
import { ensureLoginMethod } from '../common/login-methods';
import { createGrant } from '../common/password-grant';
import { Flow, Context, GoogleIdentity, GoogleProvider } from './google.provider';

@Injectable()
export class GoogleService {
	constructor(
		private readonly db: Db,
		private readonly actions: ActionService,
		private readonly provider: GoogleProvider,
		private readonly sessions: SessionService,
	) {
	}

	async start(mode: Flow, remember: boolean, who?: Identity) {
		const { codeVerifier, codeChallenge } = await this.provider.prepare();

		const browser = random(),
			nonce = random();

		const { id } = await this.actions.start(
			action(
				'OAUTH',
				{ mode, remember, nonce, verifier: codeVerifier, bindingHash: digest(browser) },
				who?.sub,
				who?.sid,
				300,
			),
		);

		return { browser, url: this.provider.url(id, codeChallenge!, nonce) };
	}

	unlink(who: Identity) {
		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			await tx.google.delete({ where: { userId: who.sub } });
			await tx.action.deleteMany({
				where: { userId: who.sub, purpose: { in: ['OAUTH', 'SET_PASSWORD'] } },
			});
			await ensureLoginMethod(tx, who.sub);
			return { ok: true };
		});
	}

	async consume(state: string, browser: unknown) {
		if (!isUUID(state, '4') || typeof browser !== 'string') {
			throw invalid();
		}

		const entry = await this.db.action.findFirst({ where: { id: state, purpose: 'OAUTH' } });

		if (!entry) {
			throw invalid();
		}

		const context = entry.data as unknown as Context;
		if (context.bindingHash !== digest(browser)) {
			throw invalid();
		}

		await take(this.db, state, 'OAUTH');
		const who = entry.userId && entry.sessionId ? { sub: entry.userId, sid: entry.sessionId } : undefined;
		return { context, who };
	}

	async finish(code: string, context: Context, who: Identity | undefined, refresh: unknown) {
		if (typeof code !== 'string' || !code) {
			throw invalid();
		}

		const profile = await this.provider.identity(code, context);
		if (context.mode === 'login') {
			return { mode: 'login', issued: await this.signIn(profile, context.remember) } as const;
		}

		if (!who || typeof refresh !== 'string') {
			throw invalid();
		}

		return this.db.$transaction(async (tx) => {
			const session = await lockAccount(tx, who);
			if (!matchesRefreshToken(session, refresh)) {
				throw invalid();
			}

			const userId = who.sub;
			const { subject, email } = profile;
			if (context.mode === 'link') {
				await tx.google.create({ data: { userId, subject, email } });
				return { mode: 'linked' } as const;
			}

			const google = await tx.google.findUnique({ where: { userId } });
			if (google?.subject !== subject) {
				throw invalid();
			}

			return { mode: 'verified', id: await createGrant(tx, who) } as const;
		});
	}

	private signIn(profile: GoogleIdentity, remember: boolean) {
		const { subject, email, firstName, lastName } = profile;

		return this.db.$transaction(async (tx) => {
			const link = await tx.google.findUnique({ where: { subject } });
			if (link) {
				await lockUser(tx, link.userId);
				const current = await tx.google.findUnique({ where: { subject } });

				if (current?.userId !== link.userId) {
					throw invalid();
				}

				await tx.google.update({ where: { subject }, data: { email } });
				return this.sessions.open(tx, link.userId, remember);
			}

			if (await tx.user.findUnique({ where: { email } })) {
				throw duplicate();
			}

			const username = 'user_' + random().slice(0, 12).toLowerCase();
			const u = await tx.user.create({
				data: { username, email, firstName, lastName, google: { create: { subject, email } } },
			})

			return this.sessions.open(tx, u.id, remember)
		})
	}
}
