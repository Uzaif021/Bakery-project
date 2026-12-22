import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductImage from '../components/common/ProductImage.jsx';
import { Icon, StarRating } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatDisplayDate } from '../utils/helpers.js';
import { DEMO_DISCLOSURES, REVIEW_STATUSES, ROUTES } from '../utils/constants.js';

const STATUS_META = {
  approved: {
    label: 'Approved',
    pill: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    icon: 'check',
  },
  pending: {
    label: 'Pending',
    pill: 'bg-amber-100 text-amber-900 ring-amber-200',
    icon: 'clock',
  },
  rejected: {
    label: 'Rejected',
    pill: 'bg-red-100 text-red-800 ring-red-200',
    icon: 'close',
  },
};

const FILTERS = [
  { value: 'all', label: 'All reviews' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function Reviews() {
  useDocumentTitle('Reviews · Admin');
  const { reviews, products, setReviewStatus, deleteReview } = useData();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const productById = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const counts = useMemo(() => {
    const map = { all: reviews.length };
    REVIEW_STATUSES.forEach((status) => {
      map[status] = reviews.filter((r) => r.status === status).length;
    });
    return map;
  }, [reviews]);

  const sorted = useMemo(
    () => [...reviews].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [reviews],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return sorted.filter((review) => {
      if (statusFilter !== 'all' && review.status !== statusFilter) return false;
      if (productFilter !== 'all' && review.productId !== productFilter) return false;
      if (!term) return true;
      const product = productById.get(review.productId);
      return (
        String(review.customerName).toLowerCase().includes(term) ||
        String(review.text).toLowerCase().includes(term) ||
        String(product?.name || '').toLowerCase().includes(term)
      );
    });
  }, [sorted, statusFilter, productFilter, search, productById]);

  const hasFilters = statusFilter !== 'all' || productFilter !== 'all' || search.trim() !== '';

  const clearFilters = () => {
    setStatusFilter('all');
    setProductFilter('all');
    setSearch('');
  };

  const handleStatusChange = (review, nextStatus) => {
    const product = productById.get(review.productId);
    const result = setReviewStatus(review.id, nextStatus);
    if (!result.ok) {
      toast.error(result.error || 'Could not update this review.');
      return;
    }
    const productName = product?.name || 'the product';
    if (nextStatus === 'approved') {
      toast.success(`Review by ${review.customerName} is now visible on ${productName}.`);
    } else if (nextStatus === 'rejected') {
      toast.success(`Review by ${review.customerName} was rejected and is hidden from customers.`);
    } else {
      toast.success(`Review by ${review.customerName} was moved back to pending.`);
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = deleteReview(deleteTarget.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not delete this review.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`Review by ${deleteTarget.customerName} was deleted.`);
    setDeleteTarget(null);
  };

  const productOptions = useMemo(
    () =>
      [...products]
        .sort((a, b) => String(a.name).localeCompare(String(b.name)))
        .map((p) => ({ id: p.id, name: p.name })),
    [products],
  );

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Moderation</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Reviews</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/70">
            Approve, reject or delete sample demo reviews. Only approved reviews appear on the storefront
            product pages; pending and rejected reviews stay hidden from customers.
          </p>
        </div>
        <span className="pill shrink-0 bg-amber-100 text-amber-900">{DEMO_DISCLOSURES.reviews}</span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter reviews by status">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            aria-pressed={statusFilter === filter.value}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
              statusFilter === filter.value
                ? 'bg-chocolate text-white'
                : 'border border-beige bg-white text-dark/70 hover:border-caramel hover:text-chocolate'
            }`}
          >
            {filter.label} <span>({counts[filter.value] ?? 0})</span>
          </button>
        ))}
      </div>

      <div className="card mt-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_15rem_auto] sm:items-end">
          <div>
            <label htmlFor="admin-review-search" className="field-label">
              Search reviews
            </label>
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
              />
              <input
                id="admin-review-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Customer, review text or product…"
                className="field-input !pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-review-product" className="field-label">
              Product
            </label>
            <select
              id="admin-review-product"
              value={productFilter}
              onChange={(event) => setProductFilter(event.target.value)}
              className="field-input"
            >
              <option value="all">All products</option>
              {productOptions.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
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
        <p className="mt-3 text-xs text-dark/70" aria-live="polite">
          Showing {filtered.length} of {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          {hasFilters ? ' matching your filters' : ''}.
        </p>
      </div>

      <div className="mt-5">
        {reviews.length === 0 ? (
          <EmptyState
            icon="star"
            title="No reviews yet"
            message="Sample demo reviews live here. Approved reviews will appear on the matching product page."
            action={{ label: 'Manage Products', to: ROUTES.ADMIN_PRODUCTS, icon: 'cake' }}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="search"
            title="No reviews match your filters"
            message="Try a different status, product or search term, or clear the filters to see every review."
          >
            <button type="button" onClick={clearFilters} className="btn-secondary">
              <Icon name="filter" className="h-4 w-4" /> Clear filters
            </button>
          </EmptyState>
        ) : (
          <ul className="space-y-3.5">
            {filtered.map((review) => {
              const product = productById.get(review.productId);
              const meta = STATUS_META[review.status] || STATUS_META.pending;
              return (
                <li key={review.id} className="card p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 flex-1 gap-3.5">
                      {product ? (
                        <Link
                          to={`/product/${product.id}`}
                          className="shrink-0"
                          aria-label={`View ${product.name} on the storefront`}
                        >
                          <ProductImage
                            src={product.images?.[0]}
                            alt=""
                            className="h-14 w-14 rounded-xl border border-beige"
                            sizes="56px"
                          />
                        </Link>
                      ) : (
                        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-cream text-chocolate">
                          <Icon name="cake" className="h-6 w-6" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <p className="font-semibold text-dark">{review.customerName}</p>
                          <StarRating rating={review.rating} className="h-3.5 w-3.5" />
                          <span
                            className={`pill ring-1 ring-inset ${meta.pill}`}
                          >
                            <Icon name={meta.icon} className="h-3 w-3" /> {meta.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-dark/70">
                          {product ? (
                            <>
                              On{' '}
                              <Link
                                to={`/product/${product.id}`}
                                className="font-medium text-chocolate underline-offset-2 hover:underline"
                              >
                                {product.name}
                              </Link>
                            </>
                          ) : (
                            <span className="italic">
                              Product no longer exists ({review.productId})
                            </span>
                          )}{' '}
                          · {formatDisplayDate(review.createdAt)}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-dark/80">“{review.text}”</p>
                        <p className="mt-1.5 text-[11px] text-dark/70">
                          Visibility:{' '}
                          {review.status === 'approved'
                            ? 'Shown on the product page'
                            : 'Hidden from customers'}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
                      {review.status !== 'approved' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(review, 'approved')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                          aria-label={`Approve review by ${review.customerName}`}
                        >
                          <Icon name="check" className="h-4 w-4" /> Approve
                        </button>
                      ) : null}
                      {review.status !== 'rejected' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(review, 'rejected')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                          aria-label={`Reject review by ${review.customerName}`}
                        >
                          <Icon name="close" className="h-4 w-4" /> Reject
                        </button>
                      ) : null}
                      {review.status !== 'pending' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(review, 'pending')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-xs font-semibold text-dark/75 transition hover:bg-caramel/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
                          aria-label={`Move review by ${review.customerName} back to pending`}
                        >
                          <Icon name="clock" className="h-4 w-4" /> Pending
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(review)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        aria-label={`Delete review by ${review.customerName}`}
                      >
                        <Icon name="trash" className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this review?"
        message={
          deleteTarget
            ? `The ${deleteTarget.rating}-star review by ${deleteTarget.customerName} will be permanently removed from this browser. If it is currently approved, it will disappear from the product page immediately.`
            : ''
        }
        confirmLabel="Yes, delete review"
        cancelLabel="Keep review"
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
