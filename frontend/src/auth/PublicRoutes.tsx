import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { RegistrationPage, ConfirmPage } from './Registration';
import { RecoveryPage, VerifyPage, ResetPage } from './Recovery';

export function PublicRoutes() {
	return (
		<Routes>
			<Route path="/login" element={ <LoginPage/> }/>
			<Route path="/register" element={ <RegistrationPage/> }/>
			<Route path="/confirm" element={ <ConfirmPage/> }/>
			<Route path="/recover" element={ <RecoveryPage/> }/>
			<Route path="/verify" element={ <VerifyPage/> }/>
			<Route path="/reset" element={ <ResetPage/> }/>
			<Route path="*" element={ <Navigate to="/login" replace/> }/>
		</Routes>
	);
}
