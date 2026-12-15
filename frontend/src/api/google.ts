import { authorized } from './authorized';
import { request } from './http';

type Redirect = { url: string }

export async function googleLogin(remember: boolean) {
	const { url } = await request<Redirect>('google/login', { remember });
	window.location.assign(url);
}

export async function googleAccount(mode: 'link' | 'reauth') {
	const { url } = await authorized<Redirect>('me/google/' + mode, {});
	window.location.assign(url);
}

export const unlinkGoogle = () => authorized('me/google', undefined, 'DELETE');
