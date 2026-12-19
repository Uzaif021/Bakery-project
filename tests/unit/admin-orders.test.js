import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isTerminalStatus,
  getAllowedNextStatuses,
  getOrderById,
  getCustomerOrders,
  getCustomerStats,
  getProductSalesQuantity,
  getTopSellingProducts,
  getDashboardMetrics,
} from '../../src/utils/orders.js';
import {
  validateOrder,
  validateReview,
  validateSettingsForm,
  validateSettings,
} from '../../src/utils/validation.js';
import { computeCartPricing } from '../../src/utils/pricing.js';
import { ORDER_STATUSES, TERMINAL_ORDER_STATUSES, FREE_DELIVERY_THRESHOLD } from '../../src/utils/constants.js';
import { seedOrders } from '../../src/data/orders.js';
import { seedProducts } from '../../src/data/products.js';
import { seedUsers } from '../../src/data/users.js';
import { seedReviews } from '../../src/data/reviews.js';
import { seedSettings } from '../../src/data/settings.js';
import { sampleSales } from '../../src/data/sales.js';

const customers = seedUsers.filter((u) => u.role === 'customer');

test('Delivered and Cancelled are terminal; other statuses can move to any different status', () => {
  TERMINAL_ORDER_STATUSES.forEach((status) => {
    assert.equal(isTerminalStatus(status), true);
    assert.deepEqual(getAllowedNextStatuses(status), []);
  });

  ORDER_STATUSES.filter((s) => !TERMINAL_ORDER_STATUSES.includes(s)).forEach((status) => {
    assert.equal(isTerminalStatus(status), false);
    const allowed = getAllowedNextStatuses(status);
    assert.equal(allowed.length, ORDER_STATUSES.length - 1);
    assert.equal(allowed.includes(status), false);
    allowed.forEach((next) => assert.ok(ORDER_STATUSES.includes(next)));
    assert.equal(allowed.includes('Delivered'), true);
    assert.equal(allowed.includes('Cancelled'), true);
  });

  assert.equal(isTerminalStatus('Unknown'), false);
});

test('order status changes and cancellations produce valid persisted order records', () => {
  const pending = seedOrders.find((o) => o.status === 'Pending');
  assert.ok(pending);
  const now = '2026-12-18T12:00:00.000Z';

  // Pending → Confirmed
  const confirmed = { ...pending, status: 'Confirmed', updatedAt: now };
  assert.equal(validateOrder(confirmed), true);

  // Cancelling an eligible order preserves its fields and is final.
  const cancelled = { ...pending, status: 'Cancelled', updatedAt: now };
  assert.equal(validateOrder(cancelled), true);
  assert.equal(isTerminalStatus(cancelled.status), true);
  assert.deepEqual(getAllowedNextStatuses(cancelled.status), []);

  // Terminal seeded orders also validate and cannot accept a new status.
  const delivered = seedOrders.find((o) => o.status === 'Delivered');
  assert.equal(validateOrder(delivered), true);
  assert.equal(getAllowedNextStatuses(delivered.status).length, 0);

  // Unknown order IDs resolve to null.
  assert.equal(getOrderById(seedOrders, pending.id).id, pending.id);
  assert.equal(getOrderById(seedOrders, 'SC-000000-XXXX'), null);
  assert.equal(getOrderById(seedOrders, null), null);

  // Every seeded order is schema-valid.
  seedOrders.forEach((order) => assert.equal(validateOrder(order), true, order.id));
});

test('customer stats reflect linked orders and are unaffected by other customers or guests', () => {
  const ayesha = getCustomerStats('usr-cust-ayesha', seedOrders);
  const ayeshaOrders = seedOrders.filter((o) => o.customerId === 'usr-cust-ayesha');
  assert.equal(ayesha.orderCount, ayeshaOrders.length);
  assert.equal(
    ayesha.totalSpending,
    ayeshaOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.grandTotal, 0),
  );

  const guest = getCustomerStats(null, seedOrders);
  assert.deepEqual(guest, { orderCount: 0, totalSpending: 0 });

  // Cancelling one of a customer's orders reduces spending but keeps the order count.
  const first = ayeshaOrders[0];
  const cancelledOrders = seedOrders.map((o) =>
    o.id === first.id ? { ...o, status: 'Cancelled' } : o,
  );
  const afterCancel = getCustomerStats('usr-cust-ayesha', cancelledOrders);
  assert.equal(afterCancel.orderCount, ayesha.orderCount);
  assert.equal(afterCancel.totalSpending, ayesha.totalSpending - first.grandTotal);

  // Customer order history is filtered, newest first.
  const history = getCustomerOrders('usr-cust-ayesha', seedOrders);
  assert.deepEqual(
    history.map((o) => o.id),
    ayeshaOrders
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((o) => o.id),
  );
});

test('dashboard metrics are computed from current local demo data', () => {
  const metrics = getDashboardMetrics({
    products: seedProducts,
    orders: seedOrders,
    customers,
    salesSample: sampleSales,
  });

  const nonCancelled = seedOrders.filter((o) => o.status !== 'Cancelled');
  const expectedRevenue = nonCancelled.reduce((sum, o) => sum + o.grandTotal, 0);

  assert.equal(metrics.totalProducts, seedProducts.length);
  assert.equal(metrics.totalOrders, seedOrders.length);
  assert.equal(metrics.totalCustomers, customers.length);
  assert.equal(metrics.totalRevenue, expectedRevenue);
  assert.equal(metrics.pendingOrders, seedOrders.filter((o) => o.status === 'Pending').length);
  assert.equal(metrics.completedOrders, seedOrders.filter((o) => o.status === 'Delivered').length);

  // Recent orders: up to 5, newest first.
  assert.equal(metrics.recentOrders.length, 5);
  const recentDates = metrics.recentOrders.map((o) => o.createdAt);
  assert.deepEqual(recentDates, [...recentDates].sort().reverse());
  assert.equal(metrics.recentOrders[0].id, 'SC-261217-E5T1');

  // Low-stock alerts: stock <= 5, ascending.
  const expectedLow = seedProducts.filter((p) => p.stock <= 5);
  assert.deepEqual(metrics.lowStockAlerts.map((p) => p.id), expectedLow.map((p) => p.id));
  metrics.lowStockAlerts.forEach((p) => assert.ok(p.stock <= 5));

  // Sample chart data is passed straight through and clearly separate from order-derived metrics.
  assert.equal(metrics.salesSample, sampleSales);
  const sampleTotal = sampleSales.reduce((sum, point) => sum + point.revenue, 0);
  assert.notEqual(sampleTotal, expectedRevenue);

  // Metrics update when orders/products/customers change.
  const extraOrder = { ...nonCancelled[0], id: 'SC-261218-NEW1', status: 'Pending', grandTotal: 4000 };
  const extraCustomer = {
    id: 'usr-new',
    role: 'customer',
    fullName: 'New Customer',
    email: 'new@example.com',
  };
  const updated = getDashboardMetrics({
    products: [...seedProducts, { ...seedProducts[0], id: 'prod-new', stock: 0, name: 'New Cake' }],
    orders: [...seedOrders, extraOrder],
    customers: [...customers, extraCustomer],
    salesSample: sampleSales,
  });
  assert.equal(updated.totalProducts, metrics.totalProducts + 1);
  assert.equal(updated.totalOrders, metrics.totalOrders + 1);
  assert.equal(updated.totalCustomers, metrics.totalCustomers + 1);
  assert.equal(updated.totalRevenue, metrics.totalRevenue + 4000);
  assert.equal(updated.pendingOrders, metrics.pendingOrders + 1);
  assert.equal(updated.lowStockAlerts[0].id, 'prod-new');
  assert.equal(updated.lowStockAlerts[0].stock, 0);

  // Empty inputs stay safe.
  const empty = getDashboardMetrics({});
  assert.equal(empty.totalProducts, 0);
  assert.equal(empty.totalOrders, 0);
  assert.equal(empty.totalRevenue, 0);
  assert.deepEqual(empty.recentOrders, []);
  assert.deepEqual(empty.topSellingProducts, []);
  assert.deepEqual(empty.lowStockAlerts, []);
});

test('top-selling products and sales quantities exclude cancelled orders', () => {
  const cancelledOnly = seedOrders.filter((o) => o.status === 'Cancelled');
  assert.ok(cancelledOnly.length > 0);
  cancelledOnly.forEach((order) => {
    order.items.forEach((item) => {
      assert.equal(getProductSalesQuantity(item.productId, cancelledOnly), 0);
    });
  });
  assert.deepEqual(getTopSellingProducts(cancelledOnly), []);

  const top = getTopSellingProducts(seedOrders, 3);
  assert.ok(top.length > 0 && top.length <= 3);
  for (let i = 1; i < top.length; i += 1) {
    assert.ok(top[i - 1].quantity >= top[i].quantity);
  }
  const expected = new Map();
  seedOrders
    .filter((o) => o.status !== 'Cancelled')
    .forEach((order) =>
      order.items.forEach((item) => {
        expected.set(item.productId, (expected.get(item.productId) || 0) + item.quantity);
      }),
    );
  const topId = top[0].productId;
  assert.equal(top[0].quantity, expected.get(topId));
  assert.equal(getProductSalesQuantity(topId, seedOrders), expected.get(topId));
  assert.equal(getProductSalesQuantity('prod-unknown', seedOrders), 0);
});

test('review status controls product-page visibility and review records stay schema-valid', () => {
  const visibleFor = (productId, reviews) =>
    reviews.filter((r) => r.productId === productId && r.status === 'approved');

  seedReviews.forEach((review) => assert.equal(validateReview(review), true, review.id));

  const fudgeVisible = visibleFor('prod-chocolate-fudge-cake', seedReviews);
  assert.equal(fudgeVisible.length, 2);
  fudgeVisible.forEach((r) => {
    assert.equal(r.productId, 'prod-chocolate-fudge-cake');
    assert.equal(r.status, 'approved');
  });

  // Pending and rejected demo reviews never reach the product page.
  const cheesecake = seedReviews.filter((r) => r.productId === 'prod-mini-cheesecake');
  assert.ok(cheesecake.some((r) => r.status === 'pending'));
  assert.equal(visibleFor('prod-mini-cheesecake', seedReviews).length, 0);
  const croissant = seedReviews.filter((r) => r.productId === 'prod-cheese-croissant');
  assert.ok(croissant.some((r) => r.status === 'rejected'));
  assert.equal(visibleFor('prod-cheese-croissant', seedReviews).length, 0);

  // Approving the pending review makes it visible; rejecting an approved review hides it.
  const pending = cheesecake.find((r) => r.status === 'pending');
  const approved = seedReviews.map((r) => (r.id === pending.id ? { ...r, status: 'approved' } : r));
  assert.equal(visibleFor('prod-mini-cheesecake', approved).length, 1);
  assert.equal(validateReview({ ...pending, status: 'approved' }), true);

  const firstFudge = fudgeVisible[0];
  const rejected = seedReviews.map((r) => (r.id === firstFudge.id ? { ...r, status: 'rejected' } : r));
  assert.equal(visibleFor('prod-chocolate-fudge-cake', rejected).length, 1);

  // Deleting a review removes it entirely.
  const afterDelete = seedReviews.filter((r) => r.id !== pending.id);
  assert.equal(visibleFor('prod-mini-cheesecake', afterDelete).length, 0);
  assert.equal(afterDelete.some((r) => r.id === pending.id), false);

  assert.equal(
    validateReview({ ...seedReviews[0], status: 'archived' }),
    false,
  );
  assert.equal(validateReview({ ...seedReviews[0], rating: 6 }), false);
});

test('settings validation and delivery-charge changes drive cart totals immediately', () => {
  assert.equal(validateSettingsForm(seedSettings).valid, true);
  assert.equal(validateSettings(seedSettings), true);

  const invalid = validateSettingsForm({
    ...seedSettings,
    bakeryName: 'A',
    tagline: 'no',
    phone: '123',
    email: 'bad-email',
    address: 'abc',
    city: 'L',
    openingHours: { weekdays: '', weekend: '' },
    deliveryCharge: -5,
    social: { instagram: 'ftp://example.com', facebook: 'not-a-url', twitter: '', youtube: '' },
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.bakeryName);
  assert.ok(invalid.errors.tagline);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors['openingHours.weekdays']);
  assert.ok(invalid.errors['openingHours.weekend']);
  assert.ok(invalid.errors.deliveryCharge);
  assert.ok(invalid.errors['social.instagram']);
  assert.ok(invalid.errors['social.facebook']);

  const emptySocial = validateSettingsForm({
    ...seedSettings,
    social: { instagram: '', facebook: '', twitter: '', youtube: '' },
  });
  assert.equal(emptySocial.valid, true);

  const tooLargeCharge = validateSettingsForm({ ...seedSettings, deliveryCharge: 5001 });
  assert.equal(tooLargeCharge.valid, false);
  assert.ok(tooLargeCharge.errors.deliveryCharge);

  const fractionalCharge = validateSettingsForm({ ...seedSettings, deliveryCharge: 99.5 });
  assert.equal(fractionalCharge.valid, false);

  // Delivery totals follow the saved settings; free delivery threshold stays at Rs. 3,000.
  const belowThresholdItems = [
    {
      key: 'prod-brownie::base',
      productId: 'prod-brownie',
      quantity: 2, // 600
      customization: null,
      addedAt: '2026-12-18T10:00:00.000Z',
    },
  ];
  const basePrice = computeCartPricing({
    items: belowThresholdItems,
    products: seedProducts,
    offers: [],
    settings: seedSettings,
    today: '2026-12-18',
  });
  assert.equal(basePrice.subtotal, 600);
  assert.equal(basePrice.deliveryCharge, seedSettings.deliveryCharge);
  assert.equal(basePrice.grandTotal, 600 + seedSettings.deliveryCharge);

  const updatedSettings = { ...seedSettings, deliveryCharge: 400 };
  assert.equal(validateSettings(updatedSettings), true);
  const updatedPrice = computeCartPricing({
    items: belowThresholdItems,
    products: seedProducts,
    offers: [],
    settings: updatedSettings,
    today: '2026-12-18',
  });
  assert.equal(updatedPrice.deliveryCharge, 400);
  assert.equal(updatedPrice.grandTotal, 1000);

  // Free delivery above the fixed threshold regardless of the configured charge.
  const freeItems = [
    {
      key: 'prod-butter-cookies::base',
      productId: 'prod-butter-cookies',
      quantity: 6, // 3000
      customization: null,
      addedAt: '2026-12-18T10:00:00.000Z',
    },
  ];
  assert.equal(FREE_DELIVERY_THRESHOLD, 3000);
  const free = computeCartPricing({
    items: freeItems,
    products: seedProducts,
    offers: [],
    settings: updatedSettings,
    today: '2026-12-18',
  });
  assert.equal(free.subtotal, 3000);
  assert.equal(free.deliveryCharge, 0);
  assert.equal(free.grandTotal, 3000);
});
