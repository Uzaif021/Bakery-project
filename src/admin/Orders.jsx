import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DataTable from '../components/admin/DataTable.jsx';
import OrderStatusBadge from '../components/admin/OrderStatusBadge.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getAllowedNextStatuses, isTerminalStatus } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate, formatDisplayDateTime } from '../utils/helpers.js';
import { ORDER_STATUSES, ROUTES } from '../utils/constants.js';

function countItems(order) {
  return (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export default function Orders() {
  useDocumentTitle('Orders · Admin');
  const { orders, updateOrderStatus, cancelOrder } = useData();
  const { customers } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [nextStatus, setNextStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const selectedId = searchParams.get('order');
  const selectedOrder = selectedId ? orders.find((o) => o.id === selectedId) || null : null;

  useEffect(() => {
    if (selectedOrder) {
      const allowed = getAllowedNextStatuses(selectedOrder.status);
      setNextStatus(allowed[0] || '');
    }
  }, [selectedOrder?.id, selectedOrder?.status]);

  const openOrder = (order) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('order', order.id);
      return next;
    });
  };

  const closeOrder = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('order');
      return next;
    });
  };

  const sorted = useMemo(
    () =>
      [...orders].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [orders],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return sorted.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!term) return true;
      return (
        String(order.id).toLowerCase().includes(term) ||
        String(order.customer?.fullName || '').toLowerCase().includes(term) ||
        String(order.customer?.email || '').toLowerCase().includes(term) ||
        String(order.customer?.phone || '').toLowerCase().includes(term)
      );
    });
  }, [sorted, search, statusFilter]);

  const counts = useMemo(() => {
    const map = { all: orders.length };
    ORDER_STATUSES.forEach((status) => {
      map[status] = orders.filter((o) => o.status === status).length;
    });
    return map;
  }, [orders]);

  const hasFilters = search.trim() !== '' || statusFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const linkedCustomer = (order) => {
    if (!order.customerId) return null;
    return customers.find((c) => c.id === order.customerId) || null;
  };

  const handleUpdateStatus = () => {
    if (!selectedOrder) return;
    if (!nextStatus) {
      toast.error('Select a new status first.');
      return;
    }
    setUpdating(true);
    const result = updateOrderStatus(selectedOrder.id, nextStatus);
    setUpdating(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not update order status.');
      return;
    }
    toast.success(`Order ${selectedOrder.id} is now ${result.order.status}.`);
  };

  const requestCancel = () => {
    if (!selectedOrder) return;
    setCancelTarget(selectedOrder);
    closeOrder();
  };

  const handleCancelOrder = () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const result = cancelOrder(cancelTarget.id);
    setCancelling(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not cancel this order.');
      setCancelTarget(null);
      return;
    }
    toast.success(`Order ${cancelTarget.id} was cancelled.`);
    setCancelTarget(null);
  };

  const columns = [
    {
      key: 'id',
      header: 'Order ID',
      render: (order) => (
        <button
          type="button"
          onClick={() => openOrder(order)}
          className="whitespace-nowrap font-mono text-xs font-bold text-chocolate underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
          aria-label={`View order ${order.id}`}
        >
          {order.id}
        </button>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (order) => {
        const linked = linkedCustomer(order);
        return (
          <div className="min-w-[11rem]">
            <p className="truncate font-medium text-dark">{order.customer.fullName}</p>
            <p className="truncate text-xs text-dark/55">{order.customer.email}</p>
            <p className="mt-0.5 text-[11px] text-dark/50">
              {linked ? 'Linked customer account' : 'Guest checkout — no account'}
            </p>
          </div>
        );
      },
    },
    {
      key: 'placed',
      header: 'Placed',
      render: (order) => (
        <span className="whitespace-nowrap text-dark/70">{formatDisplayDate(order.createdAt)}</span>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (order) => (
        <span className="whitespace-nowrap text-dark/70">
          {countItems(order)} {countItems(order) === 1 ? 'item' : 'items'}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      render: (order) => (
        <span className="whitespace-nowrap font-semibold text-chocolate">
          {formatPKR(order.grandTotal)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (order) => (
        <button
          type="button"
          onClick={() => openOrder(order)}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-caramel/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
          aria-label={`View details for order ${order.id}`}
        >
          <Icon name="eye" className="h-4 w-4" /> View Details
        </button>
      ),
    },
  ];

  const allowedNext = selectedOrder ? getAllowedNextStatuses(selectedOrder.status) : [];
  const terminal = selectedOrder ? isTerminalStatus(selectedOrder.status) : false;

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Order management</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Orders</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            Demo orders stored in this browser, including clearly labeled sample orders. Update statuses
            and cancel eligible orders; changes persist locally and show in the linked customer&apos;s
            order history.
          </p>
        </div>
        <span className="pill shrink-0 bg-amber-100 text-amber-900">Demo orders &amp; sample data</span>
      </div>

      {/* Status quick filters */}
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          aria-pressed={statusFilter === 'all'}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
            statusFilter === 'all'
              ? 'bg-chocolate text-white'
              : 'border border-beige bg-white text-dark/70 hover:border-caramel hover:text-chocolate'
          }`}
        >
          All orders <span className="opacity-75">({counts.all})</span>
        </button>
        {ORDER_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            aria-pressed={statusFilter === status}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
              statusFilter === status
                ? 'bg-chocolate text-white'
                : 'border border-beige bg-white text-dark/70 hover:border-caramel hover:text-chocolate'
            }`}
          >
            {status} <span className="opacity-75">({counts[status]})</span>
          </button>
        ))}
      </div>

      <div className="card mt-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end">
          <div>
            <label htmlFor="admin-order-search" className="field-label">
              Search orders
            </label>
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
              />
              <input
                id="admin-order-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Order ID, customer name, email or phone…"
                className="field-input !pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-order-status" className="field-label">
              Status
            </label>
            <select
              id="admin-order-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="field-input"
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="btn-secondary justify-center"
          >
            <Icon name="filter" className="h-4 w-4" /> Clear
          </button>
        </div>
        <p className="mt-3 text-xs text-dark/55" aria-live="polite">
          Showing {filtered.length} of {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          {hasFilters ? ' matching your filters' : ''}.
        </p>
      </div>

      <div className="mt-5">
        <DataTable
          columns={columns}
          rows={filtered}
          caption="All demo orders"
          rowKey={(row) => row.id}
          emptyState={
            orders.length === 0 ? (
              <EmptyState
                icon="bag"
                title="No orders yet"
                message="Orders placed through the storefront checkout will appear here with customer and status details."
                action={{ label: 'Open Shop', to: ROUTES.SHOP, icon: 'store' }}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No orders match your filters"
                message="Try a different status, search term or clear the filters to see all demo orders."
              >
                <button type="button" onClick={clearFilters} className="btn-secondary">
                  <Icon name="filter" className="h-4 w-4" /> Clear filters
                </button>
              </EmptyState>
            )
          }
        />
      </div>

      {/* Order details modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={closeOrder}
        title={selectedOrder ? `Order ${selectedOrder.id}` : 'Order'}
        description={
          selectedOrder
            ? `Placed ${formatDisplayDateTime(selectedOrder.createdAt)} · Last updated ${formatDisplayDateTime(selectedOrder.updatedAt)}`
            : ''
        }
        size="xl"
        footer={
          selectedOrder ? (
            <>
              {!terminal ? (
                <button
                  type="button"
                  onClick={requestCancel}
                  disabled={updating}
                  className="btn-danger mr-auto"
                >
                  <Icon name="close" className="h-4 w-4" /> Cancel Order
                </button>
              ) : null}
              <Button variant="secondary" onClick={closeOrder}>
                Close
              </Button>
            </>
          ) : null
        }
      >
        {selectedOrder ? (
          <div className="space-y-5">
            {/* Status update */}
            <section
              className={`rounded-2xl border p-4 ${
                terminal ? 'border-beige bg-cream/50' : 'border-caramel/60 bg-cream/40'
              }`}
              aria-labelledby="order-status-heading"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 id="order-status-heading" className="font-heading text-lg font-semibold text-dark">
                    Order Status
                  </h3>
                  <p className="mt-0.5 text-xs text-dark/60">
                    Current status: <OrderStatusBadge status={selectedOrder.status} className="ml-1 align-middle" />
                  </p>
                </div>
                {terminal ? (
                  <span className="pill bg-beige text-dark/75">Terminal state — cannot be changed</span>
                ) : null}
              </div>

              {terminal ? (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-white/70 px-3.5 py-2.5 text-xs leading-relaxed text-dark/70">
                  <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                  <span>
                    {selectedOrder.status === 'Delivered'
                      ? 'This order has been delivered. Delivered orders are final and cannot be changed.'
                      : 'This order has been cancelled. Cancelled orders are final and cannot be changed.'}
                  </span>
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1">
                    <label htmlFor="order-next-status" className="field-label">
                      Change status to
                    </label>
                    <select
                      id="order-next-status"
                      value={nextStatus}
                      onChange={(event) => setNextStatus(event.target.value)}
                      className="field-input"
                    >
                      {allowedNext.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button
                    type="button"
                    onClick={handleUpdateStatus}
                    loading={updating}
                    disabled={!nextStatus || nextStatus === selectedOrder.status}
                    icon="check"
                  >
                    Update Status
                  </Button>
                </div>
              )}
            </section>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
              {/* Items */}
              <section className="min-w-0" aria-labelledby="order-items-heading">
                <h3 id="order-items-heading" className="font-heading text-lg font-semibold text-dark">
                  Items ({countItems(selectedOrder)})
                </h3>
                <ul className="mt-2.5 divide-y divide-beige rounded-2xl border border-beige bg-white">
                  {selectedOrder.items.map((item, index) => (
                    <li key={`${item.productId}-${index}`} className="flex gap-3 p-3.5">
                      <ProductImage
                        src={item.image}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-lg border border-beige"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-dark">{item.name}</p>
                        <p className="mt-0.5 text-xs text-dark/60">
                          {formatPKR(item.unitPrice)} × {item.quantity}
                          {item.categoryName ? ` · ${item.categoryName}` : ''}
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

                {/* Totals */}
                <dl className="mt-4 rounded-2xl border border-beige bg-white p-4 text-sm">
                  <div className="flex justify-between gap-3 text-xs">
                    <dt className="text-dark/60">Subtotal</dt>
                    <dd className="text-dark">{formatPKR(selectedOrder.subtotal)}</dd>
                  </div>
                  <div className="mt-1.5 flex justify-between gap-3 text-xs">
                    <dt className="text-dark/60">
                      Discount{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ''}
                    </dt>
                    <dd className={selectedOrder.discount > 0 ? 'text-emerald-700' : 'text-dark'}>
                      {selectedOrder.discount > 0
                        ? `− ${formatPKR(selectedOrder.discount)}`
                        : formatPKR(0)}
                    </dd>
                  </div>
                  <div className="mt-1.5 flex justify-between gap-3 text-xs">
                    <dt className="text-dark/60">Delivery charge</dt>
                    <dd className="text-dark">
                      {selectedOrder.deliveryCharge === 0
                        ? 'Free'
                        : formatPKR(selectedOrder.deliveryCharge)}
                    </dd>
                  </div>
                  <div className="mt-2.5 flex justify-between gap-3 border-t border-beige pt-2.5">
                    <dt className="font-semibold text-dark">Grand Total</dt>
                    <dd className="font-heading text-lg font-bold text-chocolate">
                      {formatPKR(selectedOrder.grandTotal)}
                    </dd>
                  </div>
                  <p className="mt-2 text-[11px] text-dark/55">
                    Payment method: {selectedOrder.paymentMethod}
                  </p>
                </dl>
              </section>

              {/* Customer + delivery */}
              <aside className="min-w-0 space-y-4">
                <section className="rounded-2xl border border-beige bg-white p-4" aria-labelledby="order-customer-heading">
                  <h3 id="order-customer-heading" className="font-heading text-base font-semibold text-dark">
                    Customer
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-dark">
                    {selectedOrder.customer.fullName}
                  </p>
                  <p className="break-all text-xs text-dark/65">{selectedOrder.customer.email}</p>
                  <p className="mt-0.5 text-xs text-dark/65">{selectedOrder.customer.phone}</p>

                  <div className="mt-3 rounded-xl bg-cream/60 px-3 py-2.5">
                    {linkedCustomer(selectedOrder) ? (
                      <>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <Icon name="user" className="h-3.5 w-3.5" /> Linked customer account
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-dark/65">
                          {linkedCustomer(selectedOrder).fullName} ·{' '}
                          {linkedCustomer(selectedOrder).email}
                        </p>
                        <Link
                          to={`${ROUTES.ADMIN_CUSTOMERS}?customer=${encodeURIComponent(
                            linkedCustomer(selectedOrder).id,
                          )}`}
                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
                        >
                          View customer profile <Icon name="arrowRight" className="h-3.5 w-3.5" />
                        </Link>
                      </>
                    ) : (
                      <>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-dark/75">
                          <Icon name="info" className="h-3.5 w-3.5" /> Guest checkout
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-dark/60">
                          This order was placed without signing in, so it is not linked to any customer
                          account or shown in customer order history.
                        </p>
                      </>
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-beige bg-white p-4" aria-labelledby="order-delivery-heading">
                  <h3 id="order-delivery-heading" className="font-heading text-base font-semibold text-dark">
                    Delivery Details
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-dark/70">
                    {selectedOrder.customer.address}
                    <br />
                    {selectedOrder.customer.city} {selectedOrder.customer.postalCode}
                  </p>
                  <p className="mt-2.5 rounded-lg bg-cream/70 px-2.5 py-1.5 text-xs text-dark/75">
                    <span className="font-semibold">Scheduled:</span>{' '}
                    {formatDisplayDate(selectedOrder.delivery.date)} · {selectedOrder.delivery.time}
                  </p>
                  {selectedOrder.delivery.notes ? (
                    <p className="mt-2 text-xs text-dark/65">
                      <span className="font-semibold">Notes:</span> {selectedOrder.delivery.notes}
                    </p>
                  ) : null}
                </section>
              </aside>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        message={
          cancelTarget
            ? `Order ${cancelTarget.id} for ${cancelTarget.customer.fullName} (${formatPKR(
                cancelTarget.grandTotal,
              )}) will be marked Cancelled. Cancelled is a terminal state and cannot be changed back.`
            : ''
        }
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep order"
        tone="danger"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => {
          if (!cancelling) setCancelTarget(null);
        }}
      />
    </>
  );
}
