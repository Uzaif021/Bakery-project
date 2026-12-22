import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import OrderStatusBadge from '../components/admin/OrderStatusBadge.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getOrderById } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate, formatDisplayDateTime } from '../utils/helpers.js';
import { DEMO_DISCLOSURES, ROUTES } from '../utils/constants.js';

function DetailRow({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="w-36 shrink-0 text-xs font-semibold uppercase tracking-wider text-dark/70">{label}</dt>
      <dd className="text-sm text-dark/80">{children}</dd>
    </div>
  );
}

export default function OrderSuccess() {
  useDocumentTitle('Order Confirmation');
  const { orderId } = useParams();
  const { orders } = useData();
  const { currentUser } = useAuth();
  const order = getOrderById(orders, orderId);

  if (!order) {
    return (
      <section className="bg-cream py-12 sm:py-16">
        <div className="container-page">
          <EmptyState
            icon="bag"
            title="We couldn't find that order"
            message="The order ID may be incorrect, or the order was saved in a different browser. If you placed an order while signed in, check My Orders."
            action={{ label: 'Back to Shop', to: ROUTES.SHOP, icon: 'store' }}
          >
            <Link to={ROUTES.ORDERS} className="btn-secondary">
              <Icon name="bag" className="h-4 w-4" /> My Orders
            </Link>
          </EmptyState>
        </div>
      </section>
    );
  }

  const isOwnOrder = Boolean(currentUser && order.customerId && order.customerId === currentUser.id);

  return (
    <section className="bg-cream py-8 sm:py-10 lg:py-12">
      <div className="container-page max-w-5xl">
        {/* Success banner */}
        <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-soft">
          <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 px-5 py-6 text-white sm:px-8 sm:py-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Icon name="check" className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-100">
                    Order confirmed
                  </p>
                  <h1 className="mt-1 font-heading text-2xl font-bold leading-tight sm:text-3xl">
                    Thank you, {order.customer.fullName.split(' ')[0]}!
                  </h1>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-50">
                    Your demo order has been saved successfully. Keep your order ID handy — it&apos;s your
                    reference for this order.
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3 text-left sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">Order ID</p>
                <p className="mt-0.5 font-mono text-lg font-bold tracking-wide">{order.id}</p>
                <div className="mt-2">
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
            </div>
          </div>

          <div
            role="note"
            className="flex items-start gap-2.5 border-b border-amber-200 bg-amber-50 px-5 py-3.5 text-xs leading-relaxed text-amber-950 sm:px-8 sm:text-sm"
          >
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{DEMO_DISCLOSURES.orderConfirmation}</span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* Left column: items + details */}
          <div className="min-w-0 space-y-6">
            <div className="card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold text-dark">
                Order Items{' '}
                <span className="text-sm font-normal text-dark/70">
                  ({order.items.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                  {order.items.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'item' : 'items'})
                </span>
              </h2>

              <ul className="mt-4 divide-y divide-beige">
                {order.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                    <ProductImage
                      src={item.image}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-xl border border-beige sm:h-20 sm:w-20"
                      sizes="(min-width: 640px) 80px, 64px"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-dark">{item.name}</p>
                      {item.categoryName ? (
                        <p className="mt-0.5 text-xs text-dark/70">{item.categoryName}</p>
                      ) : null}
                      {item.customization ? (
                        <p className="mt-1 rounded-lg bg-cream/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-dark/70">
                          {item.customization.size} · {item.customization.flavor} ·{' '}
                          {item.customization.cream}
                          {item.customization.message ? (
                            <>
                              <br />
                              Message: &ldquo;{item.customization.message}&rdquo;
                            </>
                          ) : null}
                          {item.customization.specialInstructions ? (
                            <>
                              <br />
                              Instructions: {item.customization.specialInstructions}
                            </>
                          ) : null}
                        </p>
                      ) : null}
                      <p className="mt-1 text-xs text-dark/70">
                        {formatPKR(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-dark">{formatPKR(item.lineTotal)}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5 sm:p-6">
              <h2 className="font-heading text-xl font-semibold text-dark">Order Details</h2>
              <dl className="mt-4 space-y-3.5">
                <DetailRow label="Placed on">{formatDisplayDateTime(order.createdAt)}</DetailRow>
                <DetailRow label="Customer">
                  {order.customer.fullName}
                  <br />
                  <span className="text-xs text-dark/70">{order.customer.email}</span>
                  <br />
                  <span className="text-xs text-dark/70">{order.customer.phone}</span>
                </DetailRow>
                <DetailRow label="Delivery address">
                  {order.customer.address}, {order.customer.city} {order.customer.postalCode}
                </DetailRow>
                <DetailRow label="Delivery slot">
                  <span className="font-medium text-dark">{formatDisplayDate(order.delivery.date)}</span>
                  <br />
                  {order.delivery.time}
                </DetailRow>
                {order.delivery.notes ? <DetailRow label="Notes">{order.delivery.notes}</DetailRow> : null}
                <DetailRow label="Payment method">
                  {order.paymentMethod}
                  {order.couponCode ? (
                    <span className="ml-2 text-xs text-dark/70">Coupon: {order.couponCode}</span>
                  ) : null}
                </DetailRow>
                <DetailRow label="Status">
                  <OrderStatusBadge status={order.status} />
                </DetailRow>
              </dl>
            </div>
          </div>

          {/* Right column: totals & next steps */}
          <div className="min-w-0 space-y-4">
            <div className="card p-5 sm:p-6">
              <h2 className="font-heading text-lg font-semibold text-dark">Payment Summary</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-dark/70">Subtotal</dt>
                  <dd className="font-medium text-dark">{formatPKR(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dark/70">
                    Discount
                    {order.couponCode ? (
                      <span className="ml-1 text-xs text-dark/70">({order.couponCode})</span>
                    ) : null}
                  </dt>
                  <dd className={`font-medium ${order.discount > 0 ? 'text-emerald-700' : 'text-dark'}`}>
                    {order.discount > 0 ? `− ${formatPKR(order.discount)}` : formatPKR(0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dark/70">Delivery</dt>
                  <dd className="font-medium text-dark">
                    {order.deliveryCharge === 0 ? (
                      <span className="font-semibold text-emerald-700">Free</span>
                    ) : (
                      formatPKR(order.deliveryCharge)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-beige pt-3">
                  <dt className="font-heading text-base font-semibold text-dark">Total</dt>
                  <dd className="font-heading text-xl font-bold text-chocolate">
                    {formatPKR(order.grandTotal)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2.5">
                <Link to={ROUTES.SHOP} className="btn-primary w-full">
                  <Icon name="store" className="h-4 w-4" /> Continue Shopping
                </Link>
                {isOwnOrder ? (
                  <Link to={ROUTES.ORDERS} className="btn-secondary w-full">
                    <Icon name="bag" className="h-4 w-4" /> View My Orders
                  </Link>
                ) : (
                  <Link
                    to={currentUser ? ROUTES.ORDERS : ROUTES.LOGIN}
                    state={currentUser ? undefined : { from: { pathname: ROUTES.ORDERS } }}
                    className="btn-secondary w-full"
                  >
                    <Icon name="bag" className="h-4 w-4" />
                    {currentUser ? 'View My Orders' : 'Log in to track orders'}
                  </Link>
                )}
                <Link to={ROUTES.HOME} className="btn-ghost w-full">
                  <Icon name="home" className="h-4 w-4" /> Back to Home
                </Link>
              </div>
            </div>

            {!currentUser ? (
              <p className="flex items-start gap-2 rounded-2xl border border-beige bg-white/70 px-4 py-3 text-xs leading-relaxed text-dark/70">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                <span>
                  This was a guest order, so it isn&apos;t linked to any account. The admin can still see and
                  manage it in the demo dashboard.
                </span>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
