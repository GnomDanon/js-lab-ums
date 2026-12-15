export function Logo() {
	return (
		<div className="logo">
			<svg width="35" height="35" viewBox="0 0 36 36" fill="none" aria-hidden="true">
				<rect width="36" height="36" rx="11" fill="currentColor"/>
				<path
					d="M9 10v9a9 9 0 0018 0v-9M15 10v9a3 3 0 006 0v-9"
					stroke="var(--logo-ink,white)"
					strokeWidth="3.3"
					strokeLinecap="round"
				/>
			</svg>
			UMS
		</div>
	);
}

export function GoogleIcon() {
	return (
		<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
			<path
				fill="#4285F4"
				d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09z"
			/>
			<path
				fill="#34A853"
				d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
			/>
			<path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9z"/>
			<path
				fill="#EA4335"
				d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36z"
			/>
		</svg>
	);
}
