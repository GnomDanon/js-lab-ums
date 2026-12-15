import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Session } from '@prisma/client';
import { random, digest } from '../common/crypto';
import { expired } from '../common/errors';
import { Tx, Db } from '../database/db.service';
import { later } from '../common/time';
import { withinRotationGrace } from './rotation';

export interface IssuedSession {
	accessToken: string;
	sessionId: string;
	refreshToken: string;
	expires?: Date;
}

@Injectable()
export class SessionService {
	constructor(
		private readonly db: Db,
		private readonly jwt: JwtService,
	) {
	}

	async open(tx: Tx, userId: string, remember = false) {
		const token = random();

		const row = await tx.session.create({
			data: {
				userId,
				remember,
				expiresAt: later(remember ? 30 * 86400 : 12 * 3600),
				refreshHash: digest(token),
			},
		});

		return this.issue(row, token);
	}

	private issue(row: Session, token: string): IssuedSession {
		const accessToken = this.jwt.sign(
			{ sid: row.id, sub: row.userId },
			{ algorithm: 'HS256', issuer: 'ums', expiresIn: 300 },
		);

		return {
			accessToken,
			sessionId: row.id,
			refreshToken: token,
			expires: row.remember ? row.expiresAt : undefined,
		};
	}

	async rotate(value: unknown) {
		if (typeof value !== 'string' || !value) {
			throw expired();
		}

		const hash = digest(value);
		const token = random();

		// Conditional UPDATE serializes concurrent uses of a cookie in PostgreSQL.
		const rows = await this.db.session.updateManyAndReturn({
			where: { refreshHash: hash, expiresAt: { gt: new Date() } },
			data: { refreshHash: digest(token), previousHash: hash, rotatedAt: new Date() },
		});

		if (rows[0]) {
			return this.issue(rows[0], token);
		}

		const prior = await this.db.session.findUnique({ where: { previousHash: hash } });
		if (prior?.rotatedAt && prior.expiresAt > new Date()) {
			if (withinRotationGrace(prior)) {
				throw new ConflictException('Сессия уже обновляется.');
			}
			await this.db.session.deleteMany({ where: { id: prior.id, previousHash: hash } });
		}

		// Never overwrite the winning Set-Cookie on a delayed error response.
		throw expired();
	}

	async logout(value: unknown) {
		if (typeof value === 'string' && value) {
			const h = digest(value);
			await this.db.session.deleteMany({ where: { OR: [{ refreshHash: h }, { previousHash: h }] } });
		}
	}
}
