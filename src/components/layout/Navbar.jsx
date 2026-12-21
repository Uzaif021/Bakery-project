import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Icon, LogoMark } from '../common/Icons.jsx';
import MobileMenu from './MobileMenu.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { ROUTES } from '../../utils/constants.js';

const NAV_LINKS = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: ROUTES.SHOP, label: 'Shop' },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.CONTACT, label: 'Contact' },
  { to: ROUTES.FAQ, label: 'FAQ' },
];

export default function Navbar() {
  const { settings, categories } = useData();
  const { currentUser } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const catRef = useRef(null);
  const catButtonRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setCatOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!catOpen) return undefined;
    const onPointerDown = (event) => {
      if (catRef.current && !catRef.current.contains(event.target)) setCatOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setCatOpen(false);
        catButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [catOpen]);

  const submitSearch = (value) => {
    const term = String(value ?? '').trim();
    if (!term) navigate(ROUTES.SHOP);
    else navigate(`${ROUTES.SHOP}?search=${encodeURIComponent(term)}`);
    setQuery('');
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    submitSearch(query);
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-cream text-chocolate' : 'text-dark/80 hover:bg-cream/70 hover:text-chocolate'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 shadow-soft backdrop-blur xl:border-b xl:border-beige/80">
        <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-3 lg:h-[72px] lg:gap-4">
          <Link
            to={ROUTES.HOME}
            className="flex min-w-0 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:gap-2.5"
            aria-label={`${settings.bakeryName} — home`}
          >
            <LogoMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <span className="hidden leading-tight min-[360px]:block">
              <span className="block font-heading text-base font-bold text-dark sm:text-xl">
                {settings.bakeryName || 'Sweet Crumbs Bakery'}
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-chocolate/70 sm:block">
                Freshly baked daily
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.slice(0, 2).map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}

            <div ref={catRef} className="relative">
              <button
                ref={catButtonRef}
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                aria-expanded={catOpen}
                aria-haspopup="true"
                aria-controls="categories-dropdown"
                className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  catOpen ? 'bg-cream text-chocolate' : 'text-dark/80 hover:bg-cream/70 hover:text-chocolate'
                }`}
              >
                Categories
                <Icon name="chevronDown" className={`h-3.5 w-3.5 transition ${catOpen ? 'rotate-180' : ''}`} />
              </button>
              {catOpen ? (
                <div
                  id="categories-dropdown"
                  className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-beige bg-white p-2 shadow-card"
                >
                  <ul className="max-h-80 overflow-y-auto">
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          to={`${ROUTES.SHOP}?category=${encodeURIComponent(cat.id)}`}
                          onClick={() => setCatOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-dark/80 transition hover:bg-cream hover:text-chocolate"
                        >
                          <span>{cat.name}</span>
                          <Icon name="chevronRight" className="h-3.5 w-3.5 text-chocolate/50" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-1 border-t border-beige pt-1">
                    <Link
                      to={ROUTES.CATEGORIES}
                      onClick={() => setCatOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-chocolate transition hover:bg-cream"
                    >
                      View all categories
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            {NAV_LINKS.slice(2).map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="hidden items-center xl:flex"
            >
              <label htmlFor="navbar-search" className="sr-only">
                Search products
              </label>
              <input
                id="navbar-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search treats…"
                className="h-10 w-36 rounded-l-full border border-r-0 border-beige bg-cream/60 pl-4 pr-2 text-sm text-dark placeholder:text-dark/70 focus:border-chocolate focus:outline-none focus:ring-2 focus:ring-caramel/60 xl:w-48"
              />
              <button
                type="submit"
                className="inline-flex h-10 w-10 items-center justify-center rounded-r-full bg-chocolate text-white transition hover:bg-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate focus-visible:ring-offset-2"
                aria-label="Search"
              >
                <Icon name="search" className="h-4 w-4" />
              </button>
            </form>

            <Link
              to={ROUTES.WISHLIST}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-dark/80 transition hover:bg-cream hover:text-chocolate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:h-10 sm:w-10"
              aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
            >
              <Icon name="heart" className="h-5 w-5" />
              {wishlistCount > 0 ? (
                <span
                  className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-chocolate px-1 text-[10px] font-bold text-white"
                  aria-hidden="true"
                >
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              ) : null}
            </Link>

            <Link
              to={ROUTES.CART}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-dark/80 transition hover:bg-cream hover:text-chocolate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:h-10 sm:w-10"
              aria-label={`Shopping cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            >
              <Icon name="cart" className="h-5 w-5" />
              {itemCount > 0 ? (
                <span
                  className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-chocolate px-1 text-[10px] font-bold text-white"
                  aria-hidden="true"
                >
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </Link>

            <Link
              to={currentUser ? ROUTES.ACCOUNT : ROUTES.LOGIN}
              className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-dark/80 transition hover:bg-cream hover:text-chocolate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:inline-flex"
              aria-label={currentUser ? `My account (${currentUser.fullName})` : 'Login or sign up'}
            >
              <Icon name="user" className="h-5 w-5" />
              <span className="hidden xl:inline">{currentUser ? currentUser.fullName.split(' ')[0] : 'Login'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-dark transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:h-10 sm:w-10 lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Icon name="menu" className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet / small-laptop search bar (scrolls away with the page, header stays compact) */}
      <div className="border-b border-beige/80 bg-white pb-3 shadow-soft xl:hidden">
        <div className="container-page">
          <form role="search" onSubmit={handleSearchSubmit} className="flex items-center">
            <label htmlFor="navbar-search-mobile" className="sr-only">
              Search products
            </label>
            <input
              id="navbar-search-mobile"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cakes, bread, cookies..."
              className="h-10 w-full min-w-0 rounded-l-full border border-r-0 border-beige bg-cream/60 pl-4 pr-2 text-sm text-dark placeholder:text-dark/70 focus:border-chocolate focus:outline-none focus:ring-2 focus:ring-caramel/60"
            />
            <button
              type="submit"
              className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-r-full bg-chocolate text-white transition hover:bg-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate focus-visible:ring-offset-2"
              aria-label="Search"
            >
              <Icon name="search" className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
        settingName={settings.bakeryName}
        currentUser={currentUser}
        cartCount={itemCount}
        wishlistCount={wishlistCount}
        onSearch={submitSearch}
      />
    </>
  );
}
