import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortProducts,
  resolveCategoryFilter,
  getRelatedProducts,
  getProductStockStatus,
  getStockStatusLabel,
  isProductPurchasable,
  getCategoryProductCount,
  getShopFacets,
} from '../../src/utils/catalog.js';
import { seedProducts } from '../../src/data/products.js';
import { seedCategories } from '../../src/data/categories.js';

test('resolveCategoryFilter expands aliases and validates ids', () => {
  const cakes = resolveCategoryFilter('cakes', seedCategories);
  assert.deepEqual(cakes.sort(), [
    'cat-birthday-cakes',
    'cat-chocolate-cakes',
    'cat-wedding-cakes',
  ].sort());
  assert.deepEqual(resolveCategoryFilter('bread', seedCategories), ['cat-fresh-bread']);
  assert.deepEqual(
    resolveCategoryFilter('cat-cupcakes,cat-cookies,unknown-id', seedCategories),
    ['cat-cupcakes', 'cat-cookies'],
  );
  assert.deepEqual(resolveCategoryFilter('', seedCategories), []);
  assert.deepEqual(resolveCategoryFilter(null, seedCategories), []);
});

test('search matches product names case-insensitively and trims input', () => {
  const results = filterAndSortProducts(seedProducts, { search: '  CHOCOLATE ' });
  assert.ok(results.length >= 5);
  results.forEach((p) => assert.match(p.name.toLowerCase(), /chocolate/));
  const noResults = filterAndSortProducts(seedProducts, { search: 'sushi' });
  assert.equal(noResults.length, 0);
});

test('category, price, rating and stock filters combine correctly', () => {
  const cupcakes = filterAndSortProducts(seedProducts, { categoryIds: ['cat-cupcakes'] });
  assert.deepEqual(cupcakes.map((p) => p.id).sort(), ['prod-chocolate-cupcake', 'prod-strawberry-cupcake']);

  const priced = filterAndSortProducts(seedProducts, { minPrice: 300, maxPrice: 450 });
  priced.forEach((p) => {
    assert.ok(p.price >= 300 && p.price <= 450);
  });
  assert.ok(priced.some((p) => p.id === 'prod-cheese-croissant'));

  const rated = filterAndSortProducts(seedProducts, { minRating: 4.8 });
  rated.forEach((p) => assert.ok(p.rating >= 4.8));
  assert.ok(!rated.some((p) => p.id === 'prod-brownie'));

  const custom = seedProducts.map((p) =>
    p.id === 'prod-red-velvet-cake'
      ? { ...p, available: false }
      : p.id === 'prod-glazed-donut'
        ? { ...p, stock: 0 }
        : p,
  );
  const inStock = filterAndSortProducts(custom, { inStockOnly: true });
  assert.ok(!inStock.some((p) => p.id === 'prod-red-velvet-cake'));
  assert.ok(!inStock.some((p) => p.id === 'prod-glazed-donut'));
  assert.equal(inStock.length, 14);

  const combined = filterAndSortProducts(seedProducts, {
    search: 'chocolate',
    categoryIds: ['cat-chocolate-cakes', 'cat-desserts'],
    minPrice: 300,
    maxPrice: 3000,
    minRating: 4.7,
    inStockOnly: true,
    sort: 'price-asc',
  });
  assert.deepEqual(combined.map((p) => p.id), ['prod-chocolate-mousse', 'prod-chocolate-fudge-cake']);
});

test('all five sort modes produce the documented order', () => {
  const featured = filterAndSortProducts(seedProducts, {});
  assert.equal(featured[0].isFeatured, true);
  for (let i = 1; i < featured.length; i += 1) {
    const a = featured[i - 1];
    const b = featured[i];
    const aRank = [Number(a.isFeatured), Number(a.isBestSeller), a.rating];
    const bRank = [Number(b.isFeatured), Number(b.isBestSeller), b.rating];
    assert.ok(
      aRank[0] > bRank[0] ||
        (aRank[0] === bRank[0] && aRank[1] > bRank[1]) ||
        (aRank[0] === bRank[0] && aRank[1] === bRank[1] && aRank[2] >= bRank[2]),
      `featured order broken at ${i}`,
    );
  }

  const newest = filterAndSortProducts(seedProducts, { sort: 'newest' });
  for (let i = 1; i < newest.length; i += 1) {
    assert.ok(newest[i - 1].createdAt >= newest[i].createdAt);
  }
  assert.equal(newest[0].id, 'prod-mini-cheesecake');

  const asc = filterAndSortProducts(seedProducts, { sort: 'price-asc' });
  for (let i = 1; i < asc.length; i += 1) assert.ok(asc[i - 1].price <= asc[i].price);
  assert.equal(asc[0].price, 180);

  const desc = filterAndSortProducts(seedProducts, { sort: 'price-desc' });
  for (let i = 1; i < desc.length; i += 1) assert.ok(desc[i - 1].price >= desc[i].price);
  assert.equal(desc[0].price, 2800);

  const rated = filterAndSortProducts(seedProducts, { sort: 'rating-desc' });
  for (let i = 1; i < rated.length; i += 1) {
    assert.ok(rated[i - 1].rating >= rated[i].rating);
    if (rated[i - 1].rating === rated[i].rating) {
      assert.ok(rated[i - 1].name.localeCompare(rated[i].name) <= 0);
    }
  }
  assert.equal(rated[0].rating, 4.9);
});

test('stock status thresholds and purchasability', () => {
  assert.equal(getProductStockStatus({ stock: 0 }), 'out_of_stock');
  assert.equal(getProductStockStatus({ stock: 1 }), 'low_stock');
  assert.equal(getProductStockStatus({ stock: 5 }), 'low_stock');
  assert.equal(getProductStockStatus({ stock: 6 }), 'in_stock');
  assert.equal(getStockStatusLabel('out_of_stock'), 'Out of Stock');
  assert.equal(getStockStatusLabel('low_stock'), 'Low Stock');
  assert.equal(getStockStatusLabel('in_stock'), 'In Stock');

  assert.equal(isProductPurchasable({ available: true, stock: 1 }), true);
  assert.equal(isProductPurchasable({ available: true, stock: 0 }), false);
  assert.equal(isProductPurchasable({ available: false, stock: 10 }), false);
  assert.equal(isProductPurchasable(null), false);
});

test('category product counts are derived', () => {
  assert.equal(getCategoryProductCount('cat-desserts', seedProducts), 3);
  assert.equal(getCategoryProductCount('cat-chocolate-cakes', seedProducts), 1);
  assert.equal(getCategoryProductCount('cat-missing', seedProducts), 0);
});

test('related products exclude self and non-purchasable items, same category first', () => {
  const redVelvet = seedProducts.find((p) => p.id === 'prod-red-velvet-cake');
  const products = seedProducts.map((p) =>
    p.id === 'prod-chocolate-fudge-cake' ? { ...p, available: false } : p,
  );
  const related = getRelatedProducts(redVelvet, products, 4);
  assert.equal(related.length, 4);
  assert.ok(!related.some((p) => p.id === redVelvet.id));
  assert.ok(!related.some((p) => p.id === 'prod-chocolate-fudge-cake'));
  related.forEach((p) => {
    assert.equal(isProductPurchasable(p), true);
  });
  // Only wedding cake is Red Velvet itself, so related starts with other high-rated products.
  assert.equal(related[0].rating, 4.9);

  const fudge = seedProducts.find((p) => p.id === 'prod-chocolate-fudge-cake');
  const relatedAll = getRelatedProducts(fudge, seedProducts, 4);
  // No other chocolate cake exists, so all are from other categories ordered by rating desc.
  for (let i = 1; i < relatedAll.length; i += 1) {
    assert.ok(relatedAll[i - 1].rating >= relatedAll[i].rating);
  }

  const cupcake = seedProducts.find((p) => p.id === 'prod-strawberry-cupcake');
  const relatedCupcakes = getRelatedProducts(cupcake, seedProducts, 4);
  assert.equal(relatedCupcakes[0].id, 'prod-chocolate-cupcake');
});

test('getShopFacets returns price bounds', () => {
  assert.deepEqual(getShopFacets(seedProducts), { minPrice: 180, maxPrice: 2800 });
  assert.deepEqual(getShopFacets([]), { minPrice: 0, maxPrice: 0 });
});
