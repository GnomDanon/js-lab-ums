import { ApiProperty as Field, ApiPropertyOptional as Optional } from '@nestjs/swagger';
import { IsUUID, IsBoolean, IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export const normalized = () =>
	Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

export class Email {
	@Field()
	@normalized()
	@IsEmail()
	@MaxLength(254)
	email!: string;
}

export class Password {
	@Field({ minLength: 10, maxLength: 128, format: 'password' })
	@Length(10, 128)
	@Matches(/\S/)
	password!: string;

	@Field({ format: 'password' })
	@IsString()
	confirm!: string;
}

export class Remember {
	@Optional({ default: false })
	@IsBoolean()
	remember = false;
}

export class Code {
	@Field()
	@IsUUID('4')
	id!: string;

	@Field({ example: '000000' })
	@Matches(/^\d{6}$/)
	code!: string;
}
