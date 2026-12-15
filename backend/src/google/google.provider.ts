import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { OAuth2Client, CodeChallengeMethod } from 'google-auth-library';
import { origin, googleEnabled } from '../common/config';
import { invalid } from '../common/errors';

const redirect = origin + '/api/auth/google/callback';
export type Flow = 'link' | 'login' | 'reauth'
export type Context = {
	mode: Flow
	remember: boolean
	nonce: string
	verifier: string
	bindingHash: string
}
export type GoogleIdentity = { subject: string; email: string; firstName: string; lastName: string }

@Injectable()
export class GoogleProvider {
	private readonly client = new OAuth2Client(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
		redirect,
	);

	async prepare() {
		if (!googleEnabled) {
			throw new ServiceUnavailableException('Вход через Google не настроен.');
		}

		return this.client.generateCodeVerifierAsync();
	}

	url(state: string, challenge: string, nonce: string) {
		const url = new URL(
			this.client.generateAuthUrl({
				scope: ['openid', 'email', 'profile'],
				state,
				prompt: 'select_account',
				code_challenge_method: CodeChallengeMethod.S256,
				code_challenge: challenge,
			}),
		);

		url.searchParams.set('nonce', nonce);

		return url.href;
	}

	async identity(code: string, context: Context): Promise<GoogleIdentity> {
		const { tokens } = await this.client.getToken({
			code,
			codeVerifier: context.verifier,
			redirect_uri: redirect,
		});

		if (!tokens.id_token) {
			throw invalid();
		}

		const ticket = await this.client.verifyIdToken({
			idToken: tokens.id_token,
			audience: process.env.GOOGLE_CLIENT_ID,
		});

		const data = ticket.getPayload();

		if (
			!data?.sub ||
			!data.email_verified ||
			!data.email ||
			(data as { nonce?: string }).nonce !== context.nonce
		) {
			throw invalid();
		}

		return {
			subject: data.sub,
			email: data.email.toLowerCase(),
			firstName: data.given_name || 'Пользователь',
			lastName: data.family_name || '',
		};
	}
}
