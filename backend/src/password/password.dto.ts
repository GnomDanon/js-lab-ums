import { ApiProperty as Field } from '@nestjs/swagger';
import { IsUUID, Length } from 'class-validator';
import { Password } from '../common/inputs.dto';

export class Reset extends Password {
	@Field()
	@IsUUID('4')
	id!: string;
}

export class Change extends Password {
	@Field({ format: 'password' })
	@Length(1, 128)
	current!: string;
}
