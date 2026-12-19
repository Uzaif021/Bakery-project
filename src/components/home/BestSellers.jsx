import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import ProductGrid from '../products/ProductGrid.jsx';
import { useData } from '../../context/DataContext.jsx';
import { ROUTES } from '../../utils/constants.js';

/** Home "Best Sellers" section showing 4–8 popular `isBestSeller` products. */
export default function BestSellers({ onQuickView }) {
  const { products } = useData();
  const bestSellers = products
    .filter((p) => p.isBestSeller)
    .sort((a, b) => Number(b.rating) - Number(a.rating) || String(a.name).localeCompare(String(b.name)))
    .slice(0, 8);

  if (bestSellers.length === 0) return null;

  return (
    <section className="section-pad bg-white" aria-labelledby="home-bestsellers-heading">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Customer favourites</p>
            <h2 id="home-bestsellers-heading" className="section-title mt-2">
              Best Sellers
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-dark/65 sm:text-base">
              The treats our customers keep coming back for — baked in small batches and gone by evening.
            </p>
          </div>
          <Link
            to={ROUTES.SHOP}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
          >
            Shop all products
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>

        <ProductGrid products={bestSellers} onQuickView={onQuickView} className="mt-8" />
      </div>
    </section>
  );
}
