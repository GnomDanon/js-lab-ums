import { request, hasStatus, type Method } from './http';
import { currentSession, refresh } from './session';

// Retry a rejected request once, only under the original session.
export async function authorized<T>(path: string, body?: unknown, method?: Method): Promise<T> {
	const start = currentSession();

	if (!start) {
		throw Error('Войдите снова.');
	}

	try {
		return await request<T>(path, body, method, start.accessToken);
	} catch (error) {
		if (!hasStatus(error, 401)) {
			throw error;
		}

		if (start === currentSession()) {
			await refresh();
		}

		const session = currentSession();
		if (!session || session.sessionId !== start.sessionId) {
			throw Error('Сессия изменилась. Повторите действие.');
		}

		return request<T>(path, body, method, session.accessToken);
	}
}
