import { Controller, Body, Post, HttpCode, Req, Res } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { refreshCookie, sendSession, clearSessionCookie } from '../session/session-cookie';
import { SessionService } from '../session/session.service';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Code } from '../common/inputs.dto';
import { Ticket, Tokens } from '../common/responses.dto';
import { Signup, Login } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Вход и сессии')
@Controller('auth')
export class AuthController {
	constructor(
		private readonly auth: AuthService,
		private readonly sessions: SessionService,
	) {
	}

	@Post('register')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Начать регистрацию' })
	@ApiOkResponse({ type: Ticket, description: 'Идентификатор заявки на 10 минут' })
	register(@Body() body: Signup) {
		return this.auth.register(body);
	}

	@Post('confirm')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Подтвердить регистрацию и войти' })
	@ApiOkResponse({ type: Tokens, description: 'JWT и идентификатор сессии, refresh в Set-Cookie' })
	async confirm(@Body() body: Code, @Res({ passthrough: true }) res: Response) {
		return sendSession(res, await this.auth.confirm(body));
	}

	@Post('login')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Войти по имени или почте' })
	@ApiOkResponse({ type: Tokens, description: 'JWT и идентификатор сессии, refresh в Set-Cookie' })
	async login(@Body() body: Login, @Res({ passthrough: true }) res: Response) {
		return sendSession(res, await this.auth.login(body));
	}

	@Post('refresh')
	@HttpCode(200)
	@ApiCookieAuth()
	@ApiOperation({ summary: 'Заменить refresh и получить JWT' })
	@ApiOkResponse({
		type: Tokens,
		description: 'Новый JWT и идентификатор сессии, новый refresh в Set-Cookie',
	})
	async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return sendSession(res, await this.sessions.rotate(req.cookies[refreshCookie]));
	}

	@Post('logout')
	@HttpCode(200)
	@ApiCookieAuth()
	@ApiOperation({ summary: 'Завершить сеанс' })
	@ApiOkResponse({ description: 'Cookie удалена' })
	async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		await this.sessions.logout(req.cookies[refreshCookie]);
		clearSessionCookie(res);
		return { ok: true };
	}
}
