import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../components/admin/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { getProductStockStatus, getStockStatusLabel } from '../utils/catalog.js';
import { STOCK, ROUTES } from '../utils/constants.js';

const STOCK_STYLES = {
  in_stock: 'bg-emerald-50 text-emerald-800',
  low_stock: 'bg-amber-100 text-amber-900',
  out_of_stock: 'bg-red-100 text-red-800',
};

const FILTERS = [
  { value: 'all', label: 'All products' },
  { value: 'low_stock', label: 'Low stock (1–5)' },
  { value: 'out_of_stock', label: 'Out of stock (0)' },
  { value: 'in_stock', label: 'In stock (6+)' },
];

function StockRow({ product, onSave }) {
  const [value, setValue] = useState(String(product.stock ?? 0));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const status = getProductStockStatus(product);

  const dirty = value !== String(product.stock ?? 0);

  const handleSave = async () => {
    const trimmed = String(value).trim();
    if (trimmed === '' || !/^\d+$/.test(trimmed)) {
      setError('Stock must be a whole number of 0 or more.');
      return;
    }
    const numeric = Number(trimmed);
    if (!Number.isInteger(numeric) || numeric < 0 || numeric > 100000) {
      setError('Stock must be a whole number between 0 and 100,000.');
      return;
    }
    setError('');
    setSaving(true);
    const result = await onSave(product.id, numeric);
    setSaving(false);
    if (result && result.ok === false) {
      setError(result.error || 'Could not update stock.');
      return;
    }
    setValue(String(numeric));
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <label htmlFor={`stock-${product.id}`} className="sr-only">
          Stock for {product.name}
        </label>
        <input
          id={`stock-${product.id}`}
          type="number"
          min="0"
          max="100000"
          step="1"
          inputMode="numeric"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError('');
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (dirty) handleSave();
            }
          }}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `stock-${product.id}-error` : undefined}
          className={`field-input !w-24 !py-1.5 text-sm ${error ? 'field-input-error' : ''}`}
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || saving}
          className="btn-primary btn-sm"
          aria-label={`Save stock for ${product.name}`}
        >
          {saving ? '…' : 'Save'}
        </button>
      </div>
      {error ? (
        <p id={`stock-${product.id}-error`} role="alert" className="field-error">
          {error}
        </p>
      ) : null}
      <span className={`pill mt-1.5 ${STOCK_STYLES[status]}`}>{getStockStatusLabel(status)}</span>
    </>
  );
}

export default function Inventory() {
  useDocumentTitle('Inventory · Admin');
  const { products, updateStock } = useData();
  const toast = useToast();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    let out = 0;
    let low = 0;
    let inStock = 0;
    products.forEach((product) => {
      const stock = Number(product.stock) || 0;
      if (stock <= STOCK.OUT) out += 1;
      else if (stock <= STOCK.LOW_MAX) low += 1;
      else inStock += 1;
    });
    return { out, low, inStock, total: products.length };
  }, [products]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return [...products]
      .filter((product) => {
        const stock = Number(product.stock) || 0;
        const status = stock <= 0 ? 'out_of_stock' : stock <= STOCK.LOW_MAX ? 'low_stock' : 'in_stock';
        if (filter !== 'all' && status !== filter) return false;
        if (!term) return true;
        return (
          String(product.name).toLowerCase().includes(term) ||
          String(product.sku).toLowerCase().includes(term)
        );
      })
      .sort((a, b) => Number(a.stock) - Number(b.stock) || String(a.name).localeCompare(String(b.name)));
  }, [products, filter, search]);

  const handleSaveStock = (productId, stock) => {
    const product = products.find((p) => p.id === productId);
    const result = updateStock(productId, stock);
    if (!result.ok) {
      toast.error(result.error || 'Could not update stock.');
      return result;
    }
    toast.success(`${product?.name || 'Product'} stock updated to ${stock}.`);
    return result;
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
            className="h-11 w-11 shrink-0 rounded-lg border border-beige"
            sizes="44px"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-dark">{product.name}</p>
            <p className="text-xs text-dark/70">
              {product.customizable ? 'Customizable cake' : 'Standard item'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'sku',
      header: 'SKU',
      render: (product) => <span className="whitespace-nowrap font-mono text-xs text-dark/70">{product.sku}</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (product) => <span className="font-semibold text-dark">{product.stock}</span>,
    },
    {
      key: 'update',
      header: 'Update Stock & Status',
      render: (product) => <StockRow product={product} onSave={handleSaveStock} />,
    },
    {
      key: 'storefront',
      header: 'Storefront',
      render: (product) => (
        <Link
          to={`/product/${product.id}`}
          className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
        >
          View <Icon name="external" className="h-3.5 w-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Stock control</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Inventory</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/70">
            Update stock quantities for any product. 0 units shows as Out of Stock; 1–5 units shows as Low
            Stock. Changes apply to the storefront and cart immediately.
          </p>
        </div>
        <Link to={ROUTES.ADMIN_PRODUCTS} className="btn-secondary shrink-0">
          <Icon name="cake" className="h-4 w-4" /> Manage Products
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Total products</p>
          <p className="mt-1 font-heading text-2xl font-bold text-dark">{counts.total}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">In stock (6+)</p>
          <p className="mt-1 font-heading text-2xl font-bold text-emerald-700">{counts.inStock}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Low stock (1–5)</p>
          <p className="mt-1 font-heading text-2xl font-bold text-amber-700">{counts.low}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/70">Out of stock</p>
          <p className="mt-1 font-heading text-2xl font-bold text-red-700">{counts.out}</p>
        </div>
      </div>

      <div className="card mt-5 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
          <div>
            <label htmlFor="inventory-search" className="field-label">
              Search inventory
            </label>
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
              />
              <input
                id="inventory-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Product name or SKU…"
                className="field-input !pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="inventory-filter" className="field-label">
              Stock status
            </label>
            <select
              id="inventory-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="field-input"
            >
              {FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-3 text-xs text-dark/70" aria-live="polite">
          Showing {rows.length} of {products.length} {products.length === 1 ? 'product' : 'products'}.
        </p>
      </div>

      <div className="mt-5">
        <DataTable
          columns={columns}
          rows={rows}
          caption="Inventory stock levels"
          rowKey={(row) => row.id}
          rowClassName={(row) =>
            Number(row.stock) <= 0
              ? 'bg-red-50/40'
              : Number(row.stock) <= STOCK.LOW_MAX
                ? 'bg-amber-50/40'
                : ''
          }
          emptyState={
            products.length === 0 ? (
              <EmptyState
                icon="package"
                title="No products to track"
                message="Add products to the catalog and their stock levels will appear here."
                action={{ label: 'Add Product', to: ROUTES.ADMIN_PRODUCT_ADD, icon: 'plus' }}
              />
            ) : (
              <EmptyState
                icon="search"
                title="No products match these filters"
                message="Try a different stock status filter or clear the search."
              >
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilter('all');
                  }}
                  className="btn-secondary"
                >
                  Clear filters
                </button>
              </EmptyState>
            )
          }
        />
      </div>
    </>
  );
}
