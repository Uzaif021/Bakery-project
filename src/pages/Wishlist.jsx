import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatPKR, getDiscountPercent } from '../utils/pricing.js';
import { getStockStatusLabel } from '../utils/catalog.js';
import { ROUTES } from '../utils/constants.js';

const STOCK_STYLES = {
  in_stock: 'bg-emerald-50 text-emerald-800',
  low_stock: 'bg-amber-50 text-amber-900',
  out_of_stock: 'bg-red-50 text-red-700',
};

export default function Wishlist() {
  useDocumentTitle('My Wishlist');
  const { items, count, removeFromWishlist, moveToCart } = useWishlist();
  const toast = useToast();

  const handleRemove = (product) => {
    const result = removeFromWishlist(product.id);
    if (!result.ok) {
      toast.error(result.error || 'Could not remove this item from your wishlist.');
      return;
    }
    toast.info(`${product.name} removed from your wishlist.`);
  };

  const handleMoveToCart = (item) => {
    const { product, available } = item;
    if (!available) {
      toast.error(`${product.name} is not available for purchase right now.`);
      return;
    }
    const result = moveToCart(product.id);
    if (!result.ok) {
      toast.error(result.error || 'Could not move this item to your cart.');
      return;
    }
    toast.success(result.message || `${product.name} moved to your cart.`);
  };

  return (
    <>
      <PageHeader
        title="My Wishlist"
        subtitle="Your saved treats, kept safe in this browser. Move them to your cart whenever the craving strikes."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Wishlist' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          {count === 0 ? (
            <EmptyState
              icon="heart"
              title="Your wishlist is empty"
              message="Tap the heart on any product card, in Quick View, or on a product page to save your favourites here."
              action={{ label: 'Browse the Shop', to: ROUTES.SHOP, icon: 'store' }}
            >
              <Link to={ROUTES.CATEGORIES} className="btn-secondary">
                <Icon name="grid" className="h-4 w-4" /> Explore Categories
              </Link>
            </EmptyState>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-semibold text-dark">
                  Saved Items{' '}
                  <span className="text-sm font-normal text-dark/70">
                    ({count} {count === 1 ? 'item' : 'items'})
                  </span>
                </h2>
                <Link
                  to={ROUTES.SHOP}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
                >
                  Continue shopping <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {items.map((item) => {
                  const { product, available, stockStatus } = item;
                  const discount = getDiscountPercent(product.previousPrice, product.price);
                  return (
                    <li
                      key={product.id}
                      className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className="shrink-0 self-start"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <ProductImage
                          src={product.images?.[0]}
                          alt=""
                          className="h-28 w-28 rounded-xl border border-beige sm:h-32 sm:w-32"
                          sizes="(min-width: 640px) 128px, 112px"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-heading text-lg font-semibold leading-snug text-dark">
                            <Link to={`/product/${product.id}`} className="transition hover:text-chocolate">
                              {product.name}
                            </Link>
                          </h3>
                          <span className={`pill shrink-0 ${STOCK_STYLES[stockStatus]}`}>
                            {getStockStatusLabel(stockStatus)}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                          <span className="font-heading text-lg font-bold text-chocolate">
                            {formatPKR(product.price)}
                          </span>
                          {product.previousPrice && product.previousPrice > product.price ? (
                            <>
                              <span className="text-sm text-dark/70 line-through">
                                {formatPKR(product.previousPrice)}
                              </span>
                              <span className="pill bg-chocolate text-white">Save {discount}%</span>
                            </>
                          ) : null}
                        </div>

                        {product.customizable ? (
                          <p className="mt-1.5 text-xs text-dark/70">
                            Customizable cake — choose size, flavour and message on the product page.
                          </p>
                        ) : null}

                        {!available ? (
                          <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-800">
                            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {product.available
                              ? 'Out of stock right now — check back soon.'
                              : 'Currently unavailable for purchase.'}
                          </p>
                        ) : null}

                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                          {available ? (
                            product.customizable ? (
                              <Link to={`/product/${product.id}`} className="btn-primary btn-sm">
                                <Icon name="bag" className="h-4 w-4" /> Choose Options
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMoveToCart(item)}
                                className="btn-primary btn-sm"
                              >
                                <Icon name="cart" className="h-4 w-4" /> Move to Cart
                              </button>
                            )
                          ) : (
                            <button type="button" className="btn-primary btn-sm" disabled>
                              <Icon name="cart" className="h-4 w-4" /> Move to Cart
                            </button>
                          )}
                          <Link to={`/product/${product.id}`} className="btn-secondary btn-sm">
                            <Icon name="eye" className="h-4 w-4" /> View Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(product)}
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            aria-label={`Remove ${product.name} from wishlist`}
                          >
                            <Icon name="trash" className="h-4 w-4" /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-dark/70">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                Your wishlist is stored only in this browser. Items removed from the catalog are cleaned up
                automatically.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
