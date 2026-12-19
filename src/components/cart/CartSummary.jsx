import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import Button from '../common/Button.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPKR } from '../../utils/pricing.js';
import { FREE_DELIVERY_THRESHOLD, ROUTES } from '../../utils/constants.js';

/**
 * Order totals panel used on the Cart page (and in a compact form elsewhere).
 * All figures come from the shared CartContext pricing computation.
 */
export default function CartSummary({
  showCheckoutButton = true,
  checkoutTo = ROUTES.CHECKOUT,
  checkoutLabel = 'Proceed to Checkout',
  onCheckout,
  compact = false,
}) {
  const {
    itemCount,
    subtotal,
    discount,
    deliveryCharge,
    grandTotal,
    appliedCoupon,
    checkoutAllowed,
    invalidReasons,
    couponStatus,
    couponError,
  } = useCart();

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <aside
      aria-label="Order summary"
      className={`card p-5 ${compact ? '' : 'sm:p-6'}`}
    >
      <h2 className="font-heading text-xl font-semibold text-dark">Order Summary</h2>
      <p className="mt-1 text-xs text-dark/55">
        {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
      </p>

      {itemCount > 0 ? (
        <div className="mt-4 rounded-xl border border-beige bg-cream/60 p-3.5">
          {remainingForFree > 0 ? (
            <p className="text-xs leading-relaxed text-dark/75">
              Add <span className="font-semibold text-chocolate">{formatPKR(remainingForFree)}</span> more
              to unlock <span className="font-semibold text-dark">free delivery</span> (on merchandise
              subtotal of Rs. 3,000 before discounts).
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Icon name="check" className="h-4 w-4" />
              You&apos;ve unlocked free delivery!
            </p>
          )}
          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-beige"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={progress}
            aria-label="Progress toward free delivery"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                remainingForFree === 0 ? 'bg-emerald-600' : 'bg-caramel'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-dark/70">Subtotal</dt>
          <dd className="font-medium text-dark">{formatPKR(subtotal)}</dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-dark/70">
            Discount
            {appliedCoupon ? (
              <span className="ml-1.5 text-xs text-dark/50">
                ({appliedCoupon.code} · {appliedCoupon.discountPercent}%)
              </span>
            ) : null}
          </dt>
          <dd className={`font-medium ${discount > 0 ? 'text-emerald-700' : 'text-dark'}`}>
            {discount > 0 ? `− ${formatPKR(discount)}` : formatPKR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-dark/70">Delivery</dt>
          <dd className="font-medium text-dark">
            {itemCount === 0 ? (
              '—'
            ) : deliveryCharge === 0 ? (
              <span className="font-semibold text-emerald-700">Free</span>
            ) : (
              formatPKR(deliveryCharge)
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-beige pt-3">
          <dt className="font-heading text-lg font-semibold text-dark">Grand Total</dt>
          <dd className="font-heading text-xl font-bold text-chocolate" aria-live="polite">
            {formatPKR(grandTotal)}
          </dd>
        </div>
      </dl>

      {!checkoutAllowed && invalidReasons.length > 0 ? (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-800">
          <p className="font-semibold">Checkout is not available yet:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {invalidReasons.map((reason, index) => (
              <li key={`${reason}-${index}`}>{reason}</li>
            ))}
          </ul>
          {couponStatus !== 'none' && couponStatus !== 'valid' && couponError ? (
            <p className="mt-1">Remove the invalid coupon in the coupon section to continue.</p>
          ) : null}
        </div>
      ) : null}

      {showCheckoutButton ? (
        <>
          {checkoutAllowed ? (
            onCheckout ? (
              <Button onClick={onCheckout} fullWidth size="lg" className="mt-5" icon="lock">
                {checkoutLabel}
              </Button>
            ) : (
              <Link to={checkoutTo} className="btn-primary btn-lg mt-5 w-full">
                <Icon name="lock" className="h-4 w-4" />
                {checkoutLabel}
              </Link>
            )
          ) : (
            <button
              type="button"
              className="btn-primary btn-lg mt-5 w-full"
              disabled
              aria-describedby="checkout-disabled-reason"
            >
              <Icon name="lock" className="h-4 w-4" />
              {checkoutLabel}
            </button>
          )}
          {!checkoutAllowed ? (
            <p id="checkout-disabled-reason" className="mt-2 text-center text-xs text-dark/60">
              Fix the items flagged above to continue to checkout.
            </p>
          ) : null}
        </>
      ) : null}
    </aside>
  );
}
