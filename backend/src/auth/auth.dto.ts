import { ApiProperty as Field, IntersectionType } from '@nestjs/swagger';
import { Length } from 'class-validator';
import { normalized, Email, Password, Remember } from '../common/inputs.dto';
import { Profile } from '../common/personal.dto';

export class Signup extends IntersectionType(Profile, Email, Password) {
}

export class Login extends Remember {
	@Field()
	@normalized()
	@Length(1, 254)
	login!: string;

	@Field({ format: 'password' })
	@Length(1, 128)
	password!: string;
}
