import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

import { invalid, duplicate } from '../common/errors';

@Catch()
export class ErrorFilter implements ExceptionFilter {
	catch(e: unknown, host: ArgumentsHost) {
		const res = host.switchToHttp().getResponse<Response>();

		if (e instanceof Prisma.PrismaClientKnownRequestError) {
			if (e.code === 'P2002') {
				e = duplicate();
			} else if (e.code === 'P2025') {
				e = invalid();
			}
		}

		const status = e instanceof HttpException ? e.getStatus() : 500;
		let message = 'Не удалось выполнить операцию. Попробуйте позже.';

		if (e instanceof HttpException && status < 500) {
			message = e.message;
		}

		if (status === 429) {
			message = 'Слишком много попыток. Подождите минуту.';
		}

		if (status === 503 && e instanceof ServiceUnavailableException) {
			message = e.message;
		}

		res.status(status).json({ statusCode: status, message });
	}
}
