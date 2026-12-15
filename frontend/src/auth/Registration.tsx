import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { register, confirmRegistration } from '../api/auth';
import { PersonalFields, Passwords, CodeField } from '../shared/AccountFields';
import { Field } from '../shared/Field';
import { PageForm } from '../shared/Form';
import { AuthLayout } from './AuthLayout';

export function RegistrationPage() {
	const navigate = useNavigate();

	return (
		<AuthLayout wide title="Создать аккаунт" description="Заполните поля, отмеченные звёздочкой.">
			<PageForm
				label="Далее"
				action={ async (fields) => {
					const ticket = await register(fields);
					await navigate('/confirm', { state: ticket });
				} }
			>
				<div className="grid">
					<PersonalFields/>
					<Field
						name="email"
						label="Электронная почта"
						type="email"
						mark
						max={ 254 }
						autoComplete="email"
					/>
					<Passwords mark/>
				</div>
			</PageForm>
		</AuthLayout>
	);
}

export function ConfirmPage() {
	const { state } = useLocation();

	if (!state?.id) {
		return <Navigate to="/login" replace/>;
	}

	return (
		<AuthLayout title="Подтверждение почты" description="Введите код для завершения регистрации.">
			<PageForm label="Подтвердить" action={ ({ code }) => confirmRegistration(state.id, code) }>
				<CodeField/>
			</PageForm>
		</AuthLayout>
	);
}
