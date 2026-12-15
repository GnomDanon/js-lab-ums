import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { Db } from '../database/db.service';

@Controller()
export class HealthController {
	constructor(private readonly db: Db) {
	}

	@Get('health')
	@ApiOperation({ summary: 'Проверить доступ к PostgreSQL' })
	@ApiOkResponse({ description: 'ok' })
	async health() {
		await this.db.$queryRaw`SELECT 1`;
		return { ok: true };
	}
}
