import {
	ConflictException,
	Controller,
	Body,
	Get,
	Post,
	Delete,
	HttpCode,
	Query,
	Req,
	Res,
} from '@nestjs/common';
import { ApiFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { secure } from '../common/config';
import { Identity, Current } from '../session/identity';
import { Authenticated } from '../session/auth.guard';
import { refreshCookie, sendSession } from '../session/session-cookie';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Remember } from '../common/inputs.dto';
import { sendGrant } from '../common/password-grant';
import { Flow } from './google.provider';
import { GoogleService } from './google.service';

const binding = 'ums_oauth';
const flags = { httpOnly: true, secure, sameSite: 'lax', path: '/api/auth/google/callback' } as const;

@ApiTags('Google OIDC')
@Controller()
export class GoogleController {
	constructor(private readonly google: GoogleService) {
	}

	private async start(res: Response, mode: Flow, remember: boolean, who?: Identity) {
		const { browser, url } = await this.google.start(mode, remember, who);
		res.cookie(binding, browser, { ...flags, maxAge: 300000 });
		return { url };
	}

	@Post('google/login')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Начать вход или регистрацию Google' })
	@ApiOkResponse({ description: 'url для перехода в Google' })
	login(@Body() dto: Remember, @Res({ passthrough: true }) res: Response) {
		return this.start(res, 'login', dto.remember);
	}

	@Post('me/google/link')
	@Authenticated()
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Начать привязку Google' })
	@ApiOkResponse({ description: 'url для перехода в Google' })
	link(@Current() who: Identity, @Res({ passthrough: true }) res: Response) {
		return this.start(res, 'link', false, who);
	}

	@Post('me/google/reauth')
	@Authenticated()
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Повторно проверить Google для установки пароля' })
	@ApiOkResponse({ description: 'url для перехода в Google' })
	reauth(@Current() who: Identity, @Res({ passthrough: true }) res: Response) {
		return this.start(res, 'reauth', false, who);
	}

	@Delete('me/google')
	@Authenticated()
	@ApiOperation({ summary: 'Отвязать Google' })
	@ApiOkResponse({ description: 'Связь удалена' })
	unlink(@Current() who: Identity) {
		return this.google.unlink(who);
	}

	@Get('auth/google/callback')
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Завершить обмен кода у провайдера' })
	@ApiFoundResponse({ description: 'Перенаправление в приложение' })
	async callback(
		@Query('state') state: string,
		@Query('code') code: string,
		@Req() req: Request,
		@Res() res: Response,
	) {
		let target = '/login';

		try {
			const { context, who } = await this.google.consume(state, req.cookies[binding]);
			res.clearCookie(binding, flags);

			if (context.mode !== 'login') {
				target = '/security';
			}

			const result = await this.google.finish(code, context, who, req.cookies[refreshCookie]);

			if (result.mode === 'login') {
				sendSession(res, result.issued);
				return res.redirect('/?google=login');
			}

			if (result.mode === 'verified') {
				sendGrant(res, result.id);
			}

			return res.redirect('/security?google=' + result.mode);
		} catch (error) {
			const conflict = error instanceof ConflictException && target === '/login';
			return res.redirect(target + '?google=' + (conflict ? 'exists' : 'failed'));
		}
	}
}
