import { useState } from 'react';
import { Alert, Button } from '@mui/material';
import { googleAccount, unlinkGoogle } from '../../api/google';
import { GoogleIcon } from '../../shared/Brand';
import { FormDialog } from '../../shared/Form';
import { useTask } from '../../shared/useTask';

interface Props {
	linkedEmail: string | null;
	enabled: boolean;
	saved: (message: string) => void;
}

export function GoogleSettings({ linkedEmail, enabled, saved }: Props) {
	const [confirming, setConfirming] = useState(false);
	const task = useTask();

	return (
		<>
			<div className="row">
				<i>
					<GoogleIcon/>
				</i>
				<div>
					<h3>Google</h3>
					<p>
						{ linkedEmail || (enabled ? 'Аккаунт не привязан' : 'Для входа нужны настройки Google OAuth') }
					</p>
				</div>
				{ linkedEmail ? (
					<Button onClick={ () => setConfirming(true) }>Отвязать</Button>
				) : (
					<Button disabled={ !enabled || task.busy } onClick={ () => task.run(() => googleAccount('link')) }>
						Привязать
					</Button>
				) }
			</div>
			{ task.error && <Alert severity="error">{ task.error }</Alert> }
			{ confirming && (
				<FormDialog
					title="Отвязать Google?"
					label="Отвязать"
					onClose={ () => setConfirming(false) }
					action={ async () => {
						await unlinkGoogle();
						setConfirming(false);
						saved('Аккаунт Google отвязан.');
					} }
				>
					<p>Вход через Google станет недоступен. Аккаунт Google останется у вас.</p>
				</FormDialog>
			) }
		</>
	);
}
