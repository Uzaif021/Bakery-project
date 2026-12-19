import { Link } from 'react-router-dom';
import { Icon } from '../components/common/Icons.jsx';
import { ROUTES } from '../utils/constants.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page Not Found');
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 font-heading text-4xl font-bold text-dark sm:text-5xl">This page has gone missing</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-dark/70">
        The page you are looking for may have been moved, or the link might be incorrect. Let&apos;s get you
        back to something sweet.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to={ROUTES.HOME} className="btn-primary">
          <Icon name="home" className="h-4 w-4" /> Back to Home
        </Link>
        <Link to={ROUTES.SHOP} className="btn-secondary">
          <Icon name="store" className="h-4 w-4" /> Browse the Shop
        </Link>
      </div>
    </section>
  );
}
