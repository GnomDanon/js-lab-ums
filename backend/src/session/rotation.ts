import type { Session } from '@prisma/client';
import { digest } from '../common/crypto';

// An OAuth callback can arrive while another tab rotates the same refresh cookie.
const graceMs = 5000;

export function withinRotationGrace(session: Session) {
	return session.rotatedAt !== null && Date.now() - session.rotatedAt.getTime() < graceMs;
}

export function matchesRefreshToken(session: Session, token: string) {
	const hash = digest(token);
	return hash === session.refreshHash || (hash === session.previousHash && withinRotationGrace(session));
}
