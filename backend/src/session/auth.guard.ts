import { ApiBearerAuth } from '@nestjs/swagger';
import { applyDecorators, UseGuards, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { expired } from '../common/errors';
import { Db } from '../database/db.service';
import { Identity, active } from './identity';

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(
		private readonly db: Db,
		private readonly jwt: JwtService,
	) {
	}

	async canActivate(ctx: ExecutionContext) {
		const req = ctx.switchToHttp().getRequest<Request & { identity: Identity }>();
		const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];

		if (!token) {
			throw expired();
		}

		try {
			req.identity = this.jwt.verify<Identity>(token, { algorithms: ['HS256'], issuer: 'ums' });
		} catch {
			throw expired();
		}

		await active(this.db, req.identity);
		return true;
	}
}

export function Authenticated() {
	return applyDecorators(UseGuards(AuthGuard), ApiBearerAuth());
}
