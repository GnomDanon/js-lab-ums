import { useState } from 'react';
import { Alert, Button, Checkbox, FormControlLabel } from '@mui/material';
import { Fingerprint } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { signIn } from '../api/auth';
import { googleLogin } from '../api/google';
import { signInWithPasskey } from '../api/passkeys';
import { GoogleIcon } from '../shared/Brand';
import { Field } from '../shared/Field';
import { Form } from '../shared/Form';
import { useTask } from '../shared/useTask';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
	const [query] = useSearchParams();
	const notice = query.get('google');
	const [remember, setRemember] = useState(false);
	const task = useTask();

	return (
		<AuthLayout
			back={ false }
			title="Вход в аккаунт"
			description="Введите имя пользователя или электронную почту."
		>
			<Form
				label="Войти"
				task={ task }
				action={ ({ login, password }) => signIn(login, password, remember) }
			>
				{ notice && (
					<Alert severity="error">
						{ notice === 'exists'
							? 'Почта уже занята. Войдите другим способом и привяжите Google в разделе «Безопасность».'
							: 'Не удалось войти через Google. Повторите попытку.' }
					</Alert>
				) }
				{ query.has('changed') && (
					<Alert severity="success">Пароль обновлён. Войдите с новым паролем.</Alert>
				) }
				<Field
					name="login"
					label="Логин"
					placeholder="Имя пользователя или почта"
					max={ 254 }
					autoComplete="username"
				/>
				<Field
					name="password"
					label="Пароль"
					type="password"
					placeholder="Введите пароль"
					autoComplete="current-password"
				/>
				<div className="between">
					<FormControlLabel
						control={
							<Checkbox
								size="small"
								checked={ remember }
								onChange={ (e) => setRemember(e.target.checked) }
							/>
						}
						label="Запомнить меня"
					/>
					<Link to="/recover">Забыли пароль?</Link>
				</div>
			</Form>
			<div className="divider">или войдите через</div>
			<div className="other">
				<Button
					variant="outlined"
					disabled={ task.busy }
					onClick={ () => task.run(() => googleLogin(remember)) }
					startIcon={ <GoogleIcon/> }
				>
					Google
				</Button>
				<Button
					variant="outlined"
					disabled={ task.busy }
					onClick={ () => task.run(() => signInWithPasskey(remember)) }
					startIcon={ <Fingerprint size={ 21 }/> }
				>
					Passkey
				</Button>
			</div>
			<p className="foot">
				Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
			</p>
		</AuthLayout>
	);
}
