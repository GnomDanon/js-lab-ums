import { Field } from './Field';
import type { User } from '../api/models';

export function PersonalFields({ user }: { user?: User }) {
	return (
		<>
			<Field
				name="lastName"
				label="Фамилия"
				mark
				initial={ user?.lastName }
				autoComplete="family-name"
				max={ 60 }
			/>
			<Field
				name="firstName"
				label="Имя"
				mark
				initial={ user?.firstName }
				autoComplete="given-name"
				max={ 60 }
			/>
			<Field
				name="middleName"
				label="Отчество"
				required={ false }
				initial={ user?.middleName }
				autoComplete="additional-name"
				max={ 60 }
			/>
			<Field
				name="phone"
				label="Телефон"
				type="tel"
				placeholder="+79991234567"
				pattern="\+[1-9][0-9]{7,14}"
				required={ false }
				initial={ user?.phone }
				autoComplete="tel"
			/>
			<Field
				name="username"
				label="Имя пользователя"
				mark
				initial={ user?.username }
				min={ 3 }
				max={ 30 }
				pattern="[a-zA-Z0-9_][a-zA-Z0-9_.\-]{2,29}"
				placeholder="Латиница, цифры, _ . -"
				autoComplete="username"
			/>
		</>
	);
}

export function Passwords({ mark = false }: { mark?: boolean }) {
	return (
		<>
			<Field
				name="password"
				label={ mark ? 'Пароль' : 'Новый пароль' }
				type="password"
				min={ 10 }
				placeholder="От 10 символов"
				autoComplete="new-password"
				mark={ mark }
			/>
			<Field
				name="confirm"
				label="Повторите пароль"
				type="password"
				autoComplete="new-password"
				mark={ mark }
			/>
		</>
	);
}

export function CodeField() {
	return (
		<>
			<Field
				name="code"
				label="Код подтверждения"
				autoComplete="one-time-code"
				pattern="[0-9]{6}"
				min={ 6 }
				max={ 6 }
				placeholder="••••••"
			/>
			<p className="demo">
				Демокод <strong>000000</strong> действует 10 минут. Письмо не отправляется.
			</p>
		</>
	);
}
