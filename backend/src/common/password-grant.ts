import { Response } from 'express';
import { secure } from './config';
import { Tx } from '../database/db.service';
import { Identity } from '../session/identity';
import { action } from './action.service';

export const grantCookie = 'ums_setup';

export const grantPath = '/api/me/password/set';

export async function createGrant(tx: Tx, who: Identity) {
	const { id } = await tx.action.create({
		data: action('SET_PASSWORD', {}, who.sub, who.sid, 300),
		select: { id: true },
	});

	return id;
}

export function sendGrant(res: Response, id: string) {
	res.cookie(grantCookie, id, {
		httpOnly: true,
		secure,
		sameSite: 'strict',
		path: grantPath,
		maxAge: 300000,
	});
}
