import { Link } from 'react-router-dom';
import { Icon, LogoMark } from '../common/Icons.jsx';
import { useData } from '../../context/DataContext.jsx';
import { DEMO_DISCLOSURES, ROUTES } from '../../utils/constants.js';

const QUICK_LINKS = [
  { to: ROUTES.HOME, label: 'Home' },
  { to: ROUTES.SHOP, label: 'Shop' },
  { to: ROUTES.CATEGORIES, label: 'Categories' },
  { to: ROUTES.ABOUT, label: 'About Us' },
  { to: ROUTES.CONTACT, label: 'Contact' },
  { to: ROUTES.FAQ, label: 'FAQ' },
];

const SERVICE_LINKS = [
  { to: ROUTES.CONTACT, label: 'Contact Us' },
  { to: ROUTES.FAQ, label: 'FAQ' },
  { to: ROUTES.WISHLIST, label: 'Wishlist' },
  { to: ROUTES.ACCOUNT, label: 'My Account' },
  { to: ROUTES.ORDERS, label: 'Track / My Orders' },
];

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', icon: 'instagram' },
  { key: 'facebook', label: 'Facebook', icon: 'facebook' },
  { key: 'twitter', label: 'Twitter', icon: 'twitter' },
  { key: 'youtube', label: 'YouTube', icon: 'youtube' },
];

export default function Footer() {
  const { settings, categories } = useData();
  const year = new Date().getFullYear();
  const activeSocials = SOCIALS.filter((s) => settings.social && settings.social[s.key]);

  return (
    <footer className="mt-auto bg-dark text-cream/80">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
        <div className="sm:col-span-2 lg:col-span-4">
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5 rounded-lg" aria-label={`${settings.bakeryName} — home`}>
            <LogoMark className="h-11 w-11" />
            <span className="font-heading text-xl font-bold text-white">{settings.bakeryName}</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">{settings.tagline}</p>
          <div className="mt-5 flex items-center gap-2">
            {activeSocials.map((social) => (
              <a
                key={social.key}
                href={settings.social[social.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={`${settings.bakeryName} on ${social.label}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-caramel hover:text-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
              >
                <Icon name={social.icon} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links" className="lg:col-span-2">
          <h2 className="font-heading text-base font-semibold text-white">Quick Links</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-cream/70 transition hover:text-caramel">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Product categories" className="lg:col-span-3">
          <h2 className="font-heading text-base font-semibold text-white">Product Categories</h2>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
            {categories.slice(0, 7).map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`${ROUTES.SHOP}?category=${encodeURIComponent(cat.id)}`}
                  className="text-cream/70 transition hover:text-caramel"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to={ROUTES.CATEGORIES} className="font-medium text-caramel transition hover:text-white">
                All Categories
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-6 lg:col-span-3">
          <nav aria-label="Customer service">
            <h2 className="font-heading text-base font-semibold text-white">Customer Service</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-cream/70 transition hover:text-caramel">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-heading text-base font-semibold text-white">Get in Touch</h2>
            <ul className="mt-4 space-y-3 text-sm text-cream/70">
              <li className="flex gap-2.5">
                <Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <span>
                  {settings.address}, {settings.city}
                </span>
              </li>
              <li className="flex gap-2.5">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="transition hover:text-caramel">
                  {settings.phone}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <a href={`mailto:${settings.email}`} className="break-all transition hover:text-caramel">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-base font-semibold text-white">Opening Hours</h2>
            <ul className="mt-4 space-y-2 text-sm text-cream/70">
              <li className="flex gap-2.5">
                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <span>
                  <span className="font-medium text-cream">Mon – Sat:</span> {settings.openingHours.weekdays}
                </span>
              </li>
              <li className="flex gap-2.5">
                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <span>
                  <span className="font-medium text-cream">Sunday:</span> {settings.openingHours.weekend}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#2d2219]">
        <div className="container-page flex flex-col gap-3 py-5 text-xs leading-relaxed text-cream/60 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {settings.bakeryName}. All rights reserved. Made with love for sweet moments.
          </p>
          <p className="flex max-w-3xl items-start gap-2">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
            <span>{DEMO_DISCLOSURES.footer}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
