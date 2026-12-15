import { authorized } from './authorized';
import type { User, Ticket, SecurityInfo } from './models';

export const loadProfile = () => authorized<User>('me');
export const loadSecurity = () => authorized<SecurityInfo>('me/security');
export const updateProfile = (fields: Record<string, string>) => authorized<User>('me', fields, 'PATCH');
export const changeEmail = (email: string) => authorized<Ticket>('me/email', { email });
export const confirmEmail = (id: string, code: string) =>
	authorized<User>('me/email/confirm', { id, code });
export const changePassword = (fields: Record<string, string>) => authorized('me/password', fields);
export const setPassword = (fields: Record<string, string>) => authorized('me/password/set', fields);
