import { useState } from 'react';
import { Icon } from '../common/Icons.jsx';
import { CAKE_CATEGORY_IDS } from '../../utils/constants.js';

const RATING_OPTIONS = [
  { value: '0', label: 'Any rating' },
  { value: '3', label: '3.0 & up' },
  { value: '4', label: '4.0 & up' },
  { value: '4.5', label: '4.5 & up' },
  { value: '4.8', label: '4.8 & up' },
];

/**
 * Filter panel for the shop.
 * filters: { categoryIds: string[], minPrice: string|number, maxPrice: string|number, minRating: number|string, inStockOnly: boolean }
 * onChange(patch) merges a partial update; onClear() resets everything.
 */
export default function ProductFilters({ categories = [], filters, facets = {}, resultCount = 0, onChange, onClear }) {
  const [open, setOpen] = useState(false);
  const selectedIds = filters.categoryIds || [];
  const cakeIds = CAKE_CATEGORY_IDS.filter((id) => categories.some((c) => c.id === id));
  const allCakesSelected = cakeIds.length > 0 && cakeIds.every((id) => selectedIds.includes(id));
  const someCakesSelected = cakeIds.some((id) => selectedIds.includes(id)) && !allCakesSelected;
  const otherCategories = categories.filter((c) => !CAKE_CATEGORY_IDS.includes(c.id));

  const activeCount =
    (selectedIds.length > 0 ? 1 : 0) +
    (String(filters.minPrice ?? '') !== '' ? 1 : 0) +
    (String(filters.maxPrice ?? '') !== '' ? 1 : 0) +
    (Number(filters.minRating) > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  const toggleCategory = (id, checked) => {
    const next = checked ? [...new Set([...selectedIds, id])] : selectedIds.filter((x) => x !== id);
    onChange({ categoryIds: next });
  };

  const toggleCakeGroup = (checked) => {
    const withoutCakes = selectedIds.filter((id) => !cakeIds.includes(id));
    onChange({ categoryIds: checked ? [...withoutCakes, ...cakeIds] : withoutCakes });
  };

  const setPrice = (field, raw) => {
    if (raw === '') {
      onChange({ [field]: '' });
      return;
    }
    const n = Math.max(0, Math.round(Number(raw)));
    if (Number.isFinite(n)) onChange({ [field]: n });
  };

  return (
    <div>
      <button
        type="button"
        className="btn-secondary w-full lg:hidden"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="shop-filters"
      >
        <Icon name="filter" className="h-4 w-4" />
        Filters{activeCount > 0 ? ` (${activeCount} active)` : ''}
        <Icon name="chevronDown" className={`ml-auto h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      <aside
        id="shop-filters"
        aria-label="Product filters"
        className={`${open ? 'block' : 'hidden'} card mt-3 p-4 sm:p-5 lg:mt-0 lg:block`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold text-dark">Filters</h2>
          <button
            type="button"
            onClick={onClear}
            disabled={activeCount === 0}
            className="text-xs font-semibold text-chocolate underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-dark/35 disabled:no-underline"
          >
            Clear filters
          </button>
        </div>
        <p className="mt-1 text-xs text-dark/55" aria-live="polite">
          {resultCount} {resultCount === 1 ? 'product matches' : 'products match'} your filters
        </p>

        <fieldset className="mt-5 border-t border-beige pt-4">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-dark/60">
            Categories
          </legend>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {cakeIds.length > 0 ? (
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-dark">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-beige text-chocolate accent-chocolate focus:ring-chocolate"
                  checked={allCakesSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someCakesSelected;
                  }}
                  onChange={(event) => toggleCakeGroup(event.target.checked)}
                />
                <span>
                  Cakes <span className="text-xs text-dark/55">(Birthday, Wedding &amp; Chocolate)</span>
                </span>
              </label>
            ) : null}
            {otherCategories.map((cat) => (
              <label key={cat.id} className="flex cursor-pointer items-start gap-2.5 text-sm text-dark">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-beige accent-chocolate focus:ring-chocolate"
                  checked={selectedIds.includes(cat.id)}
                  onChange={(event) => toggleCategory(cat.id, event.target.checked)}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5 border-t border-beige pt-4">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-dark/60">
            Price range (Rs.)
          </legend>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor="filter-min-price" className="mb-1 block text-xs text-dark/60">
                Min price
              </label>
              <input
                id="filter-min-price"
                type="number"
                inputMode="numeric"
                min="0"
                step="50"
                placeholder={String(facets.minPrice ?? 0)}
                value={filters.minPrice ?? ''}
                onChange={(event) => setPrice('minPrice', event.target.value)}
                className="field-input !px-3 !py-2"
              />
            </div>
            <span className="mt-5 text-dark/40">–</span>
            <div className="min-w-0 flex-1">
              <label htmlFor="filter-max-price" className="mb-1 block text-xs text-dark/60">
                Max price
              </label>
              <input
                id="filter-max-price"
                type="number"
                inputMode="numeric"
                min="0"
                step="50"
                placeholder={String(facets.maxPrice ?? 0)}
                value={filters.maxPrice ?? ''}
                onChange={(event) => setPrice('maxPrice', event.target.value)}
                className="field-input !px-3 !py-2"
              />
            </div>
          </div>
          <p className="mt-1.5 text-xs text-dark/50">
            Available range: Rs. {facets.minPrice ?? 0} – Rs. {facets.maxPrice ?? 0}
          </p>
        </fieldset>

        <fieldset className="mt-5 border-t border-beige pt-4">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-dark/60">
            Customer rating
          </legend>
          <label htmlFor="filter-rating" className="sr-only">
            Minimum rating
          </label>
          <select
            id="filter-rating"
            value={String(Number(filters.minRating) || 0)}
            onChange={(event) => onChange({ minRating: Number(event.target.value) })}
            className="field-input !py-2"
          >
            {RATING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </fieldset>

        <fieldset className="mt-5 border-t border-beige pt-4">
          <legend className="sr-only">Availability</legend>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-dark">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-beige accent-chocolate focus:ring-chocolate"
              checked={Boolean(filters.inStockOnly)}
              onChange={(event) => onChange({ inStockOnly: event.target.checked })}
            />
            <span>In stock only</span>
          </label>
        </fieldset>
      </aside>
    </div>
  );
}
