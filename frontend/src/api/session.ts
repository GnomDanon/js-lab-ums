import { request, hasStatus } from './http';
import type { Tokens } from './models';

async function requestTokens(path: string, body: unknown) {
	const data = await request<Tokens>(path, body);

	if (
		typeof data.accessToken !== 'string' ||
		!data.accessToken ||
		typeof data.sessionId !== 'string' ||
		!data.sessionId
	) {
		throw new Error('Сервер не вернул данные сессии.');
	}

	return data;
}

// undefined while restoring the cookie, null for a signed-out visitor.
let session: Tokens | null | undefined;
let pending: Promise<void> | undefined;

const listeners = new Set<() => void>();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ums-session') : null;

function setSession(next: Tokens | null, broadcast = false) {
	session = next;
	listeners.forEach((f) => f());

	if (broadcast) {
		channel?.postMessage(next?.sessionId ?? null);
	}
}

export function subscribe(f: () => void) {
	listeners.add(f);

	return () => {
		listeners.delete(f);
	};
}

export function currentSession() {
	return session;
}

// Coordinate cookie writes across tabs as well as within this page.
async function locked(task: () => Promise<void>): Promise<void> {
	if (navigator.locks) {
		await navigator.locks.request('ums-cookie', task);
	} else {
		await task();
	}
}

async function rotate(): Promise<Tokens | null> {
	for (let attempt = 0; ; attempt++) {
		try {
			return await requestTokens('auth/refresh', {});
		} catch (error) {
			if (hasStatus(error, 401)) {
				return null;
			}

			// Another tab won rotation. Wait for its Set-Cookie before retrying.
			if (!hasStatus(error, 409) || attempt >= 3) {
				throw error;
			}

			await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
		}
	}
}

export function refresh(): Promise<void> {
	if (pending) {
		return pending;
	}

	const before = session;

	pending = locked(async () => {
		if (before !== session) {
			return;
		}

		const next = await rotate();
		if (before === session) {
			setSession(next);
		}
	}).finally(() => {
		pending = undefined;
	});
	return pending;
}

channel?.addEventListener('message', (e) => {
	if (e.data == null) {
		setSession(null);
	} else if (e.data !== session?.sessionId) {
		window.location.reload();
	}
});

export function login(path: 'auth/login' | 'auth/confirm' | 'passkeys/login', body: unknown) {
	return locked(async () => {
		setSession(await requestTokens(path, body), true);
	});
}

export function logout() {
	return locked(async () => {
		await request('auth/logout', {});
		setSession(null, true);
	});
}

export function announceSession() {
	if (session) {
		channel?.postMessage(session.sessionId);
	}
}
