import { useId, useState } from 'react';
import { Icon } from '../common/Icons.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR } from '../../utils/pricing.js';

/**
 * Coupon entry / applied-coupon management. One coupon per order; feedback for invalid,
 * disabled, expired and already-applied codes comes from CartContext.applyCoupon.
 */
export default function CouponForm() {
  const { couponCode, appliedCoupon, applyCoupon, removeCoupon, subtotal, itemCount, discount } = useCart();
  const { offers } = useData();
  const toast = useToast();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const activeCodes = offers.filter((o) => o.enabled).map((o) => o.code);

  const handleApply = (event) => {
    event.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Enter a coupon code.');
      return;
    }
    if (itemCount === 0) {
      setError('Add items before applying a coupon.');
      return;
    }
    const result = applyCoupon(trimmed);
    if (!result.ok) {
      setError(result.error || 'Could not apply this coupon.');
      return;
    }
    setError('');
    setCode('');
    toast.success(result.message || `Coupon ${trimmed} applied.`);
  };

  const handleRemove = () => {
    const result = removeCoupon();
    if (!result.ok) {
      toast.error(result.error || 'Could not remove the coupon.');
      return;
    }
    setError('');
    toast.info('Coupon removed.');
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
          <Icon name="tag" className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-heading text-xl font-semibold text-dark">Have a coupon?</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-dark/70">
            One coupon per order. Discounts apply to the merchandise subtotal before delivery.
          </p>
        </div>
      </div>

      {appliedCoupon ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
              <Icon name="check" className="h-4 w-4" />
              <span className="font-mono tracking-wide">{appliedCoupon.code}</span> applied
            </p>
            <p className="mt-0.5 text-xs text-emerald-800">
              {appliedCoupon.name} — {appliedCoupon.discountPercent}% off
              {discount > 0 ? ` (${formatPKR(discount)} saved on ${formatPKR(subtotal)})` : ''}
            </p>
          </div>
          <button type="button" onClick={handleRemove} className="btn-secondary btn-sm">
            Remove coupon
          </button>
        </div>
      ) : (
        <form onSubmit={handleApply} noValidate className="mt-4">
          <label htmlFor={inputId} className="field-label">
            Coupon code
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={inputId}
              type="text"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                if (error) setError('');
              }}
              placeholder="e.g. SWEET10"
              autoComplete="off"
              spellCheck="false"
              maxLength={20}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? errorId : undefined}
              className={`field-input font-mono uppercase tracking-wider sm:flex-1 ${
                error ? 'field-input-error' : ''
              }`}
            />
            <button type="submit" className="btn-primary shrink-0" disabled={itemCount === 0}>
              Apply Coupon
            </button>
          </div>
          {error ? (
            <p id={errorId} role="alert" className="field-error">
              <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          ) : null}
        </form>
      )}

      {activeCodes.length > 0 && !appliedCoupon ? (
        <div className="mt-4 border-t border-beige pt-3">
          <p className="text-xs font-medium text-dark/70">Available demo codes (click to fill):</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {activeCodes.map((activeCode) => (
              <button
                key={activeCode}
                type="button"
                onClick={() => {
                  setCode(activeCode);
                  setError('');
                }}
                className="rounded-full border border-dashed border-caramel bg-cream/60 px-3 py-1 font-mono text-xs font-semibold tracking-wider text-chocolate transition hover:bg-caramel/30"
              >
                {activeCode}
              </button>
            ))}
          </div>
          {couponCode && !appliedCoupon ? (
            <p className="mt-2 text-xs text-dark/70">
              Stored coupon <span className="font-mono">{couponCode}</span> is no longer valid. Apply a
              valid code or remove it at checkout.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
