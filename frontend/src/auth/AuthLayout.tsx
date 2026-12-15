import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../shared/Brand';

interface Props {
	title: string;
	description: string;
	wide?: boolean;
	back?: boolean;
	children: ReactNode;
}

export function AuthLayout({ title, description, wide, back = true, children }: Props) {
	return (
		<main className="split">
			<aside className="art">
				<Logo/>
				<div className="art-copy">
					<h2>
						Один аккаунт.
						<br/>
						Ваши правила.
					</h2>
					<p>
						Личные данные и способы входа
						<br/>в одном месте.
					</p>
				</div>
			</aside>
			<section className="stage">
				<div className={ wide ? 'panel wide' : 'panel' }>
					<div className="mobile">
						<Logo/>
					</div>
					{ back && (
						<Link className="back" to="/login">
							<ArrowLeft size={ 17 }/>
							Ко входу
						</Link>
					) }

					<h1>{ title }</h1>
					<p className="lead">{ description }</p>
					{ children }
				</div>
			</section>
		</main>
	);
}
