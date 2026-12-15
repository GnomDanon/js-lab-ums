import { ApiProperty as Field, ApiPropertyOptional as Optional } from '@nestjs/swagger';
import { Matches, ValidateIf } from 'class-validator';
import { normalized } from './inputs.dto';

const name = /^[\p{L}][\p{L}\p{M}' -]{0,59}$/u;

export class Profile {
	@Field({ example: 'alina.s' })
	@normalized()
	@Matches(/^[a-z0-9_][a-z0-9_.-]{2,29}$/)
	username!: string;

	@Field()
	@Matches(name)
	firstName!: string;

	@Field()
	@Matches(name)
	lastName!: string;

	@Optional()
	@ValidateIf((_, v) => v !== undefined && v !== '')
	@Matches(name)
	middleName?: string;

	@Optional()
	@ValidateIf((_, v) => v !== undefined && v !== '')
	@Matches(/^\+[1-9]\d{7,14}$/)
	phone?: string;
}
