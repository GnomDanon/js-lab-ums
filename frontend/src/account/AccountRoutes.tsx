import { Navigate, Route, Routes } from 'react-router-dom';
import { AccountLayout } from './AccountLayout';
import { ProfilePage } from './profile/ProfilePage';
import { SecurityPage } from './security/SecurityPage';

export default function AccountRoutes() {
	return (
		<Routes>
			<Route element={ <AccountLayout/> }>
				<Route index element={ <ProfilePage/> }/>
				<Route path="/security" element={ <SecurityPage/> }/>
			</Route>
			<Route path="*" element={ <Navigate to="/" replace/> }/>
		</Routes>
	);
}
