import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import '@fontsource-variable/manrope/index.css';

import './styles/base.css';
import './styles/forms.css';
import './styles/auth.css';
import './styles/account.css';
import './styles/responsive.css';
import App from './app/App';
import { theme } from './app/theme';

createRoot(document.getElementById('root')!).render(
	<ThemeProvider theme={ theme }>
		<CssBaseline/>
		<BrowserRouter>
			<App/>
		</BrowserRouter>
	</ThemeProvider>,
);
