import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import ProductGrid from '../products/ProductGrid.jsx';
import { useData } from '../../context/DataContext.jsx';
import { ROUTES } from '../../utils/constants.js';

/**
 * Featured Products: distinct from Best Sellers — prefers featured items that are not already
 * best sellers, then fills with the newest arrivals.
 */
export default function FeaturedProducts({ onQuickView }) {
  const { products } = useData();

  const byNewest = (a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
    String(a.name).localeCompare(String(b.name));

  const featured = products.filter((p) => p.isFeatured);
  const nonBestFeatured = featured.filter((p) => !p.isBestSeller).sort(byNewest);
  const restFeatured = featured.filter((p) => p.isBestSeller).sort(byNewest);
  const nonBestOthers = products.filter((p) => !p.isFeatured && !p.isBestSeller).sort(byNewest);

  const collection = [...nonBestFeatured, ...restFeatured, ...nonBestOthers].slice(0, 8);

  if (collection.length === 0) return null;

  return (
    <section className="section-pad bg-white" aria-labelledby="featured-products-heading">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Handpicked for you</p>
            <h2 id="featured-products-heading" className="section-title mt-2">
              Featured Products
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-dark/70 sm:text-base">
              Fresh arrivals and baker&apos;s picks — a rotating collection of our favourite bakes and new
              seasonal creations.
            </p>
          </div>
          <Link
            to={`${ROUTES.SHOP}?sort=newest`}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
          >
            Browse new arrivals
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>

        <ProductGrid products={collection} onQuickView={onQuickView} className="mt-8" />
      </div>
    </section>
  );
}
