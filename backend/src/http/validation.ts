import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

const fields: Record<string, string> = {
	firstName: 'имя',
	lastName: 'фамилия',
	middleName: 'отчество',
	phone: 'телефон',
	username: 'имя пользователя',
	email: 'почта',
	password: 'пароль',
	confirm: 'подтверждение пароля',
	code: 'код',
	current: 'текущий пароль',
	name: 'название',
	login: 'логин',
};

export function invalidFields(errors: ValidationError[]) {
	const labels = errors.map(({ property }) =>
		Object.hasOwn(fields, property) ? fields[property] : 'значение',
	);
	return new BadRequestException('Проверьте поля формы (' + labels.join(', ') + ').');
}
