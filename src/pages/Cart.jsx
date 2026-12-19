import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import CartItem from '../components/cart/CartItem.jsx';
import CartSummary from '../components/cart/CartSummary.jsx';
import CouponForm from '../components/cart/CouponForm.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { ROUTES } from '../utils/constants.js';

export default function Cart() {
  useDocumentTitle('Shopping Cart');
  const { lines, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const toast = useToast();
  const [confirmClear, setConfirmClear] = useState(false);

  const invalidLines = lines.filter((l) => !l.valid);

  const handleUpdateQuantity = (key, nextQty) => {
    const result = updateQuantity(key, nextQty);
    if (!result.ok) {
      toast.error(result.error || 'Could not update quantity.');
      return;
    }
    if (result.message) toast.info(result.message);
  };

  const handleRemove = (key) => {
    const line = lines.find((l) => l.key === key);
    const result = removeItem(key);
    if (!result.ok) {
      toast.error(result.error || 'Could not remove this item.');
      return;
    }
    toast.success(`${line?.product?.name || 'Item'} removed from your cart.`);
  };

  const handleClear = () => {
    const result = clearCart();
    if (!result.ok) {
      toast.error(result.error || 'Could not clear the cart.');
      setConfirmClear(false);
      return;
    }
    setConfirmClear(false);
    toast.info('Your cart has been cleared.');
  };

  const handleRemoveUnavailable = () => {
    let removed = 0;
    invalidLines.forEach((line) => {
      const result = removeItem(line.key);
      if (result.ok) removed += 1;
    });
    if (removed > 0) toast.info(`Removed ${removed} unavailable ${removed === 1 ? 'item' : 'items'} from your cart.`);
  };

  return (
    <>
      <PageHeader
        title="Shopping Cart"
        subtitle="Review your sweet selections, adjust quantities and apply a coupon before heading to checkout."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Shop', to: ROUTES.SHOP },
          { label: 'Cart' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          {lines.length === 0 ? (
            <EmptyState
              icon="bag"
              title="Your cart is feeling a little empty"
              message="Add a cake, a box of cookies or a fresh loaf to get started — we'll keep it saved here for you."
              action={{ label: 'Browse the Shop', to: ROUTES.SHOP, icon: 'store' }}
            >
              <Link to={ROUTES.CATEGORIES} className="btn-secondary">
                <Icon name="grid" className="h-4 w-4" /> Explore Categories
              </Link>
            </EmptyState>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-xl font-semibold text-dark">
                    Your Items{' '}
                    <span className="text-sm font-normal text-dark/55">
                      ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Icon name="trash" className="h-4 w-4" /> Clear Cart
                  </button>
                </div>

                {invalidLines.length > 0 ? (
                  <div
                    role="alert"
                    className="mt-4 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-red-800">
                      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          {invalidLines.length} {invalidLines.length === 1 ? 'item needs' : 'items need'} attention
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed">
                          Unavailable or out-of-stock items are excluded from the total and block checkout
                          until removed.
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={handleRemoveUnavailable} className="btn-danger btn-sm shrink-0">
                      Remove unavailable items
                    </button>
                  </div>
                ) : null}

                <div className="mt-4 space-y-4">
                  {lines.map((line) => (
                    <CartItem
                      key={line.key}
                      line={line}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={ROUTES.SHOP}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
                  >
                    <Icon name="chevronLeft" className="h-4 w-4" /> Continue Shopping
                  </Link>
                  <p className="text-xs text-dark/55">
                    Prices in PKR. Delivery is free on merchandise subtotal of Rs. 3,000 or more.
                  </p>
                </div>

                <div className="mt-6">
                  <CouponForm />
                </div>
              </div>

              <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
                <CartSummary />

                <div className="mt-4 rounded-2xl border border-beige bg-white/70 p-4 text-xs leading-relaxed text-dark/65">
                  <p className="flex items-start gap-2">
                    <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                    <span>
                      Your cart is saved in this browser. Totals are recalculated automatically if prices,
                      stock or coupons change.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        open={confirmClear}
        title="Clear your cart?"
        message="This will remove every item and any applied coupon from your cart. You can always add them again from the shop."
        confirmLabel="Yes, clear cart"
        cancelLabel="Keep items"
        tone="danger"
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}
