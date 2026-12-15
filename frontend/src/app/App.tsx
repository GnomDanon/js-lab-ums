import { lazy, Suspense } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { PublicRoutes } from '../auth/PublicRoutes';
import { useSession } from './useSession';

const AccountRoutes = lazy(() => import('../account/AccountRoutes'));

function Loading({ error }: { error?: string }) {
	return (
		<main className="loader">
			{ error ? (
				<Alert severity="error" action={ <Button onClick={ () => location.reload() }>Повторить</Button> }>
					{ error }
				</Alert>
			) : (
				<CircularProgress/>
			) }
		</main>
	);
}

export default function App() {
	const { session, error } = useSession();

	if (session === undefined) {
		return <Loading error={ error }/>;
	}

	if (!session) {
		return <PublicRoutes/>;
	}

	return (
		<Suspense fallback={ <Loading/> }>
			<AccountRoutes key={ session.sessionId }/>
		</Suspense>
	);
}
