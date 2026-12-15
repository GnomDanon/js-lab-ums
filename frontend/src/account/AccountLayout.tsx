import { Alert, Button, Tab, Tabs } from '@mui/material';
import { LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { logout } from '../api/session';
import { Logo } from '../shared/Brand';
import { useTask } from '../shared/useTask';

export function AccountLayout() {
	const { pathname } = useLocation();
	const task = useTask();

	return (
		<>
			<header>
				<div className="shell top">
					<Logo/>
					<Button
						disabled={ task.busy }
						color="inherit"
						startIcon={ <LogOut size={ 18 }/> }
						onClick={ () => task.run(logout) }
					>
						Выйти
					</Button>
				</div>
			</header>
			<main className="shell account">
				<h1>Мой профиль</h1>
				<Tabs value={ pathname === '/security' ? 1 : 0 } className="tabs">
					<Tab
						component={ Link }
						to="/"
						label="Общие данные"
						icon={ <UserRound size={ 18 }/> }
						iconPosition="start"
					/>
					<Tab
						component={ Link }
						to="/security"
						label="Безопасность"
						icon={ <ShieldCheck size={ 18 }/> }
						iconPosition="start"
					/>
				</Tabs>

				{ task.error && <Alert severity="error">{ task.error }</Alert> }
				<Outlet/>
			</main>
		</>
	);
}
