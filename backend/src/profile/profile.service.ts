import { Injectable } from '@nestjs/common';
import { googleEnabled } from '../common/config';
import { duplicate } from '../common/errors';
import { Db } from '../database/db.service';
import { Identity, lockAccount } from '../session/identity';
import { action, take, ActionService } from '../common/action.service';
import { Email, Code } from '../common/inputs.dto';
import { Profile } from '../common/personal.dto';

const profileSelect = {
	id: true,
	username: true,
	firstName: true,
	lastName: true,
	middleName: true,
	phone: true,
	email: true,
} as const;

@Injectable()
export class ProfileService {
	constructor(
		private readonly db: Db,
		private readonly actions: ActionService,
	) {
	}

	profile(who: Identity) {
		return this.db.user.findUniqueOrThrow({ where: { id: who.sub }, select: profileSelect });
	}

	update(who: Identity, data: Profile) {
		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			return tx.user.update({
				where: { id: who.sub },
				data: { ...data, middleName: data.middleName || null, phone: data.phone || null },
				select: profileSelect,
			});
		});
	}

	async security(who: Identity) {
		const u = await this.db.user.findUniqueOrThrow({
			where: { id: who.sub },
			select: {
				passwordHash: true,
				google: { select: { email: true } },
				passkeys: { select: { id: true, name: true, createdAt: true }, orderBy: { createdAt: 'desc' } },
			},
		});

		return {
			hasPassword: !!u.passwordHash,
			google: u.google?.email ?? null,
			googleEnabled,
			passkeys: u.passkeys,
		};
	}

	async email(who: Identity, { email }: Email) {
		if (await this.db.user.findUnique({ where: { email } })) {
			throw duplicate();
		}

		return this.actions.start(action('EMAIL', { email }, who.sub, who.sid));
	}

	async emailConfirm(who: Identity, body: Code) {
		await this.actions.check(body, 'EMAIL', who);

		return this.db.$transaction(async (tx) => {
			await lockAccount(tx, who);
			const op = await take(tx, body.id, 'EMAIL', who);

			await tx.action.deleteMany({
				where: { userId: who.sub, purpose: { in: ['RESET', 'GRANT', 'EMAIL'] } },
			});

			return tx.user.update({
				where: { id: who.sub },
				data: { email: (op.data as { email: string }).email },
				select: profileSelect,
			});
		});
	}
}
