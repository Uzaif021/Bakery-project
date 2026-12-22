import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import OrderStatusBadge from '../components/admin/OrderStatusBadge.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getCustomerOrders } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate, formatDisplayDateTime } from '../utils/helpers.js';
import { DEMO_DISCLOSURES, ROUTES } from '../utils/constants.js';

function itemCount(order) {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

export default function Orders() {
  useDocumentTitle('My Orders');
  const { currentUser } = useAuth();
  const { orders } = useData();
  const [expanded, setExpanded] = useState(() => new Set());

  const myOrders = useMemo(
    () =>
      getCustomerOrders(currentUser.id, orders)
        .slice()
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [currentUser.id, orders],
  );

  const toggle = (orderId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  return (
    <>
      <PageHeader
        title="My Orders"
        subtitle="Track the demo orders placed while signed in to your account. Select an order to see its items and delivery details."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'My Account', to: ROUTES.ACCOUNT },
          { label: 'My Orders' },
        ]}
      >
        <Link to={ROUTES.ACCOUNT} className="btn-secondary">
          <Icon name="user" className="h-4 w-4" /> Back to Account
        </Link>
      </PageHeader>

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div className="demo-note mb-6" role="note">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
            <span>{DEMO_DISCLOSURES.auth}</span>
          </div>

          {myOrders.length === 0 ? (
            <EmptyState
              icon="package"
              title="No orders yet"
              message="When you place a demo order while signed in, it will appear here with its items, status and delivery details."
              action={{ label: 'Start Shopping', to: ROUTES.SHOP, icon: 'store' }}
            >
              <Link to={ROUTES.ACCOUNT} className="btn-secondary">
                <Icon name="user" className="h-4 w-4" /> My Account
              </Link>
            </EmptyState>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-semibold text-dark">
                  Order History{' '}
                  <span className="text-sm font-normal text-dark/70">
                    ({myOrders.length} {myOrders.length === 1 ? 'order' : 'orders'})
                  </span>
                </h2>
                <Link
                  to={ROUTES.SHOP}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
                >
                  Continue shopping <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              </div>

              <ul className="mt-5 space-y-4">
                {myOrders.map((order) => {
                  const isOpen = expanded.has(order.id);
                  const detailId = `order-details-${order.id}`;
                  return (
                    <li key={order.id} className="card overflow-hidden">
                      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                        <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">
                              Order ID
                            </dt>
                            <dd className="mt-0.5 font-mono text-sm font-bold tracking-wide text-dark">
                              {order.id}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">
                              Placed on
                            </dt>
                            <dd className="mt-0.5 text-dark/80">{formatDisplayDate(order.createdAt)}</dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">
                              Total
                            </dt>
                            <dd className="mt-0.5 font-semibold text-chocolate">
                              {formatPKR(order.grandTotal)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">
                              Status
                            </dt>
                            <dd className="mt-0.5">
                              <OrderStatusBadge status={order.status} />
                            </dd>
                          </div>
                        </dl>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs text-dark/70">
                            {itemCount(order)} {itemCount(order) === 1 ? 'item' : 'items'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggle(order.id)}
                            aria-expanded={isOpen}
                            aria-controls={detailId}
                            className="btn-secondary btn-sm"
                          >
                            <Icon
                              name={isOpen ? 'chevronDown' : 'chevronRight'}
                              className="h-4 w-4"
                            />
                            {isOpen ? 'Hide Details' : 'View Details'}
                          </button>
                        </div>
                      </div>

                      {isOpen ? (
                        <div id={detailId} className="border-t border-beige bg-cream/40 p-4 sm:p-5">
                          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                            <div className="min-w-0">
                              <h3 className="font-heading text-base font-semibold text-dark">
                                Items in this order
                              </h3>
                              <ul className="mt-3 divide-y divide-beige rounded-xl border border-beige bg-white">
                                {order.items.map((item, index) => (
                                  <li key={`${item.productId}-${index}`} className="flex gap-3 p-3.5">
                                    <ProductImage
                                      src={item.image}
                                      alt=""
                                      className="h-14 w-14 shrink-0 rounded-lg border border-beige"
                                      sizes="56px"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-semibold text-dark">{item.name}</p>
                                      <p className="mt-0.5 text-xs text-dark/70">
                                        {formatPKR(item.unitPrice)} × {item.quantity}
                                      </p>
                                      {item.customization ? (
                                        <p className="mt-1 rounded-lg bg-cream/80 px-2.5 py-1.5 text-[11px] leading-relaxed text-dark/70">
                                          {item.customization.size} · {item.customization.flavor} ·{' '}
                                          {item.customization.cream}
                                          {item.customization.message
                                            ? ` · Message: “${item.customization.message}”`
                                            : ''}
                                          {item.customization.specialInstructions
                                            ? ` · Instructions: ${item.customization.specialInstructions}`
                                            : ''}
                                        </p>
                                      ) : null}
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold text-dark">
                                      {formatPKR(item.lineTotal)}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="min-w-0 space-y-4">
                              <div className="rounded-xl border border-beige bg-white p-4 text-sm">
                                <h3 className="font-heading text-base font-semibold text-dark">
                                  Delivery
                                </h3>
                                <p className="mt-2 text-xs leading-relaxed text-dark/70">
                                  {order.customer.fullName}
                                  <br />
                                  {order.customer.address}
                                  <br />
                                  {order.customer.city} {order.customer.postalCode}
                                  <br />
                                  {order.customer.phone}
                                </p>
                                <p className="mt-2.5 rounded-lg bg-cream/70 px-2.5 py-1.5 text-xs text-dark/75">
                                  <span className="font-semibold">Scheduled:</span>{' '}
                                  {formatDisplayDate(order.delivery.date)} · {order.delivery.time}
                                </p>
                                {order.delivery.notes ? (
                                  <p className="mt-2 text-xs text-dark/70">
                                    <span className="font-semibold">Notes:</span> {order.delivery.notes}
                                  </p>
                                ) : null}
                                <p className="mt-3 text-[11px] text-dark/70">
                                  Placed {formatDisplayDateTime(order.createdAt)}
                                </p>
                              </div>

                              <div className="rounded-xl border border-beige bg-white p-4 text-sm">
                                <h3 className="font-heading text-base font-semibold text-dark">
                                  Payment
                                </h3>
                                <dl className="mt-2 space-y-1.5 text-xs">
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-dark/70">Subtotal</dt>
                                    <dd className="text-dark">{formatPKR(order.subtotal)}</dd>
                                  </div>
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-dark/70">
                                      Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                                    </dt>
                                    <dd className={order.discount > 0 ? 'text-emerald-700' : 'text-dark'}>
                                      {order.discount > 0 ? `− ${formatPKR(order.discount)}` : formatPKR(0)}
                                    </dd>
                                  </div>
                                  <div className="flex justify-between gap-2">
                                    <dt className="text-dark/70">Delivery</dt>
                                    <dd className="text-dark">
                                      {order.deliveryCharge === 0 ? 'Free' : formatPKR(order.deliveryCharge)}
                                    </dd>
                                  </div>
                                  <div className="flex justify-between gap-2 border-t border-beige pt-2 text-sm">
                                    <dt className="font-semibold text-dark">Grand Total</dt>
                                    <dd className="font-heading font-bold text-chocolate">
                                      {formatPKR(order.grandTotal)}
                                    </dd>
                                  </div>
                                </dl>
                                <p className="mt-2.5 text-[11px] text-dark/70">
                                  Payment method: {order.paymentMethod}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
