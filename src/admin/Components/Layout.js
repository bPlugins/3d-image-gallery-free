import { Outlet, Link, useLocation } from 'react-router-dom';
import { __ } from '@wordpress/i18n';

import Header from './Header';

const navigation = [
	{ name: __('Welcome', '3d-image-gallery'), href: '/welcome' },
	{ name: __('Demos', '3d-image-gallery'), href: '/demos' },
	{ name: __('Pricing', '3d-image-gallery'), href: '/pricing' },
	{ name: __('Feature Comparison', '3d-image-gallery'), href: '/feature-comparison' },
	{ name: __('Settings', '3d-image-gallery'), href: '/settings' }
];

const Layout = (props) => {
	const location = useLocation();

	return <div className='bigb-bPlDashboard'>
		<Header {...props}>
			<nav className='bigb-bPlDashboardNav'>
				{navigation
					.map((item, index) => <Link
						key={index}
						to={item.href}
						className={`bigb-navLink ${location.pathname === item.href ? 'bigb-active' : ''}`}
					>
						{item.name}
					</Link>)}
			</nav>
		</Header>

		<main className='bigb-bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;