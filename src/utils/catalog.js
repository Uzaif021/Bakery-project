// Pure catalog selectors: search, filters, sorting, related products, stock status.
import { STOCK, CATEGORY_ALIASES } from './constants.js';

function normalizeFilterList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Expands a category query param (comma separated ids/aliases) into valid existing category ids.
 */
export function resolveCategoryFilter(categoryParam, categories = []) {
  const existingIds = new Set((categories || []).map((c) => c.id));
  const tokens = normalizeFilterList(categoryParam);
  const resolved = [];
  tokens.forEach((token) => {
    const alias = CATEGORY_ALIASES[token.toLowerCase?.() ?? token];
    if (alias) {
      alias.forEach((id) => {
        if (existingIds.has(id) && !resolved.includes(id)) resolved.push(id);
      });
    } else if (existingIds.has(token) && !resolved.includes(token)) {
      resolved.push(token);
    }
  });
  return resolved;
}

function toNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function filterAndSortProducts(products = [], filters = {}) {
  const {
    search = '',
    categoryIds = [],
    minPrice = null,
    maxPrice = null,
    minRating = 0,
    inStockOnly = false,
    sort = 'featured',
  } = filters || {};

  const searchTerm = String(search || '').trim().toLowerCase();
  const cats = normalizeFilterList(categoryIds);
  const minP = toNumberOrNull(minPrice);
  const maxP = toNumberOrNull(maxPrice);
  const minR = Number(minRating) || 0;

  const filtered = (Array.isArray(products) ? products : []).filter((p) => {
    if (!p) return false;
    if (searchTerm && !String(p.name || '').toLowerCase().includes(searchTerm)) return false;
    if (cats.length > 0 && !cats.includes(p.categoryId)) return false;
    if (minP !== null && Number(p.price) < minP) return false;
    if (maxP !== null && Number(p.price) > maxP) return false;
    if (minR > 0 && Number(p.rating) < minR) return false;
    if (inStockOnly && !isProductPurchasable(p)) return false;
    return true;
  });

  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''));
  const sorted = [...filtered];

  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || byName(a, b));
      break;
    case 'price-asc':
      sorted.sort((a, b) => Number(a.price) - Number(b.price) || byName(a, b));
      break;
    case 'price-desc':
      sorted.sort((a, b) => Number(b.price) - Number(a.price) || byName(a, b));
      break;
    case 'rating-desc':
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating) || byName(a, b));
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const feat = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
        if (feat !== 0) return feat;
        const best = Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller));
        if (best !== 0) return best;
        const rating = Number(b.rating) - Number(a.rating);
        if (rating !== 0) return rating;
        return byName(a, b);
      });
      break;
  }
  return sorted;
}

export function getProductStockStatus(product) {
  const stock = Number(product?.stock) || 0;
  if (stock <= STOCK.OUT) return 'out_of_stock';
  if (stock <= STOCK.LOW_MAX) return 'low_stock';
  return 'in_stock';
}

export function getStockStatusLabel(status) {
  if (status === 'out_of_stock') return 'Out of Stock';
  if (status === 'low_stock') return 'Low Stock';
  return 'In Stock';
}

export function isProductPurchasable(product) {
  return Boolean(product && product.available === true && Number(product.stock) > 0);
}

export function getCategoryProductCount(categoryId, products = []) {
  return (products || []).filter((p) => p && p.categoryId === categoryId).length;
}

export function getRelatedProducts(product, products = [], limit = 4) {
  if (!product) return [];
  const candidates = (products || []).filter(
    (p) => p && p.id !== product.id && isProductPurchasable(p),
  );
  const sameCategory = [];
  const others = [];
  candidates.forEach((p) => {
    if (p.categoryId === product.categoryId) sameCategory.push(p);
    else others.push(p);
  });
  const byRating = (a, b) =>
    Number(b.rating) - Number(a.rating) || String(a.name).localeCompare(String(b.name));
  sameCategory.sort(byRating);
  others.sort(byRating);
  return [...sameCategory, ...others].slice(0, Math.max(0, limit));
}

export function getShopFacets(products = []) {
  const prices = (products || []).map((p) => Number(p.price) || 0);
  if (prices.length === 0) return { minPrice: 0, maxPrice: 0 };
  return { minPrice: Math.min(...prices), maxPrice: Math.max(...prices) };
}
