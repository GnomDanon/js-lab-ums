import { useEffect, useState, useSyncExternalStore } from 'react';
import { announceSession, refresh, subscribe, currentSession } from '../api/session';
import { errorText } from '../api/http';

export function useSession() {
	const session = useSyncExternalStore(subscribe, currentSession);
	const [error, setError] = useState('');

	useEffect(() => {
		const fromGoogle = new URLSearchParams(location.search).get('google') === 'login';
		void refresh()
			.then(() => {
				if (fromGoogle) {
					announceSession();
				}
			})
			.catch((reason) => setError(errorText(reason)));
	}, []);

	return { session, error };
}
