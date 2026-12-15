import { ApiProperty as Field } from '@nestjs/swagger';
import { IsUUID, IsObject, Length, Matches } from 'class-validator';
import { RegistrationResponseJSON, AuthenticationResponseJSON } from '@simplewebauthn/server';
import { Remember } from '../common/inputs.dto';

export class Enrollment {
	@Field()
	@IsUUID('4')
	id!: string;

	@Field()
	@Length(1, 50)
	@Matches(/\S/)
	name!: string;

	@Field({ type: Object, description: 'Результат startRegistration' })
	@IsObject()
	response!: RegistrationResponseJSON;
}

export class Assertion extends Remember {
	@Field()
	@IsUUID('4')
	id!: string;

	@Field({ type: Object, description: 'Результат startAuthentication' })
	@IsObject()
	response!: AuthenticationResponseJSON;
}
