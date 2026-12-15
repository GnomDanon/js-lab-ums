import type { Response } from 'express';
import { secure } from '../common/config';
import type { Tokens } from '../common/responses.dto';
import type { IssuedSession } from './session.service';

export const refreshCookie = 'ums_refresh';
const options = { httpOnly: true, secure, sameSite: 'lax', path: '/api/auth' } as const;

export function sendSession(res: Response, session: IssuedSession): Tokens {
	const { accessToken, sessionId, refreshToken, expires } = session;
	res.cookie(refreshCookie, refreshToken, { ...options, expires });
	return { accessToken, sessionId };
}

export function clearSessionCookie(res: Response) {
	res.clearCookie(refreshCookie, options);
}
