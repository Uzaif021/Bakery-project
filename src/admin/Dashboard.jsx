import { Link } from 'react-router-dom';
import DashboardCard from '../components/admin/DashboardCard.jsx';
import DataTable from '../components/admin/DataTable.jsx';
import SalesChart from '../components/admin/SalesChart.jsx';
import OrderStatusBadge from '../components/admin/OrderStatusBadge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getDashboardMetrics } from '../utils/orders.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDate } from '../utils/helpers.js';
import { DEMO_DISCLOSURES, ROUTES, STOCK } from '../utils/constants.js';
import { sampleSales } from '../data/sales.js';

export default function Dashboard() {
  useDocumentTitle('Dashboard · Admin');
  const { products, orders } = useData();
  const { customers } = useAuth();

  const metrics = getDashboardMetrics({
    products,
    orders,
    customers,
    salesSample: sampleSales,
  });

  const recentOrderColumns = [
    {
      key: 'id',
      header: 'Order',
      render: (order) => (
        <Link
          to={`${ROUTES.ADMIN_ORDERS}?order=${encodeURIComponent(order.id)}`}
          className="whitespace-nowrap font-mono text-xs font-bold text-chocolate underline-offset-2 hover:underline"
        >
          {order.id}
        </Link>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (order) => (
        <div className="min-w-[9rem]">
          <p className="truncate font-medium text-dark">{order.customer.fullName}</p>
          <p className="truncate text-xs text-dark/55">{order.customer.email}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Placed',
      render: (order) => (
        <span className="whitespace-nowrap text-dark/70">{formatDisplayDate(order.createdAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: 'total',
      header: 'Total',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (order) => (
        <span className="whitespace-nowrap font-semibold text-dark">{formatPKR(order.grandTotal)}</span>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Dashboard</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            A live snapshot of your demo bakery computed from the products, orders and customer accounts
            stored in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={ROUTES.ADMIN_PRODUCTS} className="btn-secondary btn-sm">
            <Icon name="cake" className="h-4 w-4" /> Products
          </Link>
          <Link to={ROUTES.ADMIN_ORDERS} className="btn-primary btn-sm">
            <Icon name="bag" className="h-4 w-4" /> View Orders
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-dark/55">
        <span className="pill bg-amber-100 text-amber-900">{DEMO_DISCLOSURES.chart}</span>
        <span>
          Orders, customers and some products start as clearly labeled demo samples. The sales chart is
          static sample data and is not derived from stored orders.
        </span>
      </div>

      {/* Metric cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard
          title="Total Products"
          value={metrics.totalProducts}
          icon="cake"
          tone="chocolate"
          hint="Items in the catalog across all categories"
          to={ROUTES.ADMIN_PRODUCTS}
          linkLabel="Manage products"
        />
        <DashboardCard
          title="Total Orders"
          value={metrics.totalOrders}
          icon="bag"
          tone="blue"
          hint="All demo orders including cancelled ones"
          to={ROUTES.ADMIN_ORDERS}
          linkLabel="Manage orders"
        />
        <DashboardCard
          title="Total Customers"
          value={metrics.totalCustomers}
          icon="users"
          tone="caramel"
          hint="Registered demo customer accounts"
          to={ROUTES.ADMIN_CUSTOMERS}
          linkLabel="View customers"
        />
        <DashboardCard
          title="Total Revenue"
          value={formatPKR(metrics.totalRevenue)}
          icon="tag"
          tone="green"
          hint="Grand totals of all non-cancelled orders"
        />
        <DashboardCard
          title="Pending Orders"
          value={metrics.pendingOrders}
          icon="clock"
          tone="amber"
          hint="Orders awaiting confirmation"
          to={ROUTES.ADMIN_ORDERS}
          linkLabel="Review pending"
        />
        <DashboardCard
          title="Completed Orders"
          value={metrics.completedOrders}
          icon="check"
          tone="green"
          hint="Orders marked as Delivered"
        />
      </div>

      {/* Recent orders + low stock */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="recent-orders-heading" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="recent-orders-heading" className="font-heading text-xl font-semibold text-dark">
              Recent Orders
            </h2>
            <Link
              to={ROUTES.ADMIN_ORDERS}
              className="inline-flex items-center gap-1 text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
            >
              All orders <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <DataTable
            columns={recentOrderColumns}
            rows={metrics.recentOrders}
            rowKey={(row) => row.id}
            caption="Five most recent demo orders"
            emptyState={
              <EmptyState
                compact
                icon="bag"
                title="No orders yet"
                message="New orders placed from the storefront checkout will appear here."
                action={{ label: 'Open Shop', to: ROUTES.SHOP, icon: 'store' }}
              />
            }
          />
        </section>

        <section aria-labelledby="low-stock-heading" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="low-stock-heading" className="font-heading text-xl font-semibold text-dark">
              Low Stock Alerts
            </h2>
            <Link
              to={ROUTES.ADMIN_INVENTORY}
              className="inline-flex items-center gap-1 text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
            >
              Inventory <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
          {metrics.lowStockAlerts.length === 0 ? (
            <div className="card flex items-start gap-3 p-5 text-sm text-dark/70">
              <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <span>All products are above the low-stock threshold of {STOCK.LOW_MAX} units.</span>
            </div>
          ) : (
            <ul className="card divide-y divide-beige">
              {metrics.lowStockAlerts.map((product) => {
                const stock = Number(product.stock) || 0;
                const out = stock <= STOCK.OUT;
                return (
                  <li key={product.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-dark">{product.name}</p>
                      <p className="font-mono text-[11px] text-dark/50">{product.sku}</p>
                    </div>
                    <span
                      className={`pill shrink-0 ${
                        out ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {out ? 'Out of stock' : `${stock} left`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Top sellers + chart */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <section aria-labelledby="top-sellers-heading" className="min-w-0">
          <h2 id="top-sellers-heading" className="mb-3 font-heading text-xl font-semibold text-dark">
            Top-Selling Products
          </h2>
          <div className="card p-5">
            {metrics.topSellingProducts.length === 0 ? (
              <p className="text-sm text-dark/60">
                No sales yet — top sellers are computed from non-cancelled demo orders.
              </p>
            ) : (
              <ol className="space-y-3.5">
                {metrics.topSellingProducts.map((item, index) => (
                  <li key={item.productId} className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream font-heading text-sm font-bold text-chocolate">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-dark">{item.name}</p>
                      <p className="text-xs text-dark/55">
                        {item.quantity} sold · {formatPKR(item.revenue)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 border-t border-beige pt-3 text-[11px] leading-relaxed text-dark/50">
              Based on non-cancelled demo orders stored in this browser. Cancelled orders are excluded.
            </p>
          </div>
        </section>

        <section aria-labelledby="sales-overview-heading" className="min-w-0">
          <h2 id="sales-overview-heading" className="mb-3 font-heading text-xl font-semibold text-dark">
            Sales Overview
          </h2>
          <SalesChart data={metrics.salesSample} title="Monthly Sales Overview" />
        </section>
      </div>
    </>
  );
}
