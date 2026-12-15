import {
	startAuthentication,
	startRegistration,
	type PublicKeyCredentialCreationOptionsJSON,
	type PublicKeyCredentialRequestOptionsJSON,
} from '@simplewebauthn/browser';
import { authorized } from './authorized';
import { request } from './http';
import { login } from './session';
import type { Ticket } from './models';

function checkSupport() {
	if (!window.PublicKeyCredential) {
		throw Error('Ключи доступа недоступны. Откройте приложение через localhost.');
	}
}

export async function signInWithPasskey(remember: boolean) {
	checkSupport();

	const { id, options } = await request<Ticket & { options: PublicKeyCredentialRequestOptionsJSON }>(
		'passkeys/options',
		{},
	);

	const response = await startAuthentication({ optionsJSON: options });
	await login('passkeys/login', { id, response, remember });
}

export async function registerPasskey(name: string) {
	checkSupport();

	const { id, options } = await authorized<Ticket & { options: PublicKeyCredentialCreationOptionsJSON }>(
		'me/passkeys/options',
		{},
	);

	const response = await startRegistration({ optionsJSON: options });
	await authorized('me/passkeys', { id, response, name });
}

export const removePasskey = (id: string) =>
	authorized('me/passkeys/' + encodeURIComponent(id), undefined, 'DELETE');
