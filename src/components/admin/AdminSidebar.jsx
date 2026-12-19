import { Link, NavLink } from 'react-router-dom';
import { Icon, LogoMark } from '../common/Icons.jsx';
import { ROUTES } from '../../utils/constants.js';

const LINKS = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard', icon: 'dashboard', end: true },
  { to: ROUTES.ADMIN_PRODUCTS, label: 'Products', icon: 'cake' },
  { to: ROUTES.ADMIN_CATEGORIES, label: 'Categories', icon: 'tag' },
  { to: ROUTES.ADMIN_INVENTORY, label: 'Inventory', icon: 'package' },
  { to: ROUTES.ADMIN_ORDERS, label: 'Orders', icon: 'bag' },
  { to: ROUTES.ADMIN_CUSTOMERS, label: 'Customers', icon: 'users' },
  { to: ROUTES.ADMIN_OFFERS, label: 'Offers', icon: 'sparkles' },
  { to: ROUTES.ADMIN_REVIEWS, label: 'Reviews', icon: 'star' },
  { to: ROUTES.ADMIN_SETTINGS, label: 'Settings', icon: 'settings' },
];

export default function AdminSidebar({ onNavigate, onLogout, mobile = false }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-chocolate text-white shadow-soft'
        : 'text-cream/75 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className={`flex h-full flex-col bg-dark text-cream ${mobile ? '' : 'w-64'}`}>
      <div className="flex items-center gap-2.5 px-5 py-5">
        <LogoMark className="h-10 w-10 shrink-0" />
        <div className="leading-tight">
          <p className="font-heading text-base font-bold text-white">Sweet Crumbs</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-caramel">Admin Panel</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={linkClass} onClick={onNavigate}>
                <Icon name={link.icon} className="h-4 w-4 shrink-0" />
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-white/10 pt-4">
          <Link
            to={ROUTES.HOME}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cream/75 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="store" className="h-4 w-4" />
            View Storefront
          </Link>
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-cream/75 transition hover:bg-white/10 hover:text-white"
            >
              <Icon name="logout" className="h-4 w-4" />
              Logout
            </button>
          ) : null}
        </div>
      </nav>

      <p className="border-t border-white/10 px-5 py-4 text-[11px] leading-relaxed text-cream/50">
        Demo admin dashboard — data is stored locally in this browser.
      </p>
    </div>
  );
}
