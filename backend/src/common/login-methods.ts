import { BadRequestException } from '@nestjs/common';
import { googleEnabled } from './config';
import { Tx } from '../database/db.service';

export async function ensureLoginMethod(tx: Tx, userId: string) {
	const u = await tx.user.findUniqueOrThrow({
		where: { id: userId },
		select: {
			passwordHash: true,
			google: { select: { userId: true } },
			_count: { select: { passkeys: true } },
		},
	});

	if (!u.passwordHash && !u._count.passkeys && !(googleEnabled && u.google)) {
		throw new BadRequestException('Нельзя удалить последний способ входа. Сначала добавьте другой.');
	}
}
