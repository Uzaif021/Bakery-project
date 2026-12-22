import { Link } from 'react-router-dom';
import ProductImage from '../common/ProductImage.jsx';
import { Icon } from '../common/Icons.jsx';
import { formatPKR } from '../../utils/pricing.js';

/**
 * Single cart line.
 * line: { key, productId, product, quantity, maxQuantity, customization, unitPrice, lineTotal, valid, issue }
 */
export default function CartItem({ line, onUpdateQuantity, onRemove }) {
  const { product, quantity, maxQuantity, customization, unitPrice, lineTotal, valid, issue, key } = line;
  const name = product ? product.name : 'Unavailable product';
  const detailPath = product ? `/product/${product.id}` : null;
  const max = Math.max(0, Number(maxQuantity) || 0);
  const canDecrease = valid && quantity > 1;
  const canIncrease = valid && quantity < max;

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-soft sm:p-5 ${
        valid ? 'border-beige' : 'border-red-200 bg-red-50/40'
      }`}
      aria-label={`Cart item: ${name}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex min-w-0 flex-1 gap-4">
          {detailPath && valid ? (
            <Link to={detailPath} className="shrink-0" tabIndex={-1} aria-hidden="true">
              <ProductImage
                src={product.images?.[0]}
                alt=""
                className="h-24 w-24 rounded-xl border border-beige sm:h-28 sm:w-28"
                sizes="112px"
              />
            </Link>
          ) : (
            <ProductImage
              src={product?.images?.[0]}
              alt={product ? `${name} (unavailable)` : 'Unavailable product'}
              className="h-24 w-24 shrink-0 rounded-xl border border-beige opacity-70 sm:h-28 sm:w-28"
              sizes="112px"
            />
          )}

          <div className="min-w-0 flex-1">
            <h3 className="font-heading text-lg font-semibold leading-snug text-dark">
              {detailPath && valid ? (
                <Link to={detailPath} className="transition hover:text-chocolate">
                  {name}
                </Link>
              ) : (
                name
              )}
            </h3>

            <p className="mt-1.5 text-sm text-dark/70">
              {formatPKR(unitPrice)} <span className="text-xs text-dark/70">each</span>
            </p>

            {customization ? (
              <dl className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-1 rounded-xl bg-cream/70 px-3 py-2 text-xs text-dark/75 sm:grid-cols-2">
                <div className="flex gap-1">
                  <dt className="font-semibold text-dark/70">Size:</dt>
                  <dd>{customization.size}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="font-semibold text-dark/70">Flavor:</dt>
                  <dd>{customization.flavor}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="font-semibold text-dark/70">Cream:</dt>
                  <dd>{customization.cream}</dd>
                </div>
                {customization.message ? (
                  <div className="flex gap-1 sm:col-span-2">
                    <dt className="font-semibold text-dark/70">Message:</dt>
                    <dd className="break-words">&ldquo;{customization.message}&rdquo;</dd>
                  </div>
                ) : null}
                {customization.specialInstructions ? (
                  <div className="flex gap-1 sm:col-span-2">
                    <dt className="shrink-0 font-semibold text-dark/70">Instructions:</dt>
                    <dd className="break-words">{customization.specialInstructions}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            {!valid ? (
              <p role="alert" className="mt-2.5 inline-flex items-start gap-1.5 rounded-lg bg-red-100 px-2.5 py-1.5 text-xs font-medium text-red-800">
                <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {issue || 'This item is not available for checkout.'} — remove it to continue.
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-beige pt-3 sm:flex-col sm:items-end sm:justify-between sm:border-0 sm:pt-0">
          {valid ? (
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <span className="sr-only" id={`qty-label-${key}`}>
                Quantity for {name}
              </span>
              <div
                className="inline-flex items-center rounded-full border border-beige bg-cream/50"
                role="group"
                aria-labelledby={`qty-label-${key}`}
              >
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(key, quantity - 1)}
                  disabled={!canDecrease}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-chocolate transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Decrease quantity of ${name}`}
                >
                  <Icon name="minus" className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min="1"
                  max={max}
                  value={quantity}
                  onChange={(event) => {
                    const raw = Number(event.target.value);
                    if (event.target.value === '' || !Number.isFinite(raw)) return;
                    onUpdateQuantity(key, raw);
                  }}
                  aria-label={`Quantity of ${name}`}
                  className="w-11 border-0 bg-transparent p-0 text-center text-sm font-semibold text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
                />
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(key, quantity + 1)}
                  disabled={!canIncrease}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-chocolate transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Increase quantity of ${name}`}
                >
                  <Icon name="plus" className="h-4 w-4" />
                </button>
              </div>
              <span className="text-[11px] text-dark/70">
                {max > 0 ? `Max ${max} available` : 'Out of stock'}
              </span>
            </div>
          ) : (
            <span className="pill bg-red-100 text-red-800">Unavailable</span>
          )}

          <div className="flex flex-col items-end gap-2">
            <p className="font-heading text-lg font-bold text-chocolate">
              {valid ? formatPKR(lineTotal) : '—'}
            </p>
            <button
              type="button"
              onClick={() => onRemove(key)}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              aria-label={`Remove ${name} from cart`}
            >
              <Icon name="trash" className="h-4 w-4" /> Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
