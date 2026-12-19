import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import ProfileForm from '../components/account/ProfileForm.jsx';
import PasswordForm from '../components/account/PasswordForm.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useData } from '../context/DataContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getCustomerOrders, getCustomerStats } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate } from '../utils/helpers.js';
import { DEMO_DISCLOSURES, ROUTES } from '../utils/constants.js';

export default function Account() {
  useDocumentTitle('My Account');
  const { currentUser, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { orders } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const customerOrders = getCustomerOrders(currentUser.id, orders);
  const stats = getCustomerStats(currentUser.id, orders);

  const handleLogout = () => {
    const result = logout();
    setConfirmLogout(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not log out. Please try again.');
      return;
    }
    toast.info('You have been logged out.');
    navigate(ROUTES.HOME, { replace: true });
  };

  const initials = String(currentUser.fullName || '')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <>
      <PageHeader
        title="My Account"
        subtitle="Manage your profile, password, saved items and demo order history."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'My Account' },
        ]}
      >
        <button type="button" onClick={() => setConfirmLogout(true)} className="btn-secondary">
          <Icon name="logout" className="h-4 w-4" /> Log Out
        </button>
      </PageHeader>

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div className="demo-note mb-6" role="note">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
            <span>{DEMO_DISCLOSURES.auth}</span>
          </div>

          {/* Profile summary */}
          <div className="card flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-chocolate font-heading text-xl font-bold text-white"
              >
                {initials || 'SC'}
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-bold text-dark">{currentUser.fullName}</h2>
                <p className="truncate text-sm text-dark/65">{currentUser.email}</p>
                <p className="mt-0.5 text-xs text-dark/50">
                  Member since {formatDisplayDate(currentUser.createdAt)}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-3 text-center sm:gap-4">
              <div className="rounded-xl bg-cream/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/50">Orders</dt>
                <dd className="mt-0.5 font-heading text-2xl font-bold text-chocolate">{stats.orderCount}</dd>
              </div>
              <div className="rounded-xl bg-cream/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/50">Total spent</dt>
                <dd className="mt-0.5 font-heading text-lg font-bold text-chocolate sm:text-xl">
                  {formatPKR(stats.totalSpending)}
                </dd>
              </div>
              <div className="rounded-xl bg-cream/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/50">Wishlist</dt>
                <dd className="mt-0.5 font-heading text-2xl font-bold text-chocolate">{wishlistCount}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            {/* Left: forms */}
            <div className="min-w-0 space-y-6">
              <section className="card p-5 sm:p-6" aria-labelledby="profile-heading">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
                    <Icon name="user" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 id="profile-heading" className="font-heading text-xl font-semibold text-dark">
                      Profile Details
                    </h2>
                    <p className="mt-0.5 text-xs text-dark/60">
                      Update your contact details to speed up checkout.
                    </p>
                  </div>
                </div>
                <div className="mt-5">
                  <ProfileForm />
                </div>
              </section>

              <section className="card p-5 sm:p-6" aria-labelledby="password-heading">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
                    <Icon name="lock" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 id="password-heading" className="font-heading text-xl font-semibold text-dark">
                      Change Password
                    </h2>
                    <p className="mt-0.5 text-xs text-dark/60">
                      Demo-only password stored locally in this browser.
                    </p>
                  </div>
                </div>
                <div className="mt-5">
                  <PasswordForm />
                </div>
              </section>
            </div>

            {/* Right: shortcuts */}
            <aside className="min-w-0 space-y-4">
              <div className="card p-5 sm:p-6">
                <h2 className="font-heading text-lg font-semibold text-dark">Quick Links</h2>
                <nav aria-label="Account shortcuts" className="mt-4 space-y-2">
                  <Link
                    to={ROUTES.ORDERS}
                    className="flex items-center justify-between gap-3 rounded-xl border border-beige bg-cream/50 px-4 py-3 text-sm font-medium text-dark transition hover:border-caramel hover:bg-cream"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon name="package" className="h-5 w-5 text-chocolate" /> My Orders
                    </span>
                    <span className="text-xs text-dark/55">{customerOrders.length}</span>
                  </Link>
                  <Link
                    to={ROUTES.WISHLIST}
                    className="flex items-center justify-between gap-3 rounded-xl border border-beige bg-cream/50 px-4 py-3 text-sm font-medium text-dark transition hover:border-caramel hover:bg-cream"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon name="heart" className="h-5 w-5 text-chocolate" /> My Wishlist
                    </span>
                    <span className="text-xs text-dark/55">{wishlistCount}</span>
                  </Link>
                  <Link
                    to={ROUTES.CART}
                    className="flex items-center justify-between gap-3 rounded-xl border border-beige bg-cream/50 px-4 py-3 text-sm font-medium text-dark transition hover:border-caramel hover:bg-cream"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon name="bag" className="h-5 w-5 text-chocolate" /> Shopping Cart
                    </span>
                    <Icon name="chevronRight" className="h-4 w-4 text-dark/40" />
                  </Link>
                </nav>
              </div>

              <div className="rounded-2xl border border-beige bg-white/70 p-4 text-xs leading-relaxed text-dark/65">
                <p className="flex items-start gap-2">
                  <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                  <span>
                    Forgot your demo password? Clearing this site&apos;s browser storage resets all demo
                    data, including accounts and orders, back to the seeded state.
                  </span>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ConfirmModal
        open={confirmLogout}
        title="Log out of your account?"
        message="You can log back in at any time with your email and demo password. Your cart and wishlist stay saved in this browser."
        confirmLabel="Yes, log out"
        cancelLabel="Stay logged in"
        tone="danger"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
