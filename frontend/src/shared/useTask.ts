import { useRef, useState, type FormEvent } from 'react';
import { errorText } from '../api/http';

export type Fields = Record<string, string>
export type FormAction = (fields: Fields) => Promise<void>

export function useTask() {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const lock = useRef(false);

	async function run(task: () => Promise<void>) {
		if (lock.current) {
			return;
		}
		lock.current = true;
		setBusy(true);
		setError('');
		try {
			await task();
		} catch (e) {
			setError(errorText(e));
		} finally {
			lock.current = false;
			setBusy(false);
		}
	}

	function submit(task: FormAction) {
		return (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			const data = Object.fromEntries(new FormData(event.currentTarget)) as Fields;
			void run(async () => {
				if ('confirm' in data && data.password !== data.confirm) {
					throw Error('Пароли не совпадают.');
				}
				await task(data);
			});
		};
	}

	return { busy, run, submit, error };
}
