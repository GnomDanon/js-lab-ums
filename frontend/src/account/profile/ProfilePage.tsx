import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert } from '@mui/material';
import { loadProfile, updateProfile, changeEmail, confirmEmail } from '../../api/profile';
import { PersonalFields, CodeField } from '../../shared/AccountFields';
import { Field } from '../../shared/Field';
import { FormDialog } from '../../shared/Form';
import { useAccountData } from '../useAccountData';
import { LoadStatus } from '../LoadStatus';
import { ProfileDetails } from './ProfileDetails';

type ProfileDialog = { mode: 'edit' | 'email' } | { mode: 'code'; id: string }

export function ProfilePage() {
	const [query, replaceQuery] = useSearchParams();

	const [dialog, setDialog] = useState<ProfileDialog>();
	const [notice, setNotice] = useState('');

	const { data: user, error, reload, setData } = useAccountData(loadProfile);

	useEffect(() => {
		if (query.get('google') === 'login') {
			replaceQuery({}, { replace: true });
		}
	}, [query, replaceQuery]);

	if (!user) {
		return <LoadStatus error={ error } reload={ reload }/>;
	}

	const close = () => setDialog(undefined);

	return (
		<>
			{ notice && (
				<Alert severity="success" onClose={ () => setNotice('') }>
					{ notice }
				</Alert>
			) }
			<ProfileDetails
				user={ user }
				edit={ () => setDialog({ mode: 'edit' }) }
				changeEmail={ () => setDialog({ mode: 'email' }) }
			/>
			{ dialog?.mode === 'edit' && (
				<FormDialog
					wide
					title="Личные данные"
					label="Сохранить"
					onClose={ close }
					action={ async (fields) => {
						setData(await updateProfile(fields));
						setNotice('Данные сохранены.');
						close();
					} }
				>
					<div className="grid">
						<PersonalFields user={ user }/>
					</div>
				</FormDialog>
			) }
			{ dialog?.mode === 'email' && (
				<FormDialog
					title="Изменить почту"
					label="Далее"
					onClose={ close }
					action={ async ({ email }) => {
						const { id } = await changeEmail(email);
						setDialog({ mode: 'code', id });
					} }
				>
					<Field name="email" label="Новая почта" max={ 254 } type="email"/>
				</FormDialog>
			) }
			{ dialog?.mode === 'code' && (
				<FormDialog
					title="Подтверждение почты"
					label="Подтвердить"
					onClose={ close }
					action={ async ({ code }) => {
						setData(await confirmEmail(dialog.id, code));
						setNotice('Почта подтверждена.');
						close();
					} }
				>
					<CodeField/>
				</FormDialog>
			) }
		</>
	);
}
