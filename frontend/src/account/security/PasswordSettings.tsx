import { useState } from 'react';
import { Button } from '@mui/material';
import { KeyRound } from 'lucide-react';
import { googleAccount } from '../../api/google';
import { changePassword, setPassword } from '../../api/profile';
import type { SecurityInfo } from '../../api/models';
import { Passwords } from '../../shared/AccountFields';
import { Field } from '../../shared/Field';
import { FormDialog } from '../../shared/Form';

interface Props {
	security: SecurityInfo;
	verified: boolean;
	saved: (message: string) => void;
}

export function PasswordSettings({ security, verified, saved }: Props) {
	const { hasPassword, google, googleEnabled } = security;

	const [dialog, setDialog] = useState<'change' | 'set' | 'reauth' | undefined>(
		verified && !hasPassword ? 'set' : undefined,
	);

	const close = () => setDialog(undefined);
	const canVerify = googleEnabled && !!google;

	const description = hasPassword
		? 'Вход по логину или электронной почте'
		: canVerify
			? 'Пароль ещё не установлен'
			: 'Для установки пароля подключите Google.';

	return (
		<>
			<div className="row">
				<i>
					<KeyRound/>
				</i>
				<div>
					<h3>Пароль</h3>
					<p>{ description }</p>
				</div>
				<Button
					disabled={ !hasPassword && !canVerify }
					onClick={ () => setDialog(hasPassword ? 'change' : 'reauth') }
				>
					{ hasPassword ? 'Изменить пароль' : 'Установить пароль' }
				</Button>
			</div>
			{ dialog === 'reauth' && (
				<FormDialog
					title="Подтвердите личность"
					label="Продолжить через Google"
					action={ () => googleAccount('reauth') }
					onClose={ close }
				>
					<p>Для установки первого пароля повторно войдите в привязанный аккаунт Google.</p>
				</FormDialog>
			) }
			{ dialog === 'change' && (
				<FormDialog
					title="Изменить пароль"
					label="Сохранить пароль"
					onClose={ close }
					action={ async (fields) => {
						await changePassword(fields);
						close();
						saved('Пароль изменён. Другие сеансы завершены.');
					} }
				>
					<Field name="current" type="password" label="Текущий пароль" autoComplete="current-password"/>
					<Passwords/>
				</FormDialog>
			) }
			{ dialog === 'set' && (
				<FormDialog
					title="Установить пароль"
					label="Установить пароль"
					onClose={ close }
					action={ async (fields) => {
						await setPassword(fields);
						close();
						saved('Пароль установлен.');
					} }
				>
					<Passwords/>
				</FormDialog>
			) }
		</>
	);
}
