import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';

export const invalid = () =>
	new BadRequestException('Подтверждение недействительно или истекло. Начните заново.');

export const expired = () => new UnauthorizedException('Сессия истекла. Войдите снова.');

export const duplicate = () =>
	new ConflictException('Этот адрес, имя пользователя или способ входа уже используется.');
