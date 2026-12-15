import { Avatar, Button } from '@mui/material';
import { AtSign, Mail, Pencil, Phone } from 'lucide-react';
import type { User } from '../../api/models';

interface Props {
	user: User;
	edit: () => void;
	changeEmail: () => void;
}

export function ProfileDetails({ user, edit, changeEmail }: Props) {
	return (
		<>
			<section className="card">
				<div className="banner"/>
				<div className="card-body">
					<div className="identity">
						<Avatar>
							{ user.firstName[0] }
							{ user.lastName[0] }
						</Avatar>
						<div>
							<h2>
								{ user.firstName } { user.lastName }
							</h2>
							<p>@{ user.username }</p>
						</div>
						<Button variant="outlined" startIcon={ <Pencil size={ 16 }/> } onClick={ edit }>
							Редактировать
						</Button>
					</div>
					<dl>
						{ [
							['Фамилия', user.lastName],
							['Имя', user.firstName],
							['Отчество', user.middleName],
							['Имя пользователя', user.username],
							['Телефон', user.phone],
						].map(([k, v]) => (
							<div key={ k }>
								<dt>
									{ k === 'Телефон' ? (
										<Phone size={ 15 }/>
									) : k === 'Имя пользователя' ? (
										<AtSign size={ 15 }/>
									) : null }
									{ k }
								</dt>
								<dd>{ v || 'Не указано' }</dd>
							</div>
						)) }
					</dl>
				</div>
			</section>
			<section className="card row">
				<i>
					<Mail/>
				</i>
				<div>
					<h3>Электронная почта</h3>
					<p>{ user.email }</p>
				</div>
				<Button onClick={ changeEmail }>Изменить почту</Button>
			</section>
		</>
	);
}
