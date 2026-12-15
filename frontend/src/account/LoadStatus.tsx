import { Alert, Button, CircularProgress } from '@mui/material';

export function LoadStatus({ error, reload }: { error: string; reload: () => void }) {
	if (!error) {
		return <CircularProgress/>;
	}

	return (
		<Alert severity="error" action={ <Button onClick={ reload }>Повторить</Button> }>
			{ error }
		</Alert>
	);
}
