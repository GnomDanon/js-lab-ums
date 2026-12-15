import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { refreshCookie } from '../session/session-cookie';

export function setupDocs(app: INestApplication) {
	const config = new DocumentBuilder()
		.setTitle('UMS')
		.setVersion('1.0')
		.setDescription(
			'Локальный стенд. Для записи требуется Origin приложения. Демонстрационный код 000000. JWT передаётся в Authorize. Формат ошибок {statusCode, message}.',
		)
		.addBearerAuth()
		.addCookieAuth(refreshCookie)
		.addGlobalResponse(
			{ status: 400, description: 'Неверные данные или истёкшее подтверждение' },
			{ status: 401, description: 'Нет действующего подтверждения входа' },
			{ status: 403, description: 'Недопустимый Origin' },
			{ status: 409, description: 'Конфликт уникальности или конкурентная ротация' },
			{ status: 429, description: 'Исчерпан лимит запросов' },
		)
		.build();
	SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
}
