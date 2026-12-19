import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPKR,
  getSizeAdjustment,
  computeUnitPrice,
  getDiscountPercent,
  normalizeCustomization,
  evaluateCoupon,
  computeCartPricing,
} from '../../src/utils/pricing.js';
import { seedProducts } from '../../src/data/products.js';
import { seedOffers } from '../../src/data/offers.js';

const settings = { deliveryCharge: 250 };

function findProduct(id) {
  return seedProducts.find((p) => p.id === id);
}

function item(productId, quantity = 1, customization = null) {
  return {
    key: `${productId}::${customization ? `cake-${customization.size}` : 'base'}`,
    productId,
    quantity,
    customization,
    addedAt: '2026-12-18T10:00:00.000Z',
  };
}

test('formatPKR formats whole rupees with English grouping', () => {
  assert.equal(formatPKR(2500), 'Rs. 2,500');
  assert.equal(formatPKR(3000), 'Rs. 3,000');
  assert.equal(formatPKR(0), 'Rs. 0');
  assert.equal(formatPKR(14381), 'Rs. 14,381');
  assert.equal(formatPKR(2499.6), 'Rs. 2,500');
  assert.equal(formatPKR('NaN'), 'Rs. 0');
});

test('size adjustments and unit prices follow the cake pricing rules', () => {
  assert.equal(getSizeAdjustment('Small'), 0);
  assert.equal(getSizeAdjustment('Medium'), 500);
  assert.equal(getSizeAdjustment('Large'), 1000);
  assert.equal(getSizeAdjustment('Extra'), 0);
  assert.equal(getSizeAdjustment(undefined), 0);

  const redVelvet = findProduct('prod-red-velvet-cake');
  assert.equal(computeUnitPrice(redVelvet, { size: 'Large' }), 3800);
  assert.equal(computeUnitPrice(redVelvet, { size: 'Small' }), 2800);
  assert.equal(computeUnitPrice(redVelvet, { size: 'Medium' }), 3300);
  assert.equal(computeUnitPrice(redVelvet, null), 2800);
  assert.equal(computeUnitPrice(findProduct('prod-brownie'), { size: 'Large' }), 300);
});

test('getDiscountPercent rounds and rejects invalid discounts', () => {
  assert.equal(getDiscountPercent(2800, 2500), 11);
  assert.equal(getDiscountPercent(700, 600), 14);
  assert.equal(getDiscountPercent(null, 500), 0);
  assert.equal(getDiscountPercent(500, 500), 0);
  assert.equal(getDiscountPercent(400, 500), 0);
});

test('normalizeCustomization applies defaults and validates all fields', () => {
  const defaults = normalizeCustomization(undefined);
  assert.equal(defaults.ok, true);
  assert.deepEqual(defaults.customization, {
    size: 'Small',
    flavor: 'Chocolate',
    cream: 'Chocolate',
    message: '',
    specialInstructions: '',
  });

  const partial = normalizeCustomization({ size: 'Large', flavor: 'Vanilla' });
  assert.equal(partial.ok, true);
  assert.equal(partial.customization.size, 'Large');
  assert.equal(partial.customization.flavor, 'Vanilla');
  assert.equal(partial.customization.cream, 'Chocolate');

  assert.equal(normalizeCustomization({ size: 'Giant' }).ok, false);
  assert.equal(normalizeCustomization({ flavor: 'Mango' }).ok, false);
  assert.equal(normalizeCustomization({ cream: 'Custard' }).ok, false);
  assert.equal(normalizeCustomization({ message: 'x'.repeat(81) }).ok, false);
  assert.equal(normalizeCustomization({ message: 'x'.repeat(80) }).ok, true);
  assert.equal(normalizeCustomization({ specialInstructions: 'x'.repeat(301) }).ok, false);
  assert.equal(normalizeCustomization({ specialInstructions: 'x'.repeat(300) }).ok, true);
  assert.equal(normalizeCustomization('invalid').ok, false);
});

test('empty cart pricing has zero totals, no coupon and blocks checkout', () => {
  const pricing = computeCartPricing({
    items: [],
    products: seedProducts,
    offers: seedOffers,
    settings,
    couponCode: null,
    today: '2026-12-18',
  });
  assert.equal(pricing.subtotal, 0);
  assert.equal(pricing.discount, 0);
  assert.equal(pricing.deliveryCharge, 0);
  assert.equal(pricing.grandTotal, 0);
  assert.equal(pricing.itemCount, 0);
  assert.equal(pricing.couponStatus, 'none');
  assert.equal(pricing.checkoutAllowed, false);
  assert.ok(pricing.invalidReasons.length >= 1);
});

test('worked pricing examples from the data model', () => {
  const p2999 = { id: 'p2999', name: 'Test 2999', price: 2999, stock: 5, available: true };
  const p3000 = { id: 'p3000', name: 'Test 3000', price: 3000, stock: 5, available: true };

  const below = computeCartPricing({
    items: [item('p2999', 1)],
    products: [p2999],
    offers: seedOffers,
    settings,
    couponCode: null,
    today: '2026-12-18',
  });
  assert.equal(below.subtotal, 2999);
  assert.equal(below.deliveryCharge, 250);
  assert.equal(below.grandTotal, 3249);

  const atThreshold = computeCartPricing({
    items: [item('p3000', 1)],
    products: [p3000],
    offers: seedOffers,
    settings,
    couponCode: null,
    today: '2026-12-18',
  });
  assert.equal(atThreshold.subtotal, 3000);
  assert.equal(atThreshold.deliveryCharge, 0);
  assert.equal(atThreshold.grandTotal, 3000);

  // 1800 with BAKERY15 -> discount 270, delivery 250, grand total 1780
  const pastryOrder = computeCartPricing({
    items: [item('prod-cheese-croissant', 2), item('prod-glazed-donut', 4)],
    products: seedProducts,
    offers: seedOffers,
    settings,
    couponCode: 'BAKERY15',
    today: '2026-12-18',
  });
  assert.equal(pastryOrder.subtotal, 1800);
  assert.equal(pastryOrder.discount, 270);
  assert.equal(pastryOrder.deliveryCharge, 250);
  assert.equal(pastryOrder.grandTotal, 1780);
  assert.equal(pastryOrder.appliedOffer.code, 'BAKERY15');
  assert.equal(pastryOrder.couponStatus, 'valid');

  // 4300 with SWEET10 -> discount 430, delivery 0, grand total 3870
  const cakeOrder = computeCartPricing({
    items: [
      item('prod-red-velvet-cake', 1, normalizeCustomization({ size: 'Large' }).customization),
      item('prod-butter-cookies', 1),
    ],
    products: seedProducts,
    offers: seedOffers,
    settings,
    couponCode: 'sweet10',
    today: '2026-12-18',
  });
  assert.equal(cakeOrder.subtotal, 4300);
  assert.equal(cakeOrder.discount, 430);
  assert.equal(cakeOrder.deliveryCharge, 0);
  assert.equal(cakeOrder.grandTotal, 3870);
  assert.equal(cakeOrder.appliedOffer.code, 'SWEET10');
});

test('free delivery threshold is evaluated on merchandise subtotal before discount', () => {
  const pricing = computeCartPricing({
    items: [item('prod-red-velvet-cake', 1, normalizeCustomization({ size: 'Large' }).customization)],
    products: seedProducts,
    offers: seedOffers,
    settings,
    couponCode: 'SWEET10',
    today: '2026-12-18',
  });
  assert.equal(pricing.subtotal, 3800);
  assert.ok(pricing.subtotal < 4300);
  assert.equal(pricing.discount, 380);
  // 3800 subtotal alone is >= 3000, so delivery is free; also verify a 3000 subtotal case below.
  assert.equal(pricing.deliveryCharge, 0);
  assert.equal(pricing.grandTotal, 3420);

  const exact = computeCartPricing({
    items: [item('p3000', 1)],
    products: [{ id: 'p3000', name: 'Test 3000', price: 3000, stock: 5, available: true }],
    offers: seedOffers,
    settings,
    couponCode: 'SWEET10',
    today: '2026-12-18',
  });
  assert.equal(exact.subtotal, 3000);
  assert.equal(exact.discount, 300);
  assert.equal(exact.deliveryCharge, 0);
  assert.equal(exact.grandTotal, 2700);
});

test('coupon evaluation handles invalid, disabled, expired and valid offers', () => {
  const offers = [
    { id: 'o1', code: 'VALID10', name: 'Valid', discountPercent: 10, enabled: true, expiresAt: null },
    { id: 'o2', code: 'OFF10', name: 'Off', discountPercent: 10, enabled: false, expiresAt: null },
    { id: 'o3', code: 'OLD10', name: 'Old', discountPercent: 10, enabled: true, expiresAt: '2026-01-01' },
    { id: 'o4', code: 'TODAY10', name: 'Today', discountPercent: 10, enabled: true, expiresAt: '2026-12-18' },
  ];
  assert.equal(evaluateCoupon(null, offers).status, 'none');
  assert.equal(evaluateCoupon('', offers).status, 'none');
  assert.equal(evaluateCoupon('NOPE', offers).status, 'invalid');
  assert.equal(evaluateCoupon('OFF10', offers).status, 'disabled');
  assert.match(evaluateCoupon('OFF10', offers).error, /disabled/i);
  assert.equal(evaluateCoupon('OLD10', offers, '2026-12-18').status, 'expired');
  assert.match(evaluateCoupon('OLD10', offers, '2026-12-18').error, /expired/i);
  // Expiry date is inclusive through the end of that local day.
  assert.equal(evaluateCoupon('TODAY10', offers, '2026-12-18').status, 'valid');
  assert.equal(evaluateCoupon('valid10', offers, '2026-12-18').status, 'valid');

  const disabledPricing = computeCartPricing({
    items: [item('prod-brownie', 2)],
    products: seedProducts,
    offers: [{ ...seedOffers[0], enabled: false }],
    settings,
    couponCode: 'SWEET10',
    today: '2026-12-18',
  });
  assert.equal(disabledPricing.couponStatus, 'disabled');
  assert.equal(disabledPricing.discount, 0);
  assert.equal(disabledPricing.grandTotal, 850);
  assert.equal(disabledPricing.checkoutAllowed, false);
  assert.ok(disabledPricing.invalidReasons.some((r) => /disabled/i.test(r)));

  const expiredPricing = computeCartPricing({
    items: [item('prod-brownie', 2)],
    products: seedProducts,
    offers: [{ ...seedOffers[0], expiresAt: '2026-01-01' }],
    settings,
    couponCode: 'SWEET10',
    today: '2026-12-18',
  });
  assert.equal(expiredPricing.couponStatus, 'expired');
  assert.equal(expiredPricing.discount, 0);
  assert.equal(expiredPricing.checkoutAllowed, false);
});

test('invalid cart lines are flagged, excluded from totals and block checkout', () => {
  const pricing = computeCartPricing({
    items: [
      item('prod-brownie', 2),
      item('prod-deleted', 1),
      item('prod-glazed-donut', 1),
      item('prod-cheese-croissant', 1),
    ],
    products: [
      ...seedProducts.map((p) =>
        p.id === 'prod-glazed-donut' ? { ...p, available: false } : p,
      ).map((p) => (p.id === 'prod-cheese-croissant' ? { ...p, stock: 0 } : p)),
    ],
    offers: seedOffers,
    settings,
    couponCode: null,
    today: '2026-12-18',
  });
  assert.equal(pricing.lines.length, 4);
  const byId = Object.fromEntries(pricing.lines.map((l) => [l.productId, l]));
  assert.equal(byId['prod-brownie'].valid, true);
  assert.equal(byId['prod-deleted'].valid, false);
  assert.equal(byId['prod-deleted'].issue, 'Product no longer available');
  assert.equal(byId['prod-deleted'].product, null);
  assert.equal(byId['prod-deleted'].lineTotal, 0);
  assert.equal(byId['prod-glazed-donut'].valid, false);
  assert.equal(byId['prod-glazed-donut'].issue, 'Out of stock');
  assert.equal(byId['prod-glazed-donut'].lineTotal, 0);
  assert.equal(byId['prod-cheese-croissant'].valid, false);
  assert.equal(byId['prod-cheese-croissant'].issue, 'Out of stock');

  assert.equal(pricing.subtotal, 600);
  assert.equal(pricing.itemCount, 2);
  assert.equal(pricing.deliveryCharge, 250);
  assert.equal(pricing.grandTotal, 850);
  assert.equal(pricing.checkoutAllowed, false);
  assert.equal(pricing.invalidReasons.length, 3);
});

test('line totals, quantities and discounts for mixed carts', () => {
  const pricing = computeCartPricing({
    items: [
      item('prod-chocolate-fudge-cake', 1, normalizeCustomization({ size: 'Medium', message: 'Hi' }).customization),
      item('prod-strawberry-cupcake', 2),
    ],
    products: seedProducts,
    offers: seedOffers,
    settings,
    couponCode: 'WELCOME5',
    today: '2026-12-18',
  });
  assert.equal(pricing.lines[0].unitPrice, 3000);
  assert.equal(pricing.lines[0].lineTotal, 3000);
  assert.equal(pricing.lines[1].lineTotal, 700);
  assert.equal(pricing.subtotal, 3700);
  assert.equal(pricing.discount, 185);
  assert.equal(pricing.deliveryCharge, 0);
  assert.equal(pricing.grandTotal, 3515);
  assert.equal(pricing.itemCount, 3);
  assert.equal(pricing.checkoutAllowed, true);
});
