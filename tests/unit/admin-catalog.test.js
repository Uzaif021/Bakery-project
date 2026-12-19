import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateProductForm,
  validateCategoryForm,
  validateOfferForm,
  validateProduct,
  validateCategory,
  validateOffer,
  validateImageDataUrl,
} from '../../src/utils/validation.js';
import { validateImageFile } from '../../src/utils/image.js';
import { getCategoryProductCount, getCategoryProductCount as countProducts } from '../../src/utils/catalog.js';
import { validateCoupon, getActiveOffer, isOfferExpired } from '../../src/utils/orders.js';
import {
  CAKE_CATEGORY_IDS,
  IMAGE_ALLOWED_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE,
  MAX_PRODUCT_IMAGES,
  MIN_PRODUCT_IMAGES,
} from '../../src/utils/constants.js';
import { seedProducts } from '../../src/data/products.js';
import { seedCategories } from '../../src/data/categories.js';
import { seedOffers } from '../../src/data/offers.js';

const validProductInput = (overrides = {}) => ({
  name: 'Lemon Drizzle Cake',
  description: 'A zesty lemon sponge finished with a sweet citrus drizzle.',
  price: 2400,
  previousPrice: 2700,
  categoryId: 'cat-birthday-cakes',
  images: ['/assets/images/products/chocolate-fudge-cake.svg'],
  rating: 4.6,
  stock: 8,
  available: true,
  customizable: true,
  isFeatured: false,
  isBestSeller: false,
  ...overrides,
});

test('product form accepts a valid product and enforces required fields, price and stock rules', () => {
  const ok = validateProductForm(validProductInput(), seedCategories);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});

  const empty = validateProductForm({}, seedCategories);
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.description);
  assert.ok(empty.errors.price);
  assert.ok(empty.errors.categoryId);
  assert.ok(empty.errors.images);
  assert.ok(empty.errors.rating);
  assert.ok(empty.errors.stock);

  const badPrice = validateProductForm(
    validProductInput({ price: 0, previousPrice: null }),
    seedCategories,
  );
  assert.equal(badPrice.valid, false);
  assert.ok(badPrice.errors.price);

  const fractionalPrice = validateProductForm(validProductInput({ price: 199.5 }), seedCategories);
  assert.equal(fractionalPrice.valid, false);
  assert.ok(fractionalPrice.errors.price);

  const badPrevious = validateProductForm(validProductInput({ previousPrice: 2400 }), seedCategories);
  assert.equal(badPrevious.valid, false);
  assert.equal(badPrevious.errors.previousPrice, 'Previous price must be greater than the current price.');

  const lowerPrevious = validateProductForm(validProductInput({ previousPrice: 2000 }), seedCategories);
  assert.equal(lowerPrevious.errors.previousPrice, 'Previous price must be greater than the current price.');

  const noPrevious = validateProductForm(validProductInput({ previousPrice: '' }), seedCategories);
  assert.equal(noPrevious.valid, true);

  const negativeStock = validateProductForm(validProductInput({ stock: -1 }), seedCategories);
  assert.equal(negativeStock.valid, false);
  assert.ok(negativeStock.errors.stock);
  const zeroStock = validateProductForm(validProductInput({ stock: 0 }), seedCategories);
  assert.equal(zeroStock.valid, true);
  const tooMuchStock = validateProductForm(validProductInput({ stock: 100001 }), seedCategories);
  assert.equal(tooMuchStock.valid, false);

  const badRating = validateProductForm(validProductInput({ rating: 5.2 }), seedCategories);
  assert.equal(badRating.valid, false);
  assert.ok(badRating.errors.rating);
  const twoDecimals = validateProductForm(validProductInput({ rating: 4.55 }), seedCategories);
  assert.equal(twoDecimals.valid, false);
  assert.ok(twoDecimals.errors.rating);
  const zeroRating = validateProductForm(validProductInput({ rating: 0 }), seedCategories);
  assert.equal(zeroRating.valid, true);
});

test('product category must exist and customization is limited to cake categories', () => {
  const unknown = validateProductForm(validProductInput({ categoryId: 'cat-does-not-exist' }), seedCategories);
  assert.equal(unknown.valid, false);
  assert.equal(unknown.errors.categoryId, 'Please choose a valid category.');

  const nonCake = validateProductForm(
    validProductInput({ categoryId: 'cat-cupcakes', customizable: true }),
    seedCategories,
  );
  assert.equal(nonCake.valid, false);
  assert.equal(nonCake.errors.customizable, 'Customization is only available for cake categories.');

  const bread = validateProductForm(
    validProductInput({ categoryId: 'cat-fresh-bread', customizable: false }),
    seedCategories,
  );
  assert.equal(bread.valid, true);

  CAKE_CATEGORY_IDS.forEach((categoryId) => {
    const cake = validateProductForm(
      validProductInput({ categoryId, customizable: true }),
      seedCategories,
    );
    assert.equal(cake.valid, true, `${categoryId} should allow customization`);
  });
});

test('product image constraints cover count, data URL format, MIME types and file size', () => {
  assert.equal(MIN_PRODUCT_IMAGES, 1);
  assert.equal(MAX_PRODUCT_IMAGES, 4);

  const noImages = validateProductForm(validProductInput({ images: [] }), seedCategories);
  assert.equal(noImages.valid, false);
  assert.equal(noImages.errors.images, 'At least one product image is required.');

  const tooMany = validateProductForm(
    validProductInput({ images: Array.from({ length: MAX_PRODUCT_IMAGES + 1 }, () => '/assets/images/placeholder.svg') }),
    seedCategories,
  );
  assert.equal(tooMany.valid, false);
  assert.match(tooMany.errors.images, /at most 4 images/);

  const badImage = validateProductForm(
    validProductInput({ images: ['/assets/images/ok.svg', 'https://example.com/pic.png'] }),
    seedCategories,
  );
  assert.equal(badImage.valid, false);
  assert.match(badImage.errors.images, /Image 2:/);

  assert.equal(validateImageDataUrl('/assets/images/products/brownie.svg'), '');
  assert.equal(validateImageDataUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), '');
  assert.notEqual(validateImageDataUrl('javascript:alert(1)'), '');
  assert.notEqual(validateImageDataUrl(''), '');

  // Browser-side upload validation.
  assert.equal(validateImageFile(null), 'No file selected.');
  IMAGE_ALLOWED_MIME_TYPES.forEach((type) => {
    assert.equal(validateImageFile({ type, size: 1024 }), '', `${type} should be accepted`);
  });
  assert.match(validateImageFile({ type: 'application/pdf', size: 1024 }), /Unsupported file type/);
  assert.match(
    validateImageFile({ type: 'image/png', size: MAX_IMAGE_FILE_SIZE + 1 }),
    /too large/,
  );
  assert.match(validateImageFile({ type: 'image/png', size: 0 }), /empty/);
  assert.equal(validateImageFile({ type: 'image/webp', size: MAX_IMAGE_FILE_SIZE }), '');

  // Schema validator agrees with the form rules.
  assert.equal(
    validateProduct({
      id: 'prod-test',
      sku: 'SC-099',
      name: 'Test Product',
      description: 'A sufficiently long description for validation.',
      price: 500,
      previousPrice: null,
      categoryId: 'cat-cupcakes',
      images: ['/assets/images/placeholder.svg'],
      rating: 4.2,
      stock: 3,
      available: true,
      customizable: false,
      isFeatured: false,
      isBestSeller: false,
      createdAt: '2026-12-18T10:00:00.000Z',
      updatedAt: '2026-12-18T10:00:00.000Z',
    }),
    true,
  );
  assert.equal(
    validateProduct({
      id: 'prod-test',
      sku: 'SC-099',
      name: 'Test Product',
      description: 'A sufficiently long description for validation.',
      price: 500,
      previousPrice: null,
      categoryId: 'cat-cupcakes',
      images: [],
      rating: 4.2,
      stock: 3,
      available: true,
      customizable: false,
      isFeatured: false,
      isBestSeller: false,
      createdAt: '2026-12-18T10:00:00.000Z',
      updatedAt: '2026-12-18T10:00:00.000Z',
    }),
    false,
  );
  assert.equal(validateProduct(seedProducts[0]), true);
});

test('category form validates names, descriptions and duplicate names case-insensitively', () => {
  const ok = validateCategoryForm({ name: 'Brownies', description: 'Fudgy squares in every size.' }, seedCategories);
  assert.equal(ok.valid, true);

  const duplicate = validateCategoryForm(
    { name: '  CUPCAKES ', description: 'Double the cupcakes.' },
    seedCategories,
  );
  assert.equal(duplicate.valid, false);
  assert.equal(duplicate.errors.name, 'A category with this name already exists.');

  // Editing the same category keeps its own name valid.
  const existing = seedCategories.find((c) => c.name === 'Cupcakes');
  const selfEdit = validateCategoryForm(
    { name: existing.name, description: 'Updated cupcake description.' },
    seedCategories,
    existing.id,
  );
  assert.equal(selfEdit.valid, true);

  const empty = validateCategoryForm({}, seedCategories);
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.description);

  const shortDesc = validateCategoryForm({ name: 'Brownies', description: 'abc' }, seedCategories);
  assert.equal(shortDesc.valid, false);
  assert.ok(shortDesc.errors.description);

  assert.equal(validateCategory(seedCategories[0]), true);
  assert.equal(validateCategory({ ...seedCategories[0], name: '' }), false);
});

test('category deletion guard uses product counts so categories with products are protected', () => {
  // Seeded categories all have at least one product.
  seedCategories.forEach((category) => {
    assert.ok(
      getCategoryProductCount(category.id, seedProducts) > 0,
      `${category.name} should have products in the seed`,
    );
  });

  const emptyCategory = { id: 'cat-brownies', name: 'Brownies', description: 'Fudgy squares.' };
  assert.equal(countProducts(emptyCategory.id, seedProducts), 0);

  // Mirrors DataContext.deleteCategory: deletion is blocked while any product references the category.
  const canDelete = (categoryId, products) => !products.some((p) => p.categoryId === categoryId);
  assert.equal(canDelete('cat-cupcakes', seedProducts), false);
  assert.equal(canDelete(emptyCategory.id, seedProducts), true);
  const withProduct = [...seedProducts, { ...seedProducts[0], id: 'prod-custom', categoryId: emptyCategory.id }];
  assert.equal(canDelete(emptyCategory.id, withProduct), false);
});

test('offer form validates unique codes, discount range, description and expiry dates', () => {
  const valid = {
    code: 'sweet20',
    name: 'Sweet Twenty',
    description: 'Save twenty percent on your next order.',
    discountPercent: 20,
    expiresAt: '2027-01-31',
    enabled: true,
  };
  const ok = validateOfferForm(valid, seedOffers);
  assert.equal(ok.valid, true);

  const duplicate = validateOfferForm({ ...valid, code: 'sweet10' }, seedOffers);
  assert.equal(duplicate.valid, false);
  assert.equal(duplicate.errors.code, 'This coupon code already exists.');

  const selfEdit = validateOfferForm({ ...valid, code: 'SWEET10' }, seedOffers, 'offer-sweet10');
  assert.equal(selfEdit.valid, true);

  const badCode = validateOfferForm({ ...valid, code: 'A!' }, seedOffers);
  assert.equal(badCode.valid, false);
  assert.ok(badCode.errors.code);
  const tooLongCode = validateOfferForm({ ...valid, code: 'A'.repeat(21) }, seedOffers);
  assert.equal(tooLongCode.valid, false);
  assert.ok(tooLongCode.errors.code);

  const badDiscount = validateOfferForm({ ...valid, discountPercent: 0 }, seedOffers);
  assert.equal(badDiscount.valid, false);
  assert.ok(badDiscount.errors.discountPercent);
  const overDiscount = validateOfferForm({ ...valid, discountPercent: 101 }, seedOffers);
  assert.equal(overDiscount.valid, false);
  const fractionalDiscount = validateOfferForm({ ...valid, discountPercent: 12.5 }, seedOffers);
  assert.equal(fractionalDiscount.valid, false);

  const badExpiry = validateOfferForm({ ...valid, expiresAt: '2027-02-30' }, seedOffers);
  assert.equal(badExpiry.valid, false);
  assert.ok(badExpiry.errors.expiresAt);
  const noExpiry = validateOfferForm({ ...valid, expiresAt: '' }, seedOffers);
  assert.equal(noExpiry.valid, true);

  assert.equal(validateOffer(seedOffers[0]), true);
  assert.equal(validateOffer({ ...seedOffers[0], discountPercent: 0 }), false);
  assert.equal(validateOffer({ ...seedOffers[0], code: 'bad code!' }), false);
});

test('offer redeemability depends on enabled state, expiry date and exact coupon code', () => {
  const TODAY = '2026-12-18';

  // Seeded offers are enabled, non-expired and redeemable.
  const active = getActiveOffer(seedOffers, TODAY);
  assert.equal(active.code, 'SWEET10');
  ['SWEET10', 'BAKERY15', 'WELCOME5'].forEach((code) => {
    const result = validateCoupon(code, seedOffers, 3000, TODAY);
    assert.equal(result.ok, true, `${code} should be redeemable`);
    assert.equal(result.offer.code, code);
  });
  assert.equal(validateCoupon('  sweet10 ', seedOffers, 3000, TODAY).ok, true);
  assert.equal(validateCoupon('', seedOffers, 3000, TODAY).ok, false);
  assert.equal(validateCoupon('SWEET10', seedOffers, 0, TODAY).ok, false);
  assert.equal(validateCoupon('DOESNOTEXIST', seedOffers, 3000, TODAY).error, 'Invalid coupon code.');

  const disabledOffer = { ...seedOffers[0], enabled: false };
  assert.equal(validateCoupon('SWEET10', [disabledOffer], 3000, TODAY).error, 'This coupon is disabled.');
  assert.equal(getActiveOffer([disabledOffer], TODAY), null);

  const expiredOffer = { ...seedOffers[0], expiresAt: '2026-12-17' };
  assert.equal(isOfferExpired(expiredOffer, TODAY), true);
  assert.equal(isOfferExpired(expiredOffer, '2026-12-17'), false);
  assert.equal(isOfferExpired({ ...seedOffers[0], expiresAt: null }, TODAY), false);
  assert.equal(validateCoupon('SWEET10', [expiredOffer], 3000, TODAY).error, 'This coupon has expired.');
  assert.equal(getActiveOffer([expiredOffer], TODAY), null);
});
