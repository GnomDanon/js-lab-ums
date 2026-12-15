import { useEffect, useState } from 'react';
import { errorText } from '../api/http';

export function useAccountData<T>(load: () => Promise<T>) {
	const [data, setData] = useState<T>();
	const [error, setError] = useState('');
	const [revision, setRevision] = useState(0);

	useEffect(() => {
		let active = true;

		load()
			.then((value) => {
				if (active) {
					setData(value);
				}
			})
			.catch((e) => {
				if (active) {
					setError(errorText(e));
				}
			});

		return () => {
			active = false;
		};
	}, [load, revision]);

	function reload() {
		setError('');
		setRevision((value) => value + 1);
	}

	return { data, error, reload, setData };
}
