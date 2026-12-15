import { Controller, Body, Post, HttpCode, Req, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Identity, Current } from '../session/identity';
import { Authenticated } from '../session/auth.guard';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Password } from '../common/inputs.dto';
import { Change } from './password.dto';
import { grantCookie, grantPath } from '../common/password-grant';
import { PasswordService } from './password.service';

@ApiTags('Личный кабинет')
@Authenticated()
@Controller('me/password')
export class PasswordController {
	constructor(private readonly passwords: PasswordService) {
	}

	@Post()
	@SensitiveRateLimit()
	@HttpCode(200)
	@ApiOperation({ summary: 'Изменить пароль', operationId: 'ProfileController_change' })
	@ApiOkResponse({ description: 'Другие сессии отозваны' })
	change(@Current() who: Identity, @Body() body: Change) {
		return this.passwords.change(who, body);
	}

	@Post('set')
	@SensitiveRateLimit()
	@HttpCode(200)
	@ApiOperation({
		summary: 'Задать первый пароль после проверки Google',
		operationId: 'ProfileController_set',
	})
	@ApiOkResponse({ description: 'Первый пароль установлен' })
	async set(
		@Current() who: Identity,
		@Body() body: Password,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response,
	) {
		const result = await this.passwords.set(who, body, req.cookies[grantCookie]);
		res.clearCookie(grantCookie, { path: grantPath });
		return result;
	}
}
