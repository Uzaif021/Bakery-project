import { Link } from 'react-router-dom';
import ProductImage from '../common/ProductImage.jsx';
import { Icon } from '../common/Icons.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPKR } from '../../utils/pricing.js';
import { ROUTES } from '../../utils/constants.js';

/** Compact, read-only order review shown next to the checkout form. */
export default function OrderSummary() {
  const { lines, itemCount, subtotal, discount, deliveryCharge, grandTotal, appliedCoupon } = useCart();
  const validLines = lines.filter((l) => l.valid);

  return (
    <aside aria-label="Order review" className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold text-dark">Your Order</h2>
        <Link
          to={ROUTES.CART}
          className="text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
        >
          Edit cart
        </Link>
      </div>
      <p className="mt-1 text-xs text-dark/70">
        {itemCount} {itemCount === 1 ? 'item' : 'items'} · prices in PKR
      </p>

      <ul className="mt-4 max-h-[22rem] space-y-3 overflow-y-auto pr-1">
        {validLines.map((line) => (
          <li key={line.key} className="flex gap-3">
            <ProductImage
              src={line.product.images?.[0]}
              alt=""
              className="h-16 w-16 shrink-0 rounded-xl border border-beige"
              sizes="64px"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-dark">{line.product.name}</p>
              <p className="mt-0.5 text-xs text-dark/70">
                {formatPKR(line.unitPrice)} × {line.quantity}
              </p>
              {line.customization ? (
                <p className="mt-1 text-[11px] leading-relaxed text-dark/70">
                  {line.customization.size} · {line.customization.flavor} · {line.customization.cream}
                  {line.customization.message ? ` · “${line.customization.message}”` : ''}
                  {line.customization.specialInstructions
                    ? ` · Note: ${line.customization.specialInstructions}`
                    : ''}
                </p>
              ) : null}
            </div>
            <p className="shrink-0 text-sm font-semibold text-dark">{formatPKR(line.lineTotal)}</p>
          </li>
        ))}
      </ul>

      <dl className="mt-5 space-y-2.5 border-t border-beige pt-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-dark/70">Subtotal</dt>
          <dd className="font-medium text-dark">{formatPKR(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-dark/70">
            Discount
            {appliedCoupon ? (
              <span className="ml-1 text-xs text-dark/70">({appliedCoupon.code})</span>
            ) : null}
          </dt>
          <dd className={`font-medium ${discount > 0 ? 'text-emerald-700' : 'text-dark'}`}>
            {discount > 0 ? `− ${formatPKR(discount)}` : formatPKR(0)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-dark/70">Delivery</dt>
          <dd className="font-medium text-dark">
            {deliveryCharge === 0 ? (
              <span className="font-semibold text-emerald-700">Free</span>
            ) : (
              formatPKR(deliveryCharge)
            )}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-beige pt-3">
          <dt className="font-heading text-lg font-semibold text-dark">Grand Total</dt>
          <dd className="font-heading text-xl font-bold text-chocolate">{formatPKR(grandTotal)}</dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 rounded-xl bg-cream/70 px-3.5 py-2.5 text-xs leading-relaxed text-dark/70">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
        <span>Delivery is free when the merchandise subtotal is Rs. 3,000 or more, before discounts.</span>
      </p>
    </aside>
  );
}
