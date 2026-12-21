import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import CheckoutForm from '../components/cart/CheckoutForm.jsx';
import OrderSummary from '../components/cart/OrderSummary.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateCheckoutForm } from '../utils/validation.js';
import { getTodayLocalDate } from '../utils/helpers.js';
import {
  DEFAULT_PAYMENT_METHOD,
  DEMO_DISCLOSURES,
  ROUTES,
} from '../utils/constants.js';

function buildInitialValues(user) {
  return {
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    postalCode: user?.postalCode || '',
    deliveryDate: getTodayLocalDate(),
    deliveryTime: '',
    notes: '',
    paymentMethod: DEFAULT_PAYMENT_METHOD,
  };
}

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { currentUser } = useAuth();
  const { placeOrder } = useData();
  const {
    lines,
    checkoutAllowed,
    invalidReasons,
    couponCode,
    couponStatus,
    clearCart,
  } = useCart();

  const today = useMemo(() => getTodayLocalDate(), []);
  const [values, setValues] = useState(() => buildInitialValues(currentUser));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const prefilledFor = useRef(currentUser?.id || null);

  // If the customer signs in while on this page, fill still-empty profile fields once.
  useEffect(() => {
    const id = currentUser?.id || null;
    if (id === prefilledFor.current) return;
    prefilledFor.current = id;
    if (!currentUser) return;
    setValues((prev) => ({
      ...prev,
      fullName: prev.fullName || currentUser.fullName || '',
      email: prev.email || currentUser.email || '',
      phone: prev.phone || currentUser.phone || '',
      address: prev.address || currentUser.address || '',
      city: prev.city || currentUser.city || '',
      postalCode: prev.postalCode || currentUser.postalCode || '',
    }));
  }, [currentUser]);

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const form = formRef.current;
      if (!form) return;
      const first = form.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const validLines = lines.filter((l) => l.valid);
  const hasItems = lines.length > 0 && validLines.length > 0;

  const handlePlaceOrder = () => {
    if (submitting) return;
    setFormError('');

    const validation = validateCheckoutForm(values, today);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields before placing your order.');
      focusFirstInvalid();
      return;
    }
    setErrors({});

    if (!checkoutAllowed || validLines.length !== lines.length) {
      const reason = invalidReasons[0] || 'Your cart is not ready for checkout. Please review your cart.';
      setFormError(reason);
      toast.error(reason);
      return;
    }

    setSubmitting(true);
    try {
      const result = placeOrder({
        customerId: currentUser?.id || null,
        customer: {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          address: values.address,
          city: values.city,
          postalCode: values.postalCode,
        },
        delivery: {
          date: values.deliveryDate,
          time: values.deliveryTime,
          notes: values.notes,
        },
        paymentMethod: values.paymentMethod,
        cart: {
          items: lines.map((line) => ({
            key: line.key,
            productId: line.productId,
            quantity: line.quantity,
            customization: line.customization,
          })),
          couponCode: couponStatus === 'valid' ? couponCode : null,
        },
      });

      if (!result.ok) {
        if (result.errors) setErrors(result.errors);
        setFormError(result.error || 'Your order could not be placed. Please review the highlighted fields.');
        toast.error(result.error || 'Your order could not be placed.');
        focusFirstInvalid();
        return;
      }

      const cleared = clearCart();
      if (!cleared.ok) {
        toast.warning(
          'Your order was saved, but the cart could not be cleared automatically. You can clear it from the cart page.',
        );
      }
      toast.success(`Order ${result.order.id} placed successfully!`);
      navigate(`${ROUTES.ORDER_SUCCESS.replace(':orderId', result.order.id)}`, {
        replace: true,
        state: { justPlaced: true },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Almost there! Add your delivery details and place your demo order — it only takes a minute."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Cart', to: ROUTES.CART },
          { label: 'Checkout' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div
            role="note"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm leading-relaxed text-amber-950"
          >
            <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Demo checkout</p>
              <p className="mt-0.5 text-xs sm:text-sm">{DEMO_DISCLOSURES.checkout}</p>
            </div>
          </div>

          {!hasItems ? (
            <>
              <EmptyState
                icon="bag"
                title="Your cart is empty"
                message="Add at least one item to your cart before proceeding to checkout."
                action={{ label: 'Browse the Shop', to: ROUTES.SHOP, icon: 'store' }}
              />
              {invalidReasons.length > 0 && lines.length > 0 ? (
                <div role="alert" className="mx-auto mt-6 max-w-xl rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <p className="font-semibold">Your cart items need attention</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                    {invalidReasons.map((reason, i) => (
                      <li key={i}>{reason}</li>
                    ))}
                  </ul>
                  <Link to={ROUTES.CART} className="btn-secondary btn-sm mt-3">
                    Review cart
                  </Link>
                </div>
              ) : null}
            </>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
              <div className="min-w-0">
                {/* Account / guest status */}
                <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-beige bg-white px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
                  {currentUser ? (
                    <p className="flex items-start gap-2 text-dark/75">
                      <Icon name="user" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                      <span>
                        Signed in as <span className="font-semibold text-dark">{currentUser.fullName}</span>. Your
                        order will be saved to your account and appear in My Orders.
                      </span>
                    </p>
                  ) : (
                    <>
                      <p className="flex items-start gap-2 text-dark/75">
                        <Icon name="user" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                        <span>
                          You&apos;re checking out as a <span className="font-semibold text-dark">guest</span>.
                          Guest orders are saved locally but are not linked to any customer account.
                        </span>
                      </p>
                      <Link
                        to={ROUTES.LOGIN}
                        state={{ from: { pathname: ROUTES.CHECKOUT } }}
                        className="btn-secondary btn-sm shrink-0"
                      >
                        Log in to link your order
                      </Link>
                    </>
                  )}
                </div>

                {invalidReasons.length > 0 ? (
                  <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800">
                    <p className="font-semibold">Some items in your cart need attention:</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                      {invalidReasons.map((reason, i) => (
                        <li key={i}>{reason}</li>
                      ))}
                    </ul>
                    <Link to={ROUTES.CART} className="btn-secondary btn-sm mt-3">
                      Update cart
                    </Link>
                  </div>
                ) : null}

                {formError ? (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
                  >
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <CheckoutForm
                  values={values}
                  errors={errors}
                  onChange={handleChange}
                  today={today}
                  formRef={formRef}
                  disabled={submitting}
                />

                <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-dark/70">
                  <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                  <span>
                    This is a frontend-only demonstration. Your details stay in this browser, nothing is sent
                    over the internet, and no real payment is collected.
                  </span>
                </p>
              </div>

              <div className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
                <OrderSummary />

                <div className="card p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={submitting || !checkoutAllowed}
                    className="btn-primary btn-lg w-full"
                  >
                    {submitting ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                    ) : (
                      <Icon name="check" className="h-4 w-4" />
                    )}
                    {submitting ? 'Placing Order…' : 'Place Order (Cash on Delivery)'}
                  </button>
                  {!checkoutAllowed ? (
                    <p className="mt-2 text-center text-xs text-red-700">
                      Fix the flagged cart items on the cart page to enable ordering.
                    </p>
                  ) : (
                    <p className="mt-2 text-center text-xs text-dark/70">
                      By placing this demo order you agree it is stored locally only.
                    </p>
                  )}
                  <Link
                    to={ROUTES.CART}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-chocolate underline-offset-4 hover:underline"
                  >
                    <Icon name="chevronLeft" className="h-3.5 w-3.5" /> Back to cart
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
