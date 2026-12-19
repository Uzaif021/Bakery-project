import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, LogoMark } from '../common/Icons.jsx';
import { ROUTES } from '../../utils/constants.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled])';

const MAIN_LINKS = [
  { to: ROUTES.HOME, label: 'Home' },
  { to: ROUTES.SHOP, label: 'Shop' },
  { to: ROUTES.CATEGORIES, label: 'Categories' },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.CONTACT, label: 'Contact' },
  { to: ROUTES.FAQ, label: 'FAQ' },
];

export default function MobileMenu({
  open,
  onClose,
  categories = [],
  settingName,
  currentUser,
  cartCount = 0,
  wishlistCount = 0,
  onSearch,
}) {
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const [query, setQuery] = useState('');
  const [catOpen, setCatOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    lastFocusedRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector(FOCUSABLE);
      if (first) first.focus();
    }, 0);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      const prev = lastFocusedRef.current;
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSearch = (event) => {
    event.preventDefault();
    onSearch(query);
    setQuery('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[55] lg:hidden" role="presentation">
      <div
        className="absolute inset-0 bg-dark/55 backdrop-blur-sm"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-white shadow-card"
      >
        <div className="flex items-center justify-between border-b border-beige px-4 py-3.5">
          <span className="flex items-center gap-2">
            <LogoMark className="h-9 w-9" />
            <span className="font-heading text-lg font-bold leading-none text-dark">
              {settingName || 'Sweet Crumbs'}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-dark transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
            aria-label="Close menu"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-beige px-4 py-4">
          <form role="search" onSubmit={handleSearch} className="flex items-center gap-2">
            <label htmlFor="mobile-search" className="sr-only">
              Search products
            </label>
            <input
              id="mobile-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cakes, bread, cookies…"
              className="field-input"
            />
            <button type="submit" className="btn-primary shrink-0 px-4" aria-label="Search">
              <Icon name="search" className="h-4 w-4" />
            </button>
          </form>
        </div>

        <nav aria-label="Mobile" className="flex-1 px-2 py-3">
          <ul className="space-y-1 text-sm font-medium">
            {MAIN_LINKS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2.5 text-dark transition hover:bg-cream hover:text-chocolate"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                aria-expanded={catOpen}
                aria-controls="mobile-categories"
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-dark transition hover:bg-cream"
              >
                <span>Shop by Category</span>
                <Icon name="chevronDown" className={`h-4 w-4 transition ${catOpen ? 'rotate-180' : ''}`} />
              </button>
              {catOpen ? (
                <ul id="mobile-categories" className="ml-3 mt-1 space-y-1 border-l border-beige pl-3">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`${ROUTES.SHOP}?category=${encodeURIComponent(cat.id)}`}
                        onClick={onClose}
                        className="block rounded-lg px-2 py-2 text-left text-dark/80 transition hover:bg-cream hover:text-chocolate"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to={ROUTES.CATEGORIES}
                      onClick={onClose}
                      className="block rounded-lg px-2 py-2 font-semibold text-chocolate transition hover:bg-cream"
                    >
                      View all categories
                    </Link>
                  </li>
                </ul>
              ) : null}
            </li>
          </ul>
        </nav>

        <div className="space-y-2 border-t border-beige px-4 py-4">
          <Link
            to={ROUTES.WISHLIST}
            onClick={onClose}
            className="flex w-full items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm font-medium text-dark"
          >
            <span className="inline-flex items-center gap-2">
              <Icon name="heart" className="h-4 w-4 text-chocolate" /> Wishlist
            </span>
            <span className="pill bg-white text-chocolate">{wishlistCount}</span>
          </Link>
          <Link
            to={ROUTES.CART}
            onClick={onClose}
            className="flex w-full items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm font-medium text-dark"
          >
            <span className="inline-flex items-center gap-2">
              <Icon name="cart" className="h-4 w-4 text-chocolate" /> Cart
            </span>
            <span className="pill bg-white text-chocolate">{cartCount}</span>
          </Link>
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => {
              onClose();
              navigate(currentUser ? ROUTES.ACCOUNT : ROUTES.LOGIN);
            }}
          >
            <Icon name="user" className="h-4 w-4" />
            {currentUser ? `My Account (${currentUser.fullName.split(' ')[0]})` : 'Login / Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
}
