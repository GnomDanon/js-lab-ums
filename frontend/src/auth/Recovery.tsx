import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { startRecovery, verifyRecovery, resetPassword } from '../api/auth';
import { CodeField, Passwords } from '../shared/AccountFields';
import { Field } from '../shared/Field';
import { PageForm } from '../shared/Form';
import { AuthLayout } from './AuthLayout';

export function RecoveryPage() {
	const navigate = useNavigate();

	return (
		<AuthLayout
			title="Забыли пароль?"
			description="Укажите почту аккаунта, для которого хотите изменить пароль."
		>
			<PageForm
				label="Далее"
				action={ async ({ email }) => {
					const ticket = await startRecovery(email);
					await navigate('/verify', { state: ticket });
				} }
			>
				<Field
					name="email"
					label="Электронная почта"
					placeholder="name@example.com"
					type="email"
					max={ 254 }
					autoComplete="email"
				/>
			</PageForm>
		</AuthLayout>
	);
}

export function VerifyPage() {
	const navigate = useNavigate();
	const { state } = useLocation();

	if (!state?.id) {
		return <Navigate to="/login" replace/>;
	}

	return (
		<AuthLayout title="Проверка кода" description="Введите код для восстановления доступа.">
			<PageForm
				label="Далее"
				action={ async ({ code }) => {
					const grant = await verifyRecovery(state.id, code);
					await navigate('/reset', { state: grant, replace: true });
				} }
			>
				<CodeField/>
			</PageForm>
		</AuthLayout>
	);
}

export function ResetPage() {
	const navigate = useNavigate();
	const { state } = useLocation();

	if (!state?.id) {
		return <Navigate to="/login" replace/>;
	}

	return (
		<AuthLayout title="Новый пароль" description="Придумайте пароль длиной от 10 до 128 символов.">
			<PageForm
				label="Сохранить пароль"
				action={ async ({ password, confirm }) => {
					await resetPassword(state.id, password, confirm);
					await navigate('/login?changed=1', { replace: true });
				} }
			>
				<Passwords/>
			</PageForm>
		</AuthLayout>
	);
}
