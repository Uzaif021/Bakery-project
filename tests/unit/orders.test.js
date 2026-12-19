import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateOrderId,
  isTerminalStatus,
  getAllowedNextStatuses,
  isOfferExpired,
  getActiveOffer,
  validateCoupon,
  getOrderById,
  getCustomerOrders,
  getCustomerStats,
  getProductSalesQuantity,
  getTopSellingProducts,
  getDashboardMetrics,
} from '../../src/utils/orders.js';
import { seedOrders } from '../../src/data/orders.js';
import { seedProducts } from '../../src/data/products.js';
import { seedUsers } from '../../src/data/users.js';
import { seedOffers } from '../../src/data/offers.js';
import { sampleSales } from '../../src/data/sales.js';

test('generateOrderId uses SC-YYMMDD-XXXX format with unambiguous characters', () => {
  const fixedDate = new Date(2026, 11, 18, 12, 0, 0);
  const id = generateOrderId([], () => 0, fixedDate);
  assert.equal(id, 'SC-261218-AAAA');
  assert.match(id, /^SC-\d{6}-[A-Z0-9]{4}$/);
  assert.ok(!/[IO01]/.test(id.slice(-4)));

  for (let i = 0; i < 25; i += 1) {
    const randomId = generateOrderId([], Math.random, fixedDate);
    assert.match(randomId, /^SC-261218-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/);
  }
});

test('generateOrderId retries when a candidate already exists', () => {
  const fixedDate = new Date(2026, 11, 18, 12, 0, 0);
  const values = [0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5];
  const rng = () => (values.length ? values.shift() : 0);
  const first = 'SC-261218-AAAA';
  const id = generateOrderId([first], rng, fixedDate);
  assert.notEqual(id, first);
  assert.match(id, /^SC-261218-[A-Z0-9]{4}$/);
});

test('terminal statuses and allowed transitions', () => {
  assert.equal(isTerminalStatus('Delivered'), true);
  assert.equal(isTerminalStatus('Cancelled'), true);
  assert.equal(isTerminalStatus('Pending'), false);
  assert.equal(isTerminalStatus('Confirmed'), false);
  assert.equal(isTerminalStatus('Preparing'), false);
  assert.equal(isTerminalStatus('Out for Delivery'), false);

  assert.deepEqual(getAllowedNextStatuses('Delivered'), []);
  assert.deepEqual(getAllowedNextStatuses('Cancelled'), []);

  const fromPending = getAllowedNextStatuses('Pending');
  assert.equal(fromPending.length, 5);
  assert.ok(!fromPending.includes('Pending'));
  assert.ok(fromPending.includes('Delivered'));
  assert.ok(fromPending.includes('Cancelled'));
  assert.ok(fromPending.includes('Confirmed'));

  const fromOut = getAllowedNextStatuses('Out for Delivery');
  assert.ok(fromOut.includes('Delivered'));
  assert.ok(!fromOut.includes('Out for Delivery'));
});

test('offer expiry and active offer helpers', () => {
  assert.equal(getActiveOffer(seedOffers, '2026-12-18').code, 'SWEET10');
  assert.equal(isOfferExpired({ expiresAt: null }, '2026-12-18'), false);
  assert.equal(isOfferExpired({ expiresAt: '2026-12-18' }, '2026-12-18'), false);
  assert.equal(isOfferExpired({ expiresAt: '2026-12-17' }, '2026-12-18'), true);

  const mixed = [
    { ...seedOffers[0], enabled: false },
    { ...seedOffers[1], expiresAt: '2026-12-01' },
    { ...seedOffers[2], enabled: true, expiresAt: '2026-12-18' },
  ];
  assert.equal(getActiveOffer(mixed, '2026-12-18').code, 'WELCOME5');
  assert.equal(getActiveOffer(mixed, '2026-12-19'), null);
  assert.equal(getActiveOffer([], '2026-12-18'), null);
});

test('validateCoupon covers all states', () => {
  assert.equal(validateCoupon('', seedOffers, 1000, '2026-12-18').ok, false);
  assert.equal(validateCoupon('NOPE', seedOffers, 1000, '2026-12-18').ok, false);
  assert.equal(validateCoupon('SWEET10', seedOffers, 0, '2026-12-18').ok, false);

  const ok = validateCoupon('sweet10', seedOffers, 1000, '2026-12-18');
  assert.equal(ok.ok, true);
  assert.equal(ok.offer.code, 'SWEET10');

  const offers = [
    { ...seedOffers[0], enabled: false },
    { ...seedOffers[1], expiresAt: '2026-01-01' },
  ];
  assert.match(validateCoupon('SWEET10', offers, 1000, '2026-12-18').error, /disabled/);
  assert.match(validateCoupon('BAKERY15', offers, 1000, '2026-12-18').error, /expired/);
});

test('customer stats, order lookup and filtering', () => {
  assert.deepEqual(getCustomerStats('usr-cust-ayesha', seedOrders), {
    orderCount: 2,
    totalSpending: 5480,
  });
  assert.deepEqual(getCustomerStats('usr-cust-hamza', seedOrders), {
    orderCount: 2,
    totalSpending: 6001,
  });
  assert.deepEqual(getCustomerStats('usr-cust-sana', seedOrders), {
    orderCount: 1,
    totalSpending: 2900,
  });
  assert.deepEqual(getCustomerStats('usr-cust-missing', seedOrders), {
    orderCount: 0,
    totalSpending: 0,
  });

  const ayeshaOrders = getCustomerOrders('usr-cust-ayesha', seedOrders);
  assert.deepEqual(ayeshaOrders.map((o) => o.id), ['SC-261215-D8R3', 'SC-261205-A7K2']);
  assert.deepEqual(getCustomerOrders(null, seedOrders), []);
  assert.ok(!getCustomerOrders('usr-cust-ayesha', seedOrders).some((o) => o.customerId === null));

  assert.equal(getOrderById(seedOrders, 'SC-261210-F3W8').customer.fullName, 'Bilal Ahmed');
  assert.equal(getOrderById(seedOrders, 'SC-NOPE'), null);
});

test('cancelled orders are excluded from spending, sales quantities and revenue', () => {
  assert.equal(getProductSalesQuantity('prod-garlic-bread', seedOrders), 0);
  assert.equal(getProductSalesQuantity('prod-cheese-croissant', seedOrders), 2);
  assert.equal(getProductSalesQuantity('prod-chocolate-fudge-cake', seedOrders), 1);

  const top = getTopSellingProducts(seedOrders);
  assert.equal(top.length, 5);
  top.forEach((t) => assert.ok(t.quantity > 0));
  assert.equal(top[0].quantity, 4); // Glazed Donut x4 (SC-261215-D8R3)
  assert.ok(!top.some((t) => t.productId === 'prod-garlic-bread'));
});

test('dashboard metrics with seeded data', () => {
  const customers = seedUsers.filter((u) => u.role === 'customer');
  const metrics = getDashboardMetrics({
    products: seedProducts,
    orders: seedOrders,
    customers,
    salesSample: sampleSales,
  });
  assert.equal(metrics.totalProducts, 16);
  assert.equal(metrics.totalOrders, 6);
  assert.equal(metrics.totalCustomers, 3);
  assert.equal(metrics.totalRevenue, 14381);
  assert.equal(metrics.pendingOrders, 1);
  assert.equal(metrics.completedOrders, 2);
  assert.equal(metrics.recentOrders.length, 5);
  assert.equal(metrics.recentOrders[0].id, 'SC-261217-E5T1');
  assert.equal(metrics.topSellingProducts.length, 5);
  assert.deepEqual(
    metrics.lowStockAlerts.map((p) => p.id),
    ['prod-red-velvet-cake', 'prod-cheese-croissant'],
  );
  assert.equal(metrics.salesSample.length, 12);
  assert.equal(metrics.salesSample[0].month, 'Jan');
});

test('dashboard metrics respond to cancelled and new orders', () => {
  const customers = seedUsers.filter((u) => u.role === 'customer');
  const extra = {
    ...seedOrders[4],
    id: 'SC-261218-ZZZZ',
    status: 'Cancelled',
    grandTotal: 9999,
    createdAt: '2026-12-18T09:00:00.000Z',
    updatedAt: '2026-12-18T09:00:00.000Z',
  };
  const metrics = getDashboardMetrics({ products: seedProducts, orders: [...seedOrders, extra], customers });
  assert.equal(metrics.totalOrders, 7);
  assert.equal(metrics.totalRevenue, 14381);
  assert.equal(metrics.recentOrders[0].id, 'SC-261218-ZZZZ');
});
