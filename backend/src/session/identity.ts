import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { expired } from '../common/errors';
import { Tx, lockUser } from '../database/db.service';

export type Identity = { sub: string; sid: string }
export const Current = createParamDecorator(
	(_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest().identity as Identity,
);

export async function active(tx: Tx, { sid, sub }: Identity) {
	const session = await tx.session.findFirst({
		where: { id: sid, userId: sub, expiresAt: { gt: new Date() } },
	});

	if (!session) {
		throw expired();
	}

	return session;
}

export async function lockAccount(tx: Tx, id: Identity) {
	await lockUser(tx, id.sub);
	return active(tx, id);
}
