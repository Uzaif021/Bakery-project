import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar.jsx';
import AdminNavbar from './AdminNavbar.jsx';
import { Icon } from '../common/Icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { DEMO_DISCLOSURES } from '../../utils/constants.js';

const TITLES = [
  { prefix: '/admin/products', title: 'Products' },
  { prefix: '/admin/categories', title: 'Categories' },
  { prefix: '/admin/inventory', title: 'Inventory' },
  { prefix: '/admin/orders', title: 'Orders' },
  { prefix: '/admin/customers', title: 'Customers' },
  { prefix: '/admin/offers', title: 'Offers' },
  { prefix: '/admin/reviews', title: 'Reviews' },
  { prefix: '/admin/settings', title: 'Settings' },
  { prefix: '/admin/dashboard', title: 'Dashboard' },
];

function titleForPath(pathname) {
  const match = TITLES.find((entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`));
  return match ? match.title : 'Admin';
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { adminLogout } = useAuth();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="flex min-h-screen">
        <aside className="hidden shrink-0 lg:block">
          <div className="sticky top-0 h-screen">
            <AdminSidebar onLogout={handleLogout} />
          </div>
        </aside>

        {sidebarOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
            <div
              className="absolute inset-0 bg-dark/55 backdrop-blur-sm"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setSidebarOpen(false);
              }}
              aria-hidden="true"
            />
            <div
              id="admin-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation"
              className="absolute left-0 top-0 h-full w-72 max-w-[85vw] shadow-card"
            >
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="absolute right-3 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Close admin navigation"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
              <AdminSidebar onNavigate={() => setSidebarOpen(false)} onLogout={handleLogout} mobile />
            </div>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminNavbar onMenuClick={() => setSidebarOpen(true)} title={titleForPath(location.pathname)} />
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs leading-relaxed text-amber-950 sm:px-6 lg:px-8">
            <div className="flex items-start gap-2">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{DEMO_DISCLOSURES.admin}</p>
            </div>
          </div>
          <main id="admin-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
