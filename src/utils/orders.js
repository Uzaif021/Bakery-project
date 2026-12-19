// Pure order/offer selectors and dashboard metrics.
import { ORDER_STATUSES, TERMINAL_ORDER_STATUSES } from './constants.js';
import { getTodayLocalDate } from './helpers.js';

const ORDER_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function datePartForOrderId(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

/**
 * Generates a unique order id in the form SC-YYMMDD-XXXX.
 * Retries up to 10 times against existingIds using the injected rng.
 */
export function generateOrderId(existingIds = [], rng = Math.random, now = new Date()) {
  const existing = new Set(Array.isArray(existingIds) ? existingIds : []);
  const datePart = datePartForOrderId(now);
  let candidate = '';
  for (let attempt = 0; attempt < 10; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      const r = typeof rng === 'function' ? rng() : Math.random();
      const index = Math.min(
        ORDER_ID_ALPHABET.length - 1,
        Math.max(0, Math.floor(Number(r) * ORDER_ID_ALPHABET.length)),
      );
      suffix += ORDER_ID_ALPHABET[index];
    }
    candidate = `SC-${datePart}-${suffix}`;
    if (!existing.has(candidate)) return candidate;
  }
  return candidate;
}

export function isTerminalStatus(status) {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function getAllowedNextStatuses(status) {
  if (isTerminalStatus(status)) return [];
  return ORDER_STATUSES.filter((s) => s !== status);
}

export function isOfferExpired(offer, today = getTodayLocalDate()) {
  if (!offer || !offer.expiresAt) return false;
  return offer.expiresAt < today;
}

export function getActiveOffer(offers = [], today = getTodayLocalDate()) {
  return (
    (Array.isArray(offers) ? offers : []).find(
      (o) => o && o.enabled === true && !isOfferExpired(o, today),
    ) || null
  );
}

/**
 * Validates a coupon code against the offers list.
 * Returns { ok, offer?, error? }.
 */
export function validateCoupon(code, offers = [], subtotal, today = getTodayLocalDate()) {
  const normalized = String(code ?? '').trim().toUpperCase();
  if (!normalized) return { ok: false, error: 'Enter a coupon code.' };
  if (typeof subtotal === 'number' && subtotal <= 0) {
    return { ok: false, error: 'Add items before applying a coupon.' };
  }
  const offer = (Array.isArray(offers) ? offers : []).find((o) => o && o.code === normalized);
  if (!offer) return { ok: false, error: 'Invalid coupon code.' };
  if (!offer.enabled) return { ok: false, error: 'This coupon is disabled.' };
  if (isOfferExpired(offer, today)) return { ok: false, error: 'This coupon has expired.' };
  return { ok: true, offer };
}

export function getOrderById(orders = [], orderId) {
  return (Array.isArray(orders) ? orders : []).find((o) => o && o.id === orderId) || null;
}

function sortNewestFirst(orders) {
  return [...orders].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || '')),
  );
}

export function getCustomerOrders(customerId, orders = []) {
  if (!customerId) return [];
  return sortNewestFirst(
    (Array.isArray(orders) ? orders : []).filter((o) => o && o.customerId === customerId),
  );
}

export function getCustomerStats(customerId, orders = []) {
  if (!customerId) return { orderCount: 0, totalSpending: 0 };
  const linked = (Array.isArray(orders) ? orders : []).filter(
    (o) => o && o.customerId === customerId,
  );
  const totalSpending = linked
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Math.round(Number(o.grandTotal) || 0), 0);
  return { orderCount: linked.length, totalSpending };
}

export function getProductSalesQuantity(productId, orders = []) {
  let total = 0;
  (Array.isArray(orders) ? orders : []).forEach((order) => {
    if (!order || order.status === 'Cancelled') return;
    (order.items || []).forEach((item) => {
      if (item && item.productId === productId) total += Number(item.quantity) || 0;
    });
  });
  return total;
}

export function getTopSellingProducts(orders = [], limit = 5) {
  const map = new Map();
  (Array.isArray(orders) ? orders : []).forEach((order) => {
    if (!order || order.status === 'Cancelled') return;
    (order.items || []).forEach((item) => {
      if (!item || !item.productId) return;
      const current = map.get(item.productId) || {
        productId: item.productId,
        name: item.name,
        quantity: 0,
        revenue: 0,
      };
      const qty = Number(item.quantity) || 0;
      current.quantity += qty;
      current.revenue += Math.round((Number(item.lineTotal) || 0));
      if (item.name) current.name = item.name;
      map.set(item.productId, current);
    });
  });
  return [...map.values()]
    .sort((a, b) => b.quantity - a.quantity || String(a.name).localeCompare(String(b.name)))
    .slice(0, limit);
}

export function getDashboardMetrics({ products = [], orders = [], customers = [], salesSample = [] } = {}) {
  const productList = Array.isArray(products) ? products : [];
  const orderList = Array.isArray(orders) ? orders : [];
  const customerList = Array.isArray(customers) ? customers : [];

  const nonCancelled = orderList.filter((o) => o && o.status !== 'Cancelled');
  const totalRevenue = nonCancelled.reduce(
    (sum, o) => sum + Math.round(Number(o.grandTotal) || 0),
    0,
  );

  return {
    totalProducts: productList.length,
    totalOrders: orderList.length,
    totalCustomers: customerList.length,
    totalRevenue,
    pendingOrders: orderList.filter((o) => o && o.status === 'Pending').length,
    completedOrders: orderList.filter((o) => o && o.status === 'Delivered').length,
    recentOrders: sortNewestFirst(orderList).slice(0, 5),
    topSellingProducts: getTopSellingProducts(orderList, 5),
    lowStockAlerts: productList
      .filter((p) => p && Number(p.stock) <= 5)
      .sort((a, b) => Number(a.stock) - Number(b.stock)),
    salesSample: Array.isArray(salesSample) ? salesSample : [],
  };
}
