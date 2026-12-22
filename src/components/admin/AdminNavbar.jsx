import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { STOCK } from '../../utils/constants.js';

export default function AdminNavbar({ onMenuClick, title }) {
  const { adminUser, adminLogout } = useAuth();
  const { orders, products } = useData();
  const navigate = useNavigate();
  const [openPanel, setOpenPanel] = useState(null); // 'notifications' | 'profile' | null
  const bellRef = useRef(null);
  const profileRef = useRef(null);

  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const lowStock = products
    .filter((p) => Number(p.stock) > STOCK.OUT && Number(p.stock) <= STOCK.LOW_MAX)
    .sort((a, b) => a.stock - b.stock);
  const outOfStock = products.filter((p) => Number(p.stock) <= STOCK.OUT);
  const notificationCount = pendingOrders.length + lowStock.length + outOfStock.length;

  useEffect(() => {
    if (!openPanel) return undefined;
    const onPointerDown = (event) => {
      const ref = openPanel === 'notifications' ? bellRef : profileRef;
      if (ref.current && !ref.current.contains(event.target)) setOpenPanel(null);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenPanel(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openPanel]);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const initials = (adminUser?.fullName || 'Admin')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-beige bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-dark transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate lg:hidden"
          aria-label="Open admin navigation"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-chocolate/80">Admin</p>
          <h1 className="truncate font-heading text-lg font-semibold text-dark sm:text-xl">
            {title || 'Dashboard'}
          </h1>
        </div>

        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setOpenPanel((prev) => (prev === 'notifications' ? null : 'notifications'))}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-dark/80 transition hover:bg-cream hover:text-chocolate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
            aria-label={`Notifications, ${notificationCount} ${notificationCount === 1 ? 'item needs' : 'items need'} attention`}
            aria-expanded={openPanel === 'notifications'}
            aria-haspopup="true"
            aria-controls="admin-notifications"
          >
            <Icon name="bell" className="h-5 w-5" />
            {notificationCount > 0 ? (
              <span
                className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-chocolate px-1 text-[10px] font-bold text-white"
                aria-hidden="true"
              >
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            ) : null}
          </button>

          {openPanel === 'notifications' ? (
            <div
              id="admin-notifications"
              className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-beige bg-white shadow-card"
            >
              <div className="border-b border-beige px-4 py-3">
                <p className="font-heading text-base font-semibold text-dark">Needs attention</p>
                <p className="text-xs text-dark/70">Live counts from local demo data</p>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {notificationCount === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-dark/70">
                    You are all caught up — no pending orders or low-stock products.
                  </p>
                ) : (
                  <>
                    {pendingOrders.length > 0 ? (
                      <Link
                        to="/admin/orders"
                        onClick={() => setOpenPanel(null)}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-cream"
                      >
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                          <Icon name="bag" className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-dark">
                            {pendingOrders.length} pending {pendingOrders.length === 1 ? 'order' : 'orders'}
                          </span>
                          <span className="block truncate text-xs text-dark/70">
                            {pendingOrders
                              .slice(0, 3)
                              .map((o) => o.id)
                              .join(', ')}
                            {pendingOrders.length > 3 ? '…' : ''}
                          </span>
                        </span>
                        <Icon name="chevronRight" className="mt-1 h-4 w-4 shrink-0 text-dark/40" />
                      </Link>
                    ) : null}

                    {lowStock.length + outOfStock.length > 0 ? (
                      <Link
                        to="/admin/inventory"
                        onClick={() => setOpenPanel(null)}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-cream"
                      >
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                          <Icon name="package" className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-dark">
                            {lowStock.length} low-stock
                            {outOfStock.length > 0 ? `, ${outOfStock.length} out of stock` : ''}
                          </span>
                          <span className="block truncate text-xs text-dark/70">
                            {[...outOfStock, ...lowStock]
                              .slice(0, 3)
                              .map((p) => `${p.name} (${p.stock})`)
                              .join(', ')}
                            {lowStock.length + outOfStock.length > 3 ? '…' : ''}
                          </span>
                        </span>
                        <Icon name="chevronRight" className="mt-1 h-4 w-4 shrink-0 text-dark/40" />
                      </Link>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setOpenPanel((prev) => (prev === 'profile' ? null : 'profile'))}
            className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
            aria-expanded={openPanel === 'profile'}
            aria-haspopup="true"
            aria-controls="admin-profile-menu"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-chocolate text-xs font-bold text-white">
              {initials}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-medium text-dark">{adminUser?.fullName || 'Admin'}</span>
              <span className="block text-[11px] text-dark/70">{adminUser?.email || ''}</span>
            </span>
            <Icon name="chevronDown" className="hidden h-4 w-4 text-dark/70 sm:block" />
            <span className="sr-only">Admin profile menu</span>
          </button>

          {openPanel === 'profile' ? (
            <div
              id="admin-profile-menu"
              className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-beige bg-white p-2 shadow-card"
            >
              <div className="px-3 py-2">
                <p className="truncate text-sm font-medium text-dark">{adminUser?.fullName}</p>
                <p className="truncate text-xs text-dark/70">{adminUser?.email}</p>
              </div>
              <div className="my-1 border-t border-beige" />
              <Link
                to="/"
                onClick={() => setOpenPanel(null)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-dark/80 transition hover:bg-cream hover:text-chocolate"
              >
                <Icon name="store" className="h-4 w-4" /> View Storefront
              </Link>
              <Link
                to="/admin/settings"
                onClick={() => setOpenPanel(null)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-dark/80 transition hover:bg-cream hover:text-chocolate"
              >
                <Icon name="settings" className="h-4 w-4" /> Store Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-700 transition hover:bg-red-50"
              >
                <Icon name="logout" className="h-4 w-4" /> Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
