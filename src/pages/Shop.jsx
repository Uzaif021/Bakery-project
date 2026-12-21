import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import ProductFilters from '../components/products/ProductFilters.jsx';
import ProductSort from '../components/products/ProductSort.jsx';
import ProductGrid from '../components/products/ProductGrid.jsx';
import QuickViewModal from '../components/products/QuickViewModal.jsx';
import LoadMore from '../components/common/LoadMore.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import useDebouncedValue from '../hooks/useDebouncedValue.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import {
  filterAndSortProducts,
  getShopFacets,
  resolveCategoryFilter,
} from '../utils/catalog.js';
import { ROUTES, SHOP_PAGE_SIZE, SORT_OPTIONS } from '../utils/constants.js';

const VALID_SORTS = SORT_OPTIONS.map((o) => o.value);

function parseNumberParam(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : '';
}

export default function Shop() {
  useDocumentTitle('Shop');
  const { products, categories } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [visibleCount, setVisibleCount] = useState(SHOP_PAGE_SIZE);

  // ---- URL-derived values ----
  const searchParam = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const minPriceParam = parseNumberParam(searchParams.get('minPrice'));
  const maxPriceParam = parseNumberParam(searchParams.get('maxPrice'));
  const minRatingParam = Number(searchParams.get('minRating')) || 0;
  const inStockOnly = searchParams.get('inStock') === '1';
  const sortParam = searchParams.get('sort') || 'featured';
  const sort = VALID_SORTS.includes(sortParam) ? sortParam : 'featured';
  const view = searchParams.get('view') === 'list' ? 'list' : 'grid';

  const resolvedCategoryIds = useMemo(
    () => resolveCategoryFilter(categoryParam, categories),
    [categoryParam, categories],
  );

  // ---- Local search box state (debounced into the URL) ----
  const [searchInput, setSearchInput] = useState(searchParam);
  const debouncedSearch = useDebouncedValue(searchInput, 150);
  const lastPushedSearch = useRef(searchParam);

  // Sync external URL changes (nav search, back/forward) into the input.
  useEffect(() => {
    if (searchParam !== lastPushedSearch.current) {
      lastPushedSearch.current = searchParam;
      setSearchInput(searchParam);
    }
  }, [searchParam]);

  const updateParams = (patch, { replace = true } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([key, value]) => {
          if (value === null || value === undefined || value === '' || value === false) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        return next;
      },
      { replace },
    );
  };

  // Push the debounced search term into the URL.
  useEffect(() => {
    const term = debouncedSearch.trim();
    if (term === searchParam) return;
    lastPushedSearch.current = term;
    updateParams({ search: term || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Reset Load More whenever the effective filter/sort set changes.
  const filterSignature = [
    searchParam,
    resolvedCategoryIds.join(','),
    minPriceParam,
    maxPriceParam,
    minRatingParam,
    inStockOnly ? '1' : '',
    sort,
    view,
  ].join('|');

  useEffect(() => {
    setVisibleCount(SHOP_PAGE_SIZE);
  }, [filterSignature]);

  // ---- Filtering ----
  const filters = useMemo(
    () => ({
      search: searchParam,
      categoryIds: resolvedCategoryIds,
      minPrice: minPriceParam === '' ? null : Number(minPriceParam),
      maxPrice: maxPriceParam === '' ? null : Number(maxPriceParam),
      minRating: minRatingParam,
      inStockOnly,
      sort,
    }),
    [searchParam, resolvedCategoryIds, minPriceParam, maxPriceParam, minRatingParam, inStockOnly, sort],
  );

  const filtered = useMemo(() => filterAndSortProducts(products, filters), [products, filters]);
  const facets = useMemo(() => getShopFacets(products), [products]);
  const visible = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visible.length);

  const filterValues = {
    categoryIds: resolvedCategoryIds,
    minPrice: minPriceParam,
    maxPrice: maxPriceParam,
    minRating: minRatingParam,
    inStockOnly,
  };

  const handleFilterChange = (patch) => {
    const params = {};
    if ('categoryIds' in patch) {
      params.category = patch.categoryIds.length > 0 ? patch.categoryIds.join(',') : null;
    }
    if ('minPrice' in patch) params.minPrice = patch.minPrice === '' ? null : patch.minPrice;
    if ('maxPrice' in patch) params.maxPrice = patch.maxPrice === '' ? null : patch.maxPrice;
    if ('minRating' in patch) params.minRating = Number(patch.minRating) > 0 ? patch.minRating : null;
    if ('inStockOnly' in patch) params.inStock = patch.inStockOnly ? '1' : null;
    updateParams(params);
  };

  const handleClearFilters = () => {
    updateParams({
      category: null,
      minPrice: null,
      maxPrice: null,
      minRating: null,
      inStock: null,
    });
  };

  const handleSortChange = (value) => {
    updateParams({ sort: value === 'featured' ? null : value });
  };

  const handleViewChange = (nextView) => {
    updateParams({ view: nextView === 'list' ? 'list' : null });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const term = searchInput.trim();
    lastPushedSearch.current = term;
    updateParams({ search: term || null }, { replace: false });
  };

  const clearSearch = () => {
    lastPushedSearch.current = '';
    setSearchInput('');
    updateParams({ search: null });
  };

  const activeChips = [];
  if (searchParam) activeChips.push({ key: 'search', label: `Search: “${searchParam}”`, clear: { search: null } });
  resolvedCategoryIds.forEach((id) => {
    const cat = categories.find((c) => c.id === id);
    if (cat) {
      activeChips.push({
        key: `cat-${id}`,
        label: cat.name,
        clear: {
          category:
            resolvedCategoryIds.filter((x) => x !== id).join(',') || null,
        },
      });
    }
  });
  if (minPriceParam !== '') activeChips.push({ key: 'min', label: `Min Rs. ${Number(minPriceParam).toLocaleString('en-US')}`, clear: { minPrice: null } });
  if (maxPriceParam !== '') activeChips.push({ key: 'max', label: `Max Rs. ${Number(maxPriceParam).toLocaleString('en-US')}`, clear: { maxPrice: null } });
  if (minRatingParam > 0) activeChips.push({ key: 'rating', label: `${minRatingParam}+ stars`, clear: { minRating: null } });
  if (inStockOnly) activeChips.push({ key: 'stock', label: 'In stock only', clear: { inStock: null } });

  return (
    <>
      <PageHeader
        title="Shop Fresh Bakes"
        subtitle="Search, filter and sort our full range of cakes, pastries, breads and sweet treats — all baked fresh in small batches."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Shop' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
            {/* Sidebar filters */}
            <div className="min-w-0">
              <ProductFilters
                categories={categories}
                filters={filterValues}
                facets={facets}
                resultCount={filtered.length}
                onChange={handleFilterChange}
                onClear={handleClearFilters}
              />
            </div>

            {/* Results */}
            <div className="min-w-0">
              <h2 className="sr-only">Products</h2>
              <div className="card p-4 sm:p-5">
                <form role="search" onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="shop-search" className="sr-only">
                    Search products
                  </label>
                  <div className="relative flex-1">
                    <Icon
                      name="search"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
                    />
                    <input
                      id="shop-search"
                      type="search"
                      value={searchInput}
                      onChange={(event) => setSearchInput(event.target.value)}
                      placeholder="Search by product name…"
                      className="field-input !pl-10 !pr-10"
                    />
                    {searchInput ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          clearSearch();
                        }}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-dark/70 transition hover:bg-cream hover:text-dark"
                      >
                        <Icon name="close" className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                  <button type="submit" className="btn-primary shrink-0">
                    <Icon name="search" className="h-4 w-4" /> Search
                  </button>
                </form>

                {activeChips.length > 0 ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-beige pt-3">
                    <span className="text-xs font-medium text-dark/70">Active:</span>
                    {activeChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => updateParams(chip.clear)}
                        className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-xs font-medium text-chocolate transition hover:bg-caramel/40"
                        aria-label={`Remove filter ${chip.label}`}
                      >
                        {chip.label}
                        <Icon name="close" className="h-3 w-3" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        clearSearch();
                        handleClearFilters();
                      }}
                      className="text-xs font-semibold text-chocolate underline-offset-2 hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <ProductSort value={sort} onChange={handleSortChange} count={filtered.length} total={products.length} />

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span className="text-xs font-medium text-dark/70 lg:hidden">
                    {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
                  </span>
                  <div
                    className="inline-flex rounded-full border border-beige bg-white p-1 shadow-soft"
                    role="group"
                    aria-label="Product layout"
                  >
                    <button
                      type="button"
                      onClick={() => handleViewChange('grid')}
                      aria-pressed={view === 'grid'}
                      aria-label="Grid view"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                        view === 'grid' ? 'bg-chocolate text-white' : 'text-dark/70 hover:bg-cream hover:text-chocolate'
                      }`}
                    >
                      <Icon name="grid" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleViewChange('list')}
                      aria-pressed={view === 'list'}
                      aria-label="List view"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                        view === 'list' ? 'bg-chocolate text-white' : 'text-dark/70 hover:bg-cream hover:text-chocolate'
                      }`}
                    >
                      <Icon name="list" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <ProductGrid
                  products={visible}
                  onQuickView={setQuickViewProduct}
                  layout={view}
                  emptyTitle="No treats match your filters"
                  emptyMessage="Try a different search term, widen your price range, or clear the filters to see all products."
                />

                {filtered.length === 0 ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        clearSearch();
                        handleClearFilters();
                      }}
                      className="btn-secondary"
                    >
                      <Icon name="close" className="h-4 w-4" /> Clear search and filters
                    </button>
                  </div>
                ) : null}
              </div>

              <LoadMore
                remaining={remaining}
                onClick={() => setVisibleCount((prev) => prev + SHOP_PAGE_SIZE)}
                label={`Load More (${Math.min(SHOP_PAGE_SIZE, remaining)} more)`}
              />

              {filtered.length > 0 ? (
                <p className="mt-4 text-center text-xs text-dark/70" aria-live="polite">
                  Showing {visible.length} of {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
                  {visibleCount > SHOP_PAGE_SIZE ? ' — load more to see additional items' : ''}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}
