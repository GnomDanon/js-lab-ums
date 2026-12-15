import { Controller, Body, Post, HttpCode } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SensitiveRateLimit } from '../http/rate-limit';
import { Email, Code } from '../common/inputs.dto';
import { Ticket } from '../common/responses.dto';
import { Reset } from './password.dto';
import { PasswordService } from './password.service';

@ApiTags('Восстановление')
@Controller('recovery')
export class RecoveryController {
	constructor(private readonly passwords: PasswordService) {
	}

	@Post()
	@SensitiveRateLimit()
	@HttpCode(200)
	@ApiOperation({ summary: 'Начать восстановление' })
	@ApiOkResponse({ type: Ticket, description: 'Идентификатор запроса' })
	start(@Body() body: Email) {
		return this.passwords.start(body);
	}

	@Post('verify')
	@SensitiveRateLimit()
	@HttpCode(200)
	@ApiOperation({ summary: 'Проверить код восстановления' })
	@ApiOkResponse({ type: Ticket, description: 'Одноразовый id для сброса на 5 минут' })
	verify(@Body() body: Code) {
		return this.passwords.verify(body);
	}

	@Post('reset')
	@SensitiveRateLimit()
	@HttpCode(200)
	@ApiOperation({ summary: 'Сбросить пароль и отозвать сессии' })
	@ApiOkResponse({ description: 'Пароль заменён' })
	reset(@Body() body: Reset) {
		return this.passwords.reset(body);
	}
}
