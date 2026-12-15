import { useState } from 'react';
import { Button, IconButton } from '@mui/material';
import { Fingerprint, Plus, Trash2 } from 'lucide-react';
import type { SecurityInfo } from '../../api/models';
import { registerPasskey, removePasskey } from '../../api/passkeys';
import { Field } from '../../shared/Field';
import { FormDialog } from '../../shared/Form';

interface Props {
	passkeys: SecurityInfo['passkeys'];
	saved: (message: string) => void;
}

type Dialog = { mode: 'enroll' } | { mode: 'remove'; id: string; name: string }

export function PasskeySettings({ passkeys, saved }: Props) {
	const [dialog, setDialog] = useState<Dialog>();
	const close = () => setDialog(undefined);

	return (
		<>
			<section className="card">
				<div className="row">
					<i>
						<Fingerprint/>
					</i>
					<div>
						<h3>Ключи доступа</h3>
						<p>Вход по отпечатку пальца, лицу или PIN-коду устройства</p>
					</div>
					<Button
						variant="contained"
						startIcon={ <Plus size={ 18 }/> }
						onClick={ () => setDialog({ mode: 'enroll' }) }
					>
						Добавить passkey
					</Button>
				</div>
				{ passkeys.length === 0 && <p className="empty">У вас пока нет ключей доступа.</p> }
				{ passkeys.map((p) => (
					<div className="row key" key={ p.id }>
						<div>
							<h3>{ p.name }</h3>
							<p>Добавлен { new Date(p.createdAt).toLocaleDateString('ru-RU') }</p>
						</div>
						<IconButton
							aria-label={ 'Удалить ' + p.name }
							onClick={ () => setDialog({ mode: 'remove', id: p.id, name: p.name }) }
						>
							<Trash2 size={ 19 }/>
						</IconButton>
					</div>
				)) }
			</section>

			{ dialog?.mode === 'enroll' && (
				<FormDialog
					title="Добавить passkey"
					label="Создать passkey"
					onClose={ close }
					action={ async ({ name }) => {
						await registerPasskey(name);
						close();
						saved('Ключ доступа добавлен.');
					} }
				>
					<Field name="name" label="Название ключа" max={ 50 } placeholder="Например, личный ноутбук"/>
				</FormDialog>
			) }
			{ dialog?.mode === 'remove' && (
				<FormDialog
					title="Удалить passkey?"
					label="Удалить"
					onClose={ close }
					action={ async () => {
						await removePasskey(dialog.id);
						close();
						saved('Ключ удалён.');
					} }
				>
					<p>Ключ «{ dialog.name }» больше нельзя будет использовать для входа.</p>
				</FormDialog>
			) }
		</>
	);
}
