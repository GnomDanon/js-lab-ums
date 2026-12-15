export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
	}
}

export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export function hasStatus(error: unknown, status: number) {
	return error instanceof ApiError && error.status === status;
}

export async function request<T>(
	path: string,
	body?: unknown,
	method: Method = body === undefined ? 'GET' : 'POST',
	token?: string,
): Promise<T> {
	const headers: Record<string, string> = { Accept: 'application/json' };

	if (token) {
		headers.Authorization = 'Bearer ' + token;
	}

	if (body !== undefined) {
		headers['Content-Type'] = 'application/json';
	}

	const response = await fetch('/api/' + path, {
		method,
		headers,
		body: JSON.stringify(body),
		credentials: 'same-origin',
	});

	const invalidResponse = new ApiError(
		'Сервер не вернул JSON. Проверьте доступность API.',
		response.status,
	);

	if (!response.headers.get('content-type')?.includes('application/json')) {
		throw invalidResponse;
	}

	const data: unknown = await response.json().catch(() => {
		throw invalidResponse;
	});

	if (!data || typeof data !== 'object') {
		throw invalidResponse;
	}

	if (!response.ok) {
		const message =
			'message' in data && typeof data.message === 'string'
				? data.message
				: 'Сервис временно недоступен.';
		throw new ApiError(message, response.status);
	}

	return data as T;
}

export function errorText(error: unknown) {
	if (error instanceof TypeError) {
		return 'Нет связи с сервером. Проверьте подключение.';
	}

	if (error instanceof DOMException) {
		return 'Операция отменена или ключ доступа недоступен.';
	}

	return error instanceof Error ? error.message : 'Не удалось завершить операцию.';
}
