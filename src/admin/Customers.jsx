import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DataTable from '../components/admin/DataTable.jsx';
import OrderStatusBadge from '../components/admin/OrderStatusBadge.jsx';
import Modal from '../components/common/Modal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getCustomerOrders, getCustomerStats } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate } from '../utils/helpers.js';
import { ROUTES } from '../utils/constants.js';

function initialsOf(name) {
  return (
    String(name || '')
      .split(' ')
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'SC'
  );
}

function itemCount(order) {
  return (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export default function Customers() {
  useDocumentTitle('Customers · Admin');
  const { customers } = useAuth();
  const { orders } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');

  const selectedId = searchParams.get('customer');
  const selectedCustomer = selectedId ? customers.find((c) => c.id === selectedId) || null : null;

  const openCustomer = (customer) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('customer', customer.id);
      return next;
    });
  };

  const closeCustomer = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('customer');
      return next;
    });
  };

  const rows = useMemo(
    () =>
      customers
        .map((customer) => {
          const stats = getCustomerStats(customer.id, orders);
          return { ...customer, ...stats };
        })
        .sort(
          (a, b) =>
            b.totalSpending - a.totalSpending || String(a.fullName).localeCompare(String(b.fullName)),
        ),
    [customers, orders],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (customer) =>
        String(customer.fullName).toLowerCase().includes(term) ||
        String(customer.email).toLowerCase().includes(term) ||
        String(customer.phone || '').toLowerCase().includes(term),
    );
  }, [rows, search]);

  const summary = useMemo(() => {
    const withOrders = rows.filter((c) => c.orderCount > 0).length;
    const linkedOrders = orders.filter((o) => o.customerId).length;
    const totalSpending = rows.reduce((sum, c) => sum + c.totalSpending, 0);
    return { total: rows.length, withOrders, linkedOrders, totalSpending };
  }, [rows, orders]);

  const customerOrders = selectedCustomer
    ? getCustomerOrders(selectedCustomer.id, orders)
        .slice()
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    : [];

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      render: (customer) => (
        <div className="flex min-w-[12rem] items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chocolate/10 font-heading text-sm font-bold text-chocolate"
          >
            {initialsOf(customer.fullName)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-dark">{customer.fullName}</p>
            <p className="truncate text-xs text-dark/70">{customer.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (customer) => (
        <span className="whitespace-nowrap text-dark/75">{customer.phone || '—'}</span>
      ),
    },
    {
      key: 'orderCount',
      header: 'Orders',
      render: (customer) => (
        <span className="whitespace-nowrap font-semibold text-dark">{customer.orderCount}</span>
      ),
    },
    {
      key: 'totalSpending',
      header: 'Total Spending',
      render: (customer) => (
        <span className="whitespace-nowrap font-semibold text-chocolate">
          {formatPKR(customer.totalSpending)}
        </span>
      ),
    },
    {
      key: 'registered',
      header: 'Registered',
      render: (customer) => (
        <span className="whitespace-nowrap text-dark/70">
          {formatDisplayDate(customer.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (customer) => (
        <button
          type="button"
          onClick={() => openCustomer(customer)}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-caramel/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
          aria-label={`View order history for ${customer.fullName}`}
        >
          <Icon name="package" className="h-4 w-4" /> Order History
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">People</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Customers</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/70">
            Registered demo customer accounts, including seeded sample customers. Order counts and total
            spending are computed from demo orders linked to each account — guest orders are not included.
          </p>
        </div>
        <span className="pill shrink-0 bg-amber-100 text-amber-900">Demo customers &amp; sample data</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Total customers</p>
          <p className="mt-1 font-heading text-2xl font-bold text-dark">{summary.total}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">With orders</p>
          <p className="mt-1 font-heading text-2xl font-bold text-dark">{summary.withOrders}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Linked orders</p>
          <p className="mt-1 font-heading text-2xl font-bold text-dark">{summary.linkedOrders}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Customer spending</p>
          <p className="mt-1 truncate font-heading text-xl font-bold text-chocolate sm:text-2xl">
            {formatPKR(summary.totalSpending)}
          </p>
        </div>
      </div>

      <div className="card mt-5 p-4 sm:p-5">
        <label htmlFor="admin-customer-search" className="field-label">
          Search customers
        </label>
        <div className="relative max-w-xl">
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
          />
          <input
            id="admin-customer-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, email or phone…"
            className="field-input !pl-10"
          />
        </div>
        <p className="mt-3 text-xs text-dark/70" aria-live="polite">
          Showing {filtered.length} of {rows.length} {rows.length === 1 ? 'customer' : 'customers'}
          {search.trim() ? ' matching your search' : ''}.
        </p>
      </div>

      <div className="mt-5">
        <DataTable
          columns={columns}
          rows={filtered}
          caption="Demo customer accounts"
          rowKey={(row) => row.id}
          emptyState={
            rows.length === 0 ? (
              <EmptyState
                icon="users"
                title="No customers yet"
                message="Customer accounts created through the storefront signup form will appear here."
                action={{ label: 'Open Shop', to: ROUTES.SHOP, icon: 'store' }}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No customers match your search"
                message="Try a different name, email or phone number."
              >
                <button type="button" onClick={() => setSearch('')} className="btn-secondary">
                  Clear search
                </button>
              </EmptyState>
            )
          }
        />
      </div>

      <Modal
        open={Boolean(selectedCustomer)}
        onClose={closeCustomer}
        title={selectedCustomer ? selectedCustomer.fullName : 'Customer'}
        description={selectedCustomer ? selectedCustomer.email : ''}
        size="lg"
        footer={
          selectedCustomer ? (
            <>
              <Link to={ROUTES.ADMIN_ORDERS} className="btn-secondary">
                <Icon name="bag" className="h-4 w-4" /> View All Orders
              </Link>
              <Button variant="secondary" onClick={closeCustomer}>
                Close
              </Button>
            </>
          ) : null
        }
      >
        {selectedCustomer ? (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">Phone</dt>
                <dd className="mt-0.5 break-words text-xs font-medium text-dark sm:text-sm">
                  {selectedCustomer.phone || 'Not provided'}
                </dd>
              </div>
              <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">Orders</dt>
                <dd className="mt-0.5 font-heading text-lg font-bold text-dark">
                  {selectedCustomer.orderCount}
                </dd>
              </div>
              <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">Spending</dt>
                <dd className="mt-0.5 font-heading text-base font-bold text-chocolate">
                  {formatPKR(selectedCustomer.totalSpending)}
                </dd>
              </div>
              <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-dark/70">Joined</dt>
                <dd className="mt-0.5 text-xs font-medium text-dark sm:text-sm">
                  {formatDisplayDate(selectedCustomer.createdAt)}
                </dd>
              </div>
            </dl>

            <section aria-labelledby="customer-address-heading" className="rounded-2xl border border-beige bg-white p-4">
              <h3 id="customer-address-heading" className="font-heading text-base font-semibold text-dark">
                Saved Address
              </h3>
              {selectedCustomer.address || selectedCustomer.city || selectedCustomer.postalCode ? (
                <p className="mt-1.5 text-sm leading-relaxed text-dark/70">
                  {selectedCustomer.address}
                  {selectedCustomer.address && (selectedCustomer.city || selectedCustomer.postalCode) ? (
                    <br />
                  ) : null}
                  {[selectedCustomer.city, selectedCustomer.postalCode].filter(Boolean).join(' ')}
                </p>
              ) : (
                <p className="mt-1.5 text-sm text-dark/70">No address saved on this demo account.</p>
              )}
            </section>

            <section aria-labelledby="customer-history-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="customer-history-heading" className="font-heading text-lg font-semibold text-dark">
                  Order History{' '}
                  <span className="text-sm font-normal text-dark/70">
                    ({customerOrders.length})
                  </span>
                </h3>
                <p className="text-[11px] text-dark/70">Sample demo orders</p>
              </div>

              {customerOrders.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-caramel/70 bg-cream/40 px-4 py-8 text-center">
                  <Icon name="package" className="mx-auto h-8 w-8 text-chocolate/80" />
                  <p className="mt-2 font-heading text-lg font-semibold text-dark">No linked orders</p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-dark/70">
                    {selectedCustomer.fullName} has not placed any demo orders while signed in. Guest
                    orders are not linked to accounts.
                  </p>
                </div>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {customerOrders.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-beige bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`${ROUTES.ADMIN_ORDERS}?order=${encodeURIComponent(order.id)}`}
                            className="font-mono text-xs font-bold text-chocolate underline-offset-2 hover:underline"
                          >
                            {order.id}
                          </Link>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="mt-1 text-xs text-dark/70">
                          {formatDisplayDate(order.createdAt)} · {itemCount(order)}{' '}
                          {itemCount(order) === 1 ? 'item' : 'items'} ·{' '}
                          {order.items.map((item) => item.name).join(', ')}
                        </p>
                      </div>
                      <p className="shrink-0 font-heading text-lg font-bold text-chocolate">
                        {formatPKR(order.grandTotal)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
