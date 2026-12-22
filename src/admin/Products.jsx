import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../components/admin/DataTable.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatPKR } from '../utils/pricing.js';
import { getStockStatusLabel, getProductStockStatus } from '../utils/catalog.js';
import { ROUTES } from '../utils/constants.js';

const STOCK_STYLES = {
  in_stock: 'bg-emerald-50 text-emerald-800',
  low_stock: 'bg-amber-100 text-amber-900',
  out_of_stock: 'bg-red-100 text-red-800',
};

export default function Products() {
  useDocumentTitle('Products · Admin');
  const { products, categories, deleteProduct, setProductAvailability } = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || 'Uncategorized';

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return [...products]
      .filter((product) => {
        if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) return false;
        if (availabilityFilter === 'available' && product.available === false) return false;
        if (availabilityFilter === 'unavailable' && product.available !== false) return false;
        if (!term) return true;
        return (
          String(product.name).toLowerCase().includes(term) ||
          String(product.sku).toLowerCase().includes(term) ||
          categoryName(product.categoryId).toLowerCase().includes(term)
        );
      })
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, categories, search, categoryFilter, availabilityFilter]);

  const hasActiveFilters = search.trim() !== '' || categoryFilter !== 'all' || availabilityFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
  };

  const handleToggleAvailability = (product) => {
    const next = product.available === false;
    const result = setProductAvailability(product.id, next);
    if (!result.ok) {
      toast.error(result.error || 'Could not update availability.');
      return;
    }
    toast.success(`${product.name} is now ${next ? 'available' : 'unavailable'} on the storefront.`);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = deleteProduct(deleteTarget.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not delete this product.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`${deleteTarget.name} was deleted along with its reviews.`);
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (product) => (
        <div className="flex min-w-[13rem] items-center gap-3">
          <ProductImage
            src={product.images?.[0]}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg border border-beige"
            sizes="48px"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-dark">{product.name}</p>
            <p className="font-mono text-xs text-dark/70">{product.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (product) => (
        <span className="whitespace-nowrap text-dark/75">{categoryName(product.categoryId)}</span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (product) => (
        <div className="whitespace-nowrap">
          <p className="font-semibold text-chocolate">{formatPKR(product.price)}</p>
          {product.previousPrice && product.previousPrice > product.price ? (
            <p className="text-xs text-dark/70 line-through">{formatPKR(product.previousPrice)}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (product) => {
        const status = getProductStockStatus(product);
        return (
          <div className="whitespace-nowrap">
            <p className="font-semibold text-dark">{product.stock}</p>
            <span className={`pill mt-0.5 ${STOCK_STYLES[status]}`}>{getStockStatusLabel(status)}</span>
          </div>
        );
      },
    },
    {
      key: 'availability',
      header: 'Availability',
      render: (product) => {
        const available = product.available !== false;
        return (
          <button
            type="button"
            onClick={() => handleToggleAvailability(product)}
            aria-pressed={available}
            title={`Click to mark ${product.name} as ${available ? 'unavailable' : 'available'}`}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
              available
                ? 'bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100'
                : 'bg-beige text-dark/70 ring-caramel hover:bg-caramel/40'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-emerald-600' : 'bg-dark/40'}`} aria-hidden="true" />
            {available ? 'Available' : 'Unavailable'}
          </button>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (product) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Link
            to={`${ROUTES.ADMIN_PRODUCT_ADD}?edit=${encodeURIComponent(product.id)}`}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
            aria-label={`Edit ${product.name}`}
          >
            <Icon name="edit" className="h-4 w-4" /> Edit
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(product)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            aria-label={`Delete ${product.name}`}
          >
            <Icon name="trash" className="h-4 w-4" /> Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Products</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/70">
            {products.length} {products.length === 1 ? 'product' : 'products'} in the demo catalog. Changes
            appear on the storefront immediately and are saved in this browser.
          </p>
        </div>
        <Link to={ROUTES.ADMIN_PRODUCT_ADD} className="btn-primary shrink-0">
          <Icon name="plus" className="h-4 w-4" /> Add Product
        </Link>
      </div>

      <div className="card mt-5 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_14rem_12rem_auto] lg:items-end">
          <div>
            <label htmlFor="admin-product-search" className="field-label">
              Search products
            </label>
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
              />
              <input
                id="admin-product-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, SKU or category…"
                className="field-input !pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-product-category" className="field-label">
              Category
            </label>
            <select
              id="admin-product-category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="field-input"
            >
              <option value="all">All categories</option>
              {[...categories]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-product-availability" className="field-label">
              Availability
            </label>
            <select
              id="admin-product-availability"
              value={availabilityFilter}
              onChange={(event) => setAvailabilityFilter(event.target.value)}
              className="field-input"
            >
              <option value="all">All</option>
              <option value="available">Available only</option>
              <option value="unavailable">Unavailable only</option>
            </select>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="btn-secondary justify-center"
          >
            <Icon name="filter" className="h-4 w-4" /> Clear
          </button>
        </div>
        <p className="mt-3 text-xs text-dark/70" aria-live="polite">
          Showing {filtered.length} of {products.length} {products.length === 1 ? 'product' : 'products'}
          {hasActiveFilters ? ' matching your filters' : ''}.
        </p>
      </div>

      <div className="mt-5">
        <DataTable
          columns={columns}
          rows={filtered}
          caption="Product catalog"
          rowKey={(row) => row.id}
          emptyState={
            products.length === 0 ? (
              <EmptyState
                icon="cake"
                title="No products yet"
                message="Add your first product to start filling the storefront."
                action={{ label: 'Add Product', to: ROUTES.ADMIN_PRODUCT_ADD, icon: 'plus' }}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No products match your filters"
                message="Try a different search term or clear the filters to see the full catalog."
              >
                <button type="button" onClick={clearFilters} className="btn-secondary">
                  <Icon name="filter" className="h-4 w-4" /> Clear filters
                </button>
              </EmptyState>
            )
          }
        />
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this product?"
        message={
          deleteTarget
            ? `${deleteTarget.name} (${deleteTarget.sku}) and its customer reviews will be permanently removed from this browser. Cart and wishlist entries referencing it will be flagged or cleaned up automatically.`
            : ''
        }
        confirmLabel="Yes, delete product"
        cancelLabel="Keep product"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </>
  );
}
