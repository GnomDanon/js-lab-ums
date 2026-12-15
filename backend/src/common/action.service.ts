import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, Purpose } from '@prisma/client';
import { invalid } from './errors';
import { Tx, Db } from '../database/db.service';
import { Identity } from '../session/identity';
import { Code } from './inputs.dto';
import { later } from './time';

export function action(
	purpose: Purpose,
	data: Prisma.InputJsonObject = {},
	userId?: string,
	sessionId?: string,
	seconds = 600,
) {
	return { purpose, data, userId, sessionId, expiresAt: later(seconds) };
}

export async function take(tx: Tx, id: string, purpose: Purpose, who?: Identity) {
	const op = await tx.action.findUnique({ where: { id } });

	if (!op || op.purpose !== purpose) {
		throw invalid();
	}

	if (who && (who.sub !== op.userId || who.sid !== op.sessionId)) {
		throw invalid();
	}

	const result = await tx.action.deleteMany({
		where: { id, purpose, expiresAt: { gt: new Date() }, attempts: { lt: 5 } },
	});

	if (!result.count) {
		throw invalid();
	}

	return op;
}

@Injectable()
export class ActionService {
	constructor(private readonly db: Db) {
	}

	async start(data: ReturnType<typeof action>) {
		await this.db.action.deleteMany({ where: { expiresAt: { lte: new Date() } } });
		return this.db.action.create({ data, select: { id: true } });
	}

	async check({ id, code }: Code, purpose: Purpose, who?: Identity) {
		const where = {
			id,
			purpose,
			expiresAt: { gt: new Date() },
			attempts: { lt: 5 },
			userId: who?.sub,
			sessionId: who?.sid,
		};

		if (code !== '000000') {
			const failed = await this.db.action.updateMany({ where, data: { attempts: { increment: 1 } } });

			if (!failed.count) {
				throw invalid();
			}

			throw new BadRequestException('Код не подходит. Проверьте шесть цифр.');
		}

		const op = await this.db.action.findFirst({ where });

		if (!op) {
			throw invalid();
		}

		return op;
	}
}
