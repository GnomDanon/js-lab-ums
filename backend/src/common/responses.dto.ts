import { ApiProperty as Field } from '@nestjs/swagger';

export class Ticket {
	@Field()
	id!: string;
}

export class Tokens {
	@Field()
	accessToken!: string;

	@Field()
	sessionId!: string;
}
