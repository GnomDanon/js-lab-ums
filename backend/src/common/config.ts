import { randomBytes } from 'node:crypto';

export const origin = new URL(process.env.APP_ORIGIN || 'http://localhost:3000').origin;
export const secure = origin.startsWith('https:');
export const secret = process.env.JWT_SECRET || randomBytes(48).toString('hex');

if (secret.length < 32) {
	throw Error('JWT_SECRET must be at least 32 characters');
}

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
