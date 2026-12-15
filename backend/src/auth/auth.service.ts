import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { verify } from '@node-rs/argon2';
import { random, passwordHash, assertPasswordsMatch } from '../common/crypto';
import { duplicate } from '../common/errors';
import { Db, lockUser } from '../database/db.service';
import { SessionService } from '../session/session.service';
import { action, take, ActionService } from '../common/action.service';
import { Code } from '../common/inputs.dto';
import { Signup, Login } from './auth.dto';

@Injectable()
export class AuthService {
	private readonly dummy = passwordHash(random());

	constructor(
		private readonly db: Db,
		private readonly actions: ActionService,
		private readonly sessions: SessionService,
	) {
	}

	async register(body: Signup) {
		assertPasswordsMatch(body);

		const { password, username, email, firstName, lastName, middleName, phone } = body;
		const profile = { username, email, firstName, lastName, middleName, phone };

		if (await this.db.user.findFirst({ where: { OR: [{ username }, { email }] } })) {
			throw duplicate();
		}

		return this.actions.start(
			action('SIGNUP', { ...profile, passwordHash: await passwordHash(password) }),
		);
	}

	async confirm(body: Code) {
		await this.actions.check(body, 'SIGNUP');

		return this.db.$transaction(async (tx) => {
			const op = await take(tx, body.id, 'SIGNUP');
			const user = await tx.user.create({ data: op.data as unknown as Prisma.UserCreateInput });
			return this.sessions.open(tx, user.id);
		});
	}

	async login({ login, password, remember }: Login) {
		const user = await this.db.user.findUnique({
			where: login.includes('@') ? { email: login } : { username: login },
		});

		const valid = await verify(user?.passwordHash || (await this.dummy), password);
		const denied = new UnauthorizedException('Неверный логин или пароль.');

		if (!valid || !user?.passwordHash) {
			throw denied;
		}

		return this.db.$transaction(async (tx) => {
			await lockUser(tx, user.id);
			const fresh = await tx.user.findUnique({ where: { id: user.id } });

			if (
				!fresh ||
				fresh.passwordHash !== user.passwordHash ||
				![fresh.email, fresh.username].includes(login)
			) {
				throw denied;
			}

			return this.sessions.open(tx, user.id, remember);
		});
	}
}
