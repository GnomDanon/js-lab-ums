import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

export type Tx = Prisma.TransactionClient

@Injectable()
export class Db extends PrismaClient implements OnModuleDestroy {
	constructor() {
		if (!process.env.DATABASE_URL) {
			throw Error('DATABASE_URL is required');
		}

		super({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}

export async function lockUser(tx: Tx, id: string) {
	await tx.$queryRaw`	SELECT id
						FROM "User"
						WHERE id = ${ id }::uuid FOR
						UPDATE`;
}
