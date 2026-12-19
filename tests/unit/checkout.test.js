import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCartPricing, evaluateCoupon, computeUnitPrice } from '../../src/utils/pricing.js';
import { validateCheckoutForm, validateOrder, validateCart } from '../../src/utils/validation.js';
import { generateOrderId, getCustomerOrders } from '../../src/utils/orders.js';
import { seedProducts } from '../../src/data/products.js';
import { seedOffers } from '../../src/data/offers.js';
import { seedOrders } from '../../src/data/orders.js';

const settings = { deliveryCharge: 250 };
const TODAY = '2026-12-18';
const product = (id) => seedProducts.find((p) => p.id === id);

function line(productId, quantity = 1, customization = null) {
  return {
    key: `${productId}::${customization ? `cake-${customization.size}` : 'base'}`,
    productId,
    quantity,
    customization,
    addedAt: '2026-12-18T10:00:00.000Z',
  };
}

function price(items, { couponCode = null, today = TODAY, settingsOverride = settings } = {}) {
  return computeCartPricing({
    items,
    products: seedProducts,
    offers: seedOffers,
    settings: settingsOverride,
    couponCode,
    today,
  });
}

test('empty cart blocks checkout and reports why', () => {
  const result = price([]);
  assert.equal(result.checkoutAllowed, false);
  assert.equal(result.subtotal, 0);
  assert.equal(result.discount, 0);
  assert.equal(result.deliveryCharge, 0);
  assert.equal(result.grandTotal, 0);
  assert.ok(result.invalidReasons[0].includes('Your cart is empty'));
});

test('delivery is free at or above Rs. 3,000 before discount and charged below it', () => {
  // 2500 + 300 = 2800 → below threshold → Rs. 250 delivery.
  const below = price([line('prod-chocolate-fudge-cake'), line('prod-brownie')]);
  assert.equal(below.subtotal, 2800);
  assert.equal(below.deliveryCharge, 250);
  assert.equal(below.grandTotal, 3050);
  assert.equal(below.checkoutAllowed, true);

  // Exactly 3000 → free delivery.
  const exact = price([line('prod-chocolate-fudge-cake'), line('prod-butter-cookies')]);
  assert.equal(exact.subtotal, 3000);
  assert.equal(exact.deliveryCharge, 0);
  assert.equal(exact.grandTotal, 3000);

  // Delivery charge comes from settings and is still waived above the threshold.
  const customCharge = price([line('prod-brownie')], { settingsOverride: { deliveryCharge: 400 } });
  assert.equal(customCharge.subtotal, 300);
  assert.equal(customCharge.deliveryCharge, 400);
  assert.equal(customCharge.grandTotal, 700);

  // Discount does not lower the subtotal used for the free-delivery threshold.
  const discounted = price(
    [line('prod-chocolate-fudge-cake'), line('prod-brownie')],
    { couponCode: 'SWEET10' },
  );
  assert.equal(discounted.subtotal, 2800);
  assert.equal(discounted.discount, 280);
  assert.equal(discounted.deliveryCharge, 250);
  assert.equal(discounted.grandTotal, 2800 - 280 + 250);
});

test('coupon discounts apply to merchandise subtotal and only one coupon can be active', () => {
  const items = [line('prod-chocolate-chip-cookies', 5)]; // 3000
  const sweet = price(items, { couponCode: 'SWEET10' });
  assert.equal(sweet.discount, 300);
  assert.equal(sweet.deliveryCharge, 0);
  assert.equal(sweet.grandTotal, 2700);
  assert.equal(sweet.appliedOffer.code, 'SWEET10');

  const bakery = price(items, { couponCode: 'BAKERY15' });
  assert.equal(bakery.discount, 450);
  assert.equal(bakery.grandTotal, 2550);

  const welcome = price(items, { couponCode: 'WELCOME5' });
  assert.equal(welcome.discount, 150);
  assert.equal(welcome.grandTotal, 2850);

  // Codes are trimmed/case-insensitive, and only the single applied code is used.
  const lower = price(items, { couponCode: '  bakery15 ' });
  assert.equal(lower.discount, 450);
  assert.equal(lower.appliedOffer.code, 'BAKERY15');
});

test('invalid, disabled and expired coupons are rejected and block checkout', () => {
  const items = [line('prod-brownie', 2)];

  const unknown = price(items, { couponCode: 'NOPE10' });
  assert.equal(unknown.appliedOffer, null);
  assert.equal(unknown.discount, 0);
  assert.equal(unknown.couponStatus, 'invalid');
  assert.equal(unknown.checkoutAllowed, false);
  assert.ok(unknown.invalidReasons.some((r) => r.includes('Invalid coupon code')));

  assert.equal(evaluateCoupon('', seedOffers, TODAY).status, 'none');
  assert.equal(evaluateCoupon('SWEET10', seedOffers, TODAY).status, 'valid');

  const disabledOffers = seedOffers.map((o) =>
    o.code === 'SWEET10' ? { ...o, enabled: false } : o,
  );
  const disabled = computeCartPricing({
    items,
    products: seedProducts,
    offers: disabledOffers,
    settings,
    couponCode: 'SWEET10',
    today: TODAY,
  });
  assert.equal(disabled.couponStatus, 'disabled');
  assert.equal(disabled.discount, 0);
  assert.equal(disabled.checkoutAllowed, false);

  const expired = computeCartPricing({
    items,
    products: seedProducts,
    offers: [{ ...seedOffers[0], expiresAt: '2026-12-17' }],
    settings,
    couponCode: 'SWEET10',
    today: TODAY,
  });
  assert.equal(expired.couponStatus, 'expired');
  assert.equal(expired.appliedOffer, null);
  assert.equal(expired.checkoutAllowed, false);
});

test('unavailable, out-of-stock and removed products invalidate their lines and block checkout', () => {
  const modified = seedProducts.map((p) =>
    p.id === 'prod-brownie'
      ? { ...p, available: false }
      : p.id === 'prod-glazed-donut'
        ? { ...p, stock: 0 }
        : p,
  );
  const result = computeCartPricing({
    items: [
      line('prod-brownie'),
      line('prod-glazed-donut'),
      line('prod-removed-product'),
      line('prod-chocolate-chip-cookies'),
    ],
    products: modified,
    offers: seedOffers,
    settings,
    today: TODAY,
  });
  assert.equal(result.checkoutAllowed, false);
  assert.equal(result.lines.filter((l) => !l.valid).length, 3);
  assert.equal(result.invalidReasons.length, 3);
  // Only the valid line contributes to totals.
  assert.equal(result.subtotal, 600);
});

test('customizable cakes add size adjustments to unit price and totals', () => {
  const cake = product('prod-chocolate-fudge-cake');
  assert.equal(cake.customizable, true);
  assert.equal(computeUnitPrice(cake, { size: 'Small' }), 2500);
  assert.equal(computeUnitPrice(cake, { size: 'Medium' }), 3000);
  assert.equal(computeUnitPrice(cake, { size: 'Large' }), 3500);

  const medium = price([line(cake.id, 1, { size: 'Medium' })], { couponCode: 'BAKERY15' });
  assert.equal(medium.subtotal, 3000);
  assert.equal(medium.discount, 450);
  assert.equal(medium.deliveryCharge, 0);
  assert.equal(medium.grandTotal, 2550);

  // Non-customizable products ignore size adjustments.
  const cupcake = product('prod-strawberry-cupcake');
  assert.equal(cupcake.customizable, false);
  assert.equal(computeUnitPrice(cupcake, { size: 'Large' }), 350);
});

test('checkout form requires valid contact, delivery details and Cash on Delivery', () => {
  const valid = {
    fullName: 'Ayesha Khan',
    email: 'ayesha@example.com',
    phone: '+92 321 2345678',
    address: '45 Garden Block, Gulberg II',
    city: 'Lahore',
    postalCode: '54660',
    deliveryDate: '2026-12-20',
    deliveryTime: '12:00 PM - 02:00 PM',
    notes: 'Ring the bell',
    paymentMethod: 'Cash on Delivery',
  };
  assert.equal(validateCheckoutForm(valid, TODAY).valid, true);

  const empty = validateCheckoutForm({}, TODAY);
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.fullName);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.phone);
  assert.ok(empty.errors.address);
  assert.ok(empty.errors.city);
  assert.ok(empty.errors.postalCode);
  assert.ok(empty.errors.deliveryDate);
  assert.ok(empty.errors.deliveryTime);
  assert.ok(empty.errors.paymentMethod);

  const bad = validateCheckoutForm(
    {
      ...valid,
      email: 'nope',
      phone: '123',
      postalCode: '12ab',
      deliveryDate: '2026-12-17',
      deliveryTime: 'midnight',
      notes: 'x'.repeat(301),
      paymentMethod: 'Online Payment',
    },
    TODAY,
  );
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.postalCode);
  assert.ok(bad.errors.deliveryDate);
  assert.ok(bad.errors.deliveryTime);
  assert.ok(bad.errors.notes);
  assert.equal(
    bad.errors.paymentMethod,
    'Online Payment is unavailable in this demo. Please use Cash on Delivery.',
  );
});

test('validateCart accepts well-formed carts and rejects malformed ones', () => {
  const good = {
    items: [line('prod-brownie', 2)],
    couponCode: 'SWEET10',
    updatedAt: '2026-12-18T10:00:00.000Z',
  };
  assert.equal(validateCart(good), true);
  assert.equal(validateCart({ ...good, couponCode: null }), true);
  assert.equal(validateCart({ ...good, items: [] }), true);
  assert.equal(validateCart({ ...good, items: [{ ...line('prod-brownie'), quantity: 0 }] }), false);
  assert.equal(validateCart({ ...good, items: [line('prod-brownie'), line('prod-brownie')] }), false);
  assert.equal(validateCart({ ...good, couponCode: '' }), false);
  assert.equal(validateCart(null), false);
});

test('generateOrderId produces unique SC-YYMMDD-XXXX IDs and avoids existing IDs', () => {
  const now = new Date(2026, 11, 18, 12, 0, 0); // local 2026-12-18
  const pattern = /^SC-\d{6}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/;

  const first = generateOrderId([], () => 0, now);
  assert.equal(first, 'SC-261218-AAAA');
  assert.match(first, pattern);

  // Sequence: first attempt repeats existing 'AAAA', second attempt yields 'BBBB'.
  const values = [0, 0, 0, 0, 1 / 32, 1 / 32, 1 / 32, 1 / 32];
  let i = 0;
  const second = generateOrderId([first], () => values[i++], now);
  assert.equal(second, 'SC-261218-BBBB');
  assert.notEqual(second, first);

  // Realistic random generation never collides with the seeded demo order IDs.
  const existing = seedOrders.map((o) => o.id);
  const generated = new Set();
  for (let n = 0; n < 200; n += 1) {
    const id = generateOrderId([...existing, ...generated], Math.random, now);
    assert.match(id, pattern);
    assert.equal(existing.includes(id), false);
    assert.equal(generated.has(id), false);
    generated.add(id);
  }
});

test('guest orders are unlinked; signed-in orders carry customerId and validate as orders', () => {
  const base = seedOrders[0];
  assert.equal(validateOrder(base), true);

  const guest = { ...base, customerId: null };
  assert.equal(validateOrder(guest), true);
  assert.equal(guest.customerId, null);

  const linked = { ...base, customerId: 'usr-cust-ayesha' };
  assert.equal(validateOrder(linked), true);
  assert.equal(validateOrder({ ...base, customerId: '' }), false);

  // Guest orders never appear in any customer's order history.
  assert.deepEqual(getCustomerOrders('usr-cust-ayesha', [guest]), []);
  assert.deepEqual(getCustomerOrders('usr-cust-ayesha', [linked]).map((o) => o.id), [base.id]);
});
