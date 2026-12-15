import { request } from './http';
import type { Ticket } from './models';
import { login } from './session';

export const signIn = (username: string, password: string, remember: boolean) =>
	login('auth/login', { login: username, password, remember });

export const register = (fields: Record<string, string>) => request<Ticket>('auth/register', fields);
export const confirmRegistration = (id: string, code: string) => login('auth/confirm', { id, code });
export const startRecovery = (email: string) => request<Ticket>('recovery', { email });

export const verifyRecovery = (id: string, code: string) =>
	request<Ticket>('recovery/verify', { id, code });

export const resetPassword = (id: string, password: string, confirm: string) =>
	request('recovery/reset', { id, password, confirm });
