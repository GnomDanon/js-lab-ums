import { BadRequestException } from '@nestjs/common';
import { randomBytes, createHash } from 'node:crypto';
import { hash } from '@node-rs/argon2';

export const random = () => randomBytes(32).toString('base64url');
export const digest = (s: string) => createHash('sha256').update(s).digest('hex');
export const passwordHash = (p: string) => hash(p, { memoryCost: 19456, timeCost: 2, parallelism: 1 });

export function assertPasswordsMatch(input: { password: string; confirm: string }) {
	if (input.password !== input.confirm) {
		throw new BadRequestException('Пароли не совпадают.');
	}
}
