import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert } from '@mui/material';
import { loadSecurity } from '../../api/profile';
import { useAccountData } from '../useAccountData';
import { LoadStatus } from '../LoadStatus';
import { PasswordSettings } from './PasswordSettings';
import { GoogleSettings } from './GoogleSettings';
import { PasskeySettings } from './PasskeySettings';

export function SecurityPage() {
	const [query, replaceQuery] = useSearchParams();
	const [result, setResult] = useState(query.get('google'));
	const [notice, setNotice] = useState(result === 'linked' ? 'Аккаунт Google привязан.' : '');
	const { data: security, error, reload } = useAccountData(loadSecurity);

	useEffect(() => {
		if (query.has('google')) {
			replaceQuery({}, { replace: true });
		}
	}, [query, replaceQuery]);

	function saved(message: string) {
		setResult(null);
		setNotice(message);
		reload();
	}

	if (!security) {
		return <LoadStatus error={ error } reload={ reload }/>;
	}

	return (
		<>
			{ result === 'failed' && (
				<Alert severity="error" onClose={ () => setResult(null) }>
					Не удалось подтвердить аккаунт Google. Проверьте выбранный адрес.
				</Alert>
			) }
			{ notice && (
				<Alert severity="success" onClose={ () => setNotice('') }>
					{ notice }
				</Alert>
			) }
			{ error && <LoadStatus error={ error } reload={ reload }/> }
			<section className="card">
				<PasswordSettings security={ security } verified={ result === 'verified' } saved={ saved }/>
				<GoogleSettings linkedEmail={ security.google } enabled={ security.googleEnabled } saved={ saved }/>
			</section>
			<PasskeySettings passkeys={ security.passkeys } saved={ saved }/>
		</>
	);
}
