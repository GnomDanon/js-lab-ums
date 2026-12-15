import cookieParser from 'cookie-parser';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { origin } from '../common/config';
import { ErrorFilter } from './error.filter';
import { invalidFields } from './validation';

export function setupHttp(app: INestApplication) {
	app.setGlobalPrefix('api');
	app.use(cookieParser());
	app.use((req: Request, res: Response, next: NextFunction) => {
		res.setHeader('Cache-Control', 'no-store');
		res.setHeader('Referrer-Policy', 'no-referrer');
		if (!['GET', 'HEAD'].includes(req.method) && req.headers.origin !== origin) {
			return res.status(403).json({ statusCode: 403, message: 'Запрос с неизвестного сайта отклонён.' });
		}
		next();
	});
	app.useGlobalPipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			exceptionFactory: invalidFields,
		}),
	);
	app.useGlobalFilters(new ErrorFilter());
}
