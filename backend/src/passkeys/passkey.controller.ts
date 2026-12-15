import { Controller, Body, Get, Post, Delete, HttpCode, Param, Res } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { Identity, Current } from '../session/identity';
import { Authenticated } from '../session/auth.guard';
import { sendSession } from '../session/session-cookie';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Tokens } from '../common/responses.dto';
import { Enrollment, Assertion } from './passkey.dto';
import { PasskeyService } from './passkey.service';

@ApiTags('Ключи доступа')
@Controller()
export class PasskeyController {
	constructor(private readonly keys: PasskeyService) {
	}

	@Get('me/passkeys')
	@Authenticated()
	@ApiOperation({ summary: 'Перечислить ключи' })
	@ApiOkResponse({ description: 'Массив id, name и createdAt' })
	list(@Current() who: Identity) {
		return this.keys.list(who);
	}

	@Post('me/passkeys/options')
	@Authenticated()
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Запросить параметры регистрации' })
	@ApiOkResponse({ description: 'id и options для startRegistration' })
	createOptions(@Current() who: Identity) {
		return this.keys.createOptions(who);
	}

	@Post('me/passkeys')
	@Authenticated()
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Сохранить проверенный ключ' })
	@ApiCreatedResponse({ description: 'id, name и createdAt' })
	enroll(@Current() who: Identity, @Body() dto: Enrollment) {
		return this.keys.enroll(who, dto);
	}

	@Delete('me/passkeys/:id')
	@Authenticated()
	@ApiOperation({ summary: 'Удалить ключ' })
	@ApiOkResponse({ description: 'Ключ удалён' })
	remove(@Current() who: Identity, @Param('id') id: string) {
		return this.keys.remove(who, id);
	}

	@Post('passkeys/options')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Получить запрос WebAuthn' })
	@ApiOkResponse({ description: 'id и options для startAuthentication' })
	loginOptions() {
		return this.keys.loginOptions();
	}

	@Post('passkeys/login')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Проверить подпись и войти' })
	@ApiOkResponse({ type: Tokens, description: 'JWT и идентификатор сессии, refresh в Set-Cookie' })
	async login(@Body() dto: Assertion, @Res({ passthrough: true }) res: Response) {
		return sendSession(res, await this.keys.login(dto));
	}
}
