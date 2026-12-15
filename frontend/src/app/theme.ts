import { createTheme } from '@mui/material';

export const theme = createTheme({
	palette: {
		primary: { main: '#6040df', dark: '#492cbc' },
		text: { primary: '#19192c', secondary: '#63677e' },
		background: { default: '#f6f7fb' },
	},
	shape: { borderRadius: 12 },
	typography: {
		fontFamily: '"Manrope Variable", Arial, sans-serif',
		button: { textTransform: 'none', fontWeight: 750, letterSpacing: 0, fontSize: 15 },
	},
	components: {
		MuiButton: {
			defaultProps: { disableElevation: true },
			styleOverrides: { root: { minHeight: 46, borderRadius: 12, paddingInline: 20 } },
		},
		MuiOutlinedInput: {
			styleOverrides: {
				root: { background: '#fff', fontSize: 15 },
				notchedOutline: { borderColor: '#d9dae5' },
				input: { padding: '14px 15px' },
			},
		},
		MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
	},
});
