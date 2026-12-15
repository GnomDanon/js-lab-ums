import { Controller, Body, Get, Patch, Post, HttpCode } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Identity, Current } from '../session/identity';
import { Authenticated } from '../session/auth.guard';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Email, Code } from '../common/inputs.dto';
import { Ticket } from '../common/responses.dto';
import { Profile } from '../common/personal.dto';
import { ProfileService } from './profile.service';

@ApiTags('Личный кабинет')
@Authenticated()
@Controller('me')
export class ProfileController {
	constructor(private readonly profiles: ProfileService) {
	}

	@Get()
	@ApiOperation({ summary: 'Получить профиль' })
	@ApiOkResponse({ description: 'id, username, email, firstName, lastName, middleName, phone' })
	profile(@Current() who: Identity) {
		return this.profiles.profile(who);
	}

	@Patch()
	@ApiOperation({ summary: 'Сохранить персональные данные' })
	@ApiOkResponse({ description: 'Обновлённый профиль' })
	update(@Current() who: Identity, @Body() body: Profile) {
		return this.profiles.update(who, body);
	}

	@Get('security')
	@ApiOperation({ summary: 'Получить способы входа' })
	@ApiOkResponse({ description: 'hasPassword, google, googleEnabled, passkeys' })
	security(@Current() who: Identity) {
		return this.profiles.security(who);
	}

	@Post('email')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Начать смену почты' })
	@ApiOkResponse({ type: Ticket, description: 'Идентификатор запроса' })
	email(@Current() who: Identity, @Body() body: Email) {
		return this.profiles.email(who, body);
	}

	@Post('email/confirm')
	@HttpCode(200)
	@SensitiveRateLimit()
	@ApiOperation({ summary: 'Подтвердить смену почты', operationId: 'ProfileController_emailConfirm' })
	@ApiOkResponse({ description: 'Обновлённый профиль' })
	confirm(@Current() who: Identity, @Body() body: Code) {
		return this.profiles.emailConfirm(who, body);
	}
}
