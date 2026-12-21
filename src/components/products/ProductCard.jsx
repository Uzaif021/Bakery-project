import { Link, useNavigate } from 'react-router-dom';
import ProductImage from '../common/ProductImage.jsx';
import { Icon, StarRating } from '../common/Icons.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCartFeedback, useWishlistFeedback } from '../../hooks/useShopFeedback.js';
import { formatPKR, getDiscountPercent } from '../../utils/pricing.js';
import {
  getProductStockStatus,
  getStockStatusLabel,
  isProductPurchasable,
} from '../../utils/catalog.js';

const STOCK_STYLES = {
  in_stock: 'text-emerald-700 bg-emerald-50',
  low_stock: 'text-amber-800 bg-amber-50',
  out_of_stock: 'text-red-700 bg-red-50',
};

export default function ProductCard({ product, onQuickView, layout = 'grid', className = '' }) {
  const { categories } = useData();
  const { isWishlisted } = useWishlist();
  const { addToCart } = useCartFeedback();
  const { toggleWishlist } = useWishlistFeedback();
  const navigate = useNavigate();

  if (!product) return null;

  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.previousPrice, product.price);
  const stockStatus = getProductStockStatus(product);
  const purchasable = isProductPurchasable(product);
  const wishlisted = isWishlisted(product.id);
  const detailPath = `/product/${product.id}`;
  const isList = layout === 'list';

  const handleAdd = () => {
    if (!product.customizable) {
      addToCart(product, { quantity: 1 });
      return;
    }
    // Customizable cakes need size/flavor choices; use Quick View or the product page.
    if (onQuickView) onQuickView(product);
    else navigate(`/product/${product.id}`);
  };

  const wishlistButton = (
    <button
      type="button"
      onClick={() => toggleWishlist(product)}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-soft transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate sm:h-9 sm:w-9 ${
        wishlisted
          ? 'border-chocolate/30 bg-chocolate text-white'
          : 'border-beige bg-white/95 text-chocolate hover:bg-cream'
      }`}
    >
      <Icon name={wishlisted ? 'heartFilled' : 'heart'} className="h-3.5 w-3.5 sm:h-4 sm:w-4" filled={wishlisted} />
    </button>
  );

  if (isList) {
    return (
      <article className={`card flex flex-col gap-4 p-4 transition hover:shadow-card sm:flex-row sm:gap-5 ${className}`}>
        <div className="relative w-full shrink-0 sm:w-52 lg:w-60">
          <Link to={detailPath} className="block overflow-hidden rounded-xl" tabIndex={-1} aria-hidden="true">
            <ProductImage src={product.images?.[0]} alt={product.name} className="aspect-[4/3] w-full" />
          </Link>
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5">
            {discount > 0 ? (
              <span className="pill bg-chocolate text-white">-{discount}%</span>
            ) : null}
            {!product.available ? <span className="pill bg-red-700 text-white">Unavailable</span> : null}
          </div>
          <div className="absolute right-2 top-2">{wishlistButton}</div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="eyebrow">{category?.name || 'Bakery'}</p>
          <h3 className="mt-1 font-heading text-lg font-semibold text-dark sm:text-xl">
            <Link to={detailPath} className="transition hover:text-chocolate">
              {product.name}
            </Link>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <StarRating rating={product.rating} />
            <span className={`pill ${STOCK_STYLES[stockStatus]}`}>{getStockStatusLabel(stockStatus)}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-dark/70">{product.description}</p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-xl font-bold text-chocolate">{formatPKR(product.price)}</span>
              {product.previousPrice && product.previousPrice > product.price ? (
                <span className="text-sm text-dark/45 line-through">{formatPKR(product.previousPrice)}</span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {purchasable ? (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn-primary btn-sm"
                  aria-label={
                    product.customizable
                      ? `Choose options for ${product.name}`
                      : `Add ${product.name} to cart`
                  }
                >
                  <Icon name="cart" className="h-4 w-4" />
                  {product.customizable ? 'Choose Options' : 'Add to Cart'}
                </button>
              ) : (
                <button type="button" className="btn-primary btn-sm" disabled aria-label={`${product.name} is out of stock`}>
                  Out of Stock
                </button>
              )}
              {onQuickView ? (
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="btn-secondary btn-sm"
                  aria-label={`Quick view ${product.name}`}
                >
                  <Icon name="eye" className="h-4 w-4" /> Quick View
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`card group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-card ${className}`}
    >
      <div className="relative">
        <Link to={detailPath} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
          <ProductImage
            src={product.images?.[0]}
            alt={product.name}
            className="aspect-[4/3] w-full"
            imgClassName="transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {discount > 0 ? (
            <span className="pill !px-2 !py-0.5 !text-[10px] bg-chocolate text-white sm:!px-2.5 sm:!py-1 sm:!text-xs">
              -{discount}%
            </span>
          ) : null}
          {product.isBestSeller ? (
            <span className="pill !px-2 !py-0.5 !text-[10px] bg-caramel text-dark sm:!px-2.5 sm:!py-1 sm:!text-xs">
              Best Seller
            </span>
          ) : null}
          {product.isFeatured && !product.isBestSeller ? (
            <span className="pill !px-2 !py-0.5 !text-[10px] bg-white/90 text-chocolate sm:!px-2.5 sm:!py-1 sm:!text-xs">
              Featured
            </span>
          ) : null}
        </div>
        <div className="absolute right-2 top-2 sm:right-3 sm:top-3">{wishlistButton}</div>
        {!product.available || product.stock <= 0 ? (
          <div className="absolute inset-x-0 bottom-0 bg-dark/70 py-1.5 text-center text-xs font-semibold uppercase tracking-wider text-white">
            Out of Stock
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <p className="eyebrow truncate text-[10px] tracking-[0.15em] sm:text-xs sm:tracking-[0.2em]">
            {category?.name || 'Bakery'}
          </p>
          <span
            className={`pill shrink-0 !px-1.5 !py-0.5 !text-[9px] sm:!px-2 sm:!text-[10px] ${STOCK_STYLES[stockStatus]}`}
          >
            {getStockStatusLabel(stockStatus)}
          </span>
        </div>

        <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug text-dark sm:text-lg">
          <Link to={detailPath} className="transition hover:text-chocolate">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5">
          <StarRating rating={product.rating} />
        </div>

        <p className="mt-2 hidden line-clamp-2 text-sm leading-relaxed text-dark/65 sm:block">
          {product.description}
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 sm:mt-3">
          <span className="font-heading text-lg font-bold text-chocolate sm:text-xl">
            {formatPKR(product.price)}
          </span>
          {product.previousPrice && product.previousPrice > product.price ? (
            <span className="text-xs text-dark/45 line-through sm:text-sm">
              {formatPKR(product.previousPrice)}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-1 flex-col justify-end gap-1.5 sm:mt-4 sm:gap-2">
          {purchasable ? (
            <button
              type="button"
              onClick={handleAdd}
              className="btn-primary w-full !px-2.5 !py-2 !text-[11px] sm:!px-5 sm:!py-2.5 sm:!text-sm"
              aria-label={product.customizable ? `Choose options for ${product.name}` : `Add ${product.name} to cart`}
            >
              <Icon name="cart" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              {product.customizable ? 'Choose Options' : 'Add to Cart'}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary w-full !px-2.5 !py-2 !text-[11px] sm:!px-5 sm:!py-2.5 sm:!text-sm"
              disabled
              aria-label={`${product.name} is out of stock`}
            >
              <Icon name="cart" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" /> Out of Stock
            </button>
          )}
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="btn-secondary w-full !px-2.5 !py-2 !text-[11px] sm:!px-5 sm:!py-2.5 sm:!text-sm"
              aria-label={`Quick view ${product.name}`}
            >
              <Icon name="eye" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" /> Quick View
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
