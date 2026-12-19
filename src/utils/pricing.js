// Single source of truth for all money calculations (whole PKR rupees).
import {
  CAKE_SIZES,
  CAKE_SIZE_ADJUSTMENTS,
  CAKE_FLAVORS,
  CAKE_CREAMS,
  FREE_DELIVERY_THRESHOLD,
  DEFAULT_CUSTOMIZATION,
} from './constants.js';
import { getTodayLocalDate } from './helpers.js';

export function formatPKR(amount) {
  const n = Math.round(Number(amount) || 0);
  return `Rs. ${n.toLocaleString('en-US')}`;
}

export function getSizeAdjustment(size) {
  if (!size || !Object.prototype.hasOwnProperty.call(CAKE_SIZE_ADJUSTMENTS, size)) return 0;
  return CAKE_SIZE_ADJUSTMENTS[size];
}

export function computeUnitPrice(product, customization) {
  const base = Number(product?.price) || 0;
  // Non-customizable products never take a size adjustment (their cart customization is null).
  const adjustment = product && product.customizable === false ? 0 : getSizeAdjustment(customization?.size);
  return Math.round(base + adjustment);
}

export function getDiscountPercent(previousPrice, price) {
  const prev = Number(previousPrice);
  const cur = Number(price);
  if (!Number.isFinite(prev) || !Number.isFinite(cur) || prev <= 0 || prev <= cur) return 0;
  return Math.round(((prev - cur) / prev) * 100);
}

/**
 * Normalizes/validates a cake customization object. Missing fields fall back to defaults.
 * Returns { ok, customization, error }.
 */
export function normalizeCustomization(input) {
  if (input !== null && input !== undefined && (typeof input !== 'object' || Array.isArray(input))) {
    return { ok: false, customization: null, error: 'Invalid cake customization.' };
  }
  const merged = { ...DEFAULT_CUSTOMIZATION, ...(input || {}) };
  const size = String(merged.size ?? '');
  const flavor = String(merged.flavor ?? '');
  const cream = String(merged.cream ?? '');
  const message = String(merged.message ?? '');
  const specialInstructions = String(merged.specialInstructions ?? '');

  if (!CAKE_SIZES.includes(size)) {
    return { ok: false, customization: null, error: 'Please choose a valid cake size.' };
  }
  if (!CAKE_FLAVORS.includes(flavor)) {
    return { ok: false, customization: null, error: 'Please choose a valid cake flavor.' };
  }
  if (!CAKE_CREAMS.includes(cream)) {
    return { ok: false, customization: null, error: 'Please choose a valid cream option.' };
  }
  if (message.length > 80) {
    return { ok: false, customization: null, error: 'Cake message must be 80 characters or fewer.' };
  }
  if (specialInstructions.length > 300) {
    return {
      ok: false,
      customization: null,
      error: 'Special instructions must be 300 characters or fewer.',
    };
  }
  return {
    ok: true,
    customization: { size, flavor, cream, message, specialInstructions },
    error: null,
  };
}

function isOfferExpiredLocal(offer, today) {
  return Boolean(offer && offer.expiresAt && offer.expiresAt < today);
}

/**
 * Evaluates a coupon code against offers.
 * Returns { status: 'none'|'valid'|'invalid'|'disabled'|'expired', offer, error }.
 */
export function evaluateCoupon(couponCode, offers = [], today = getTodayLocalDate()) {
  const raw = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
  if (!raw) return { status: 'none', offer: null, error: null };
  const offer = (Array.isArray(offers) ? offers : []).find((o) => o && o.code === raw);
  if (!offer) return { status: 'invalid', offer: null, error: 'Invalid coupon code.' };
  if (!offer.enabled) return { status: 'disabled', offer: null, error: 'This coupon is disabled.' };
  if (isOfferExpiredLocal(offer, today)) {
    return { status: 'expired', offer: null, error: 'This coupon has expired.' };
  }
  return { status: 'valid', offer, error: null };
}

/**
 * Computes live cart pricing from persisted cart items and the current catalog/offers/settings.
 */
export function computeCartPricing({
  items = [],
  products = [],
  offers = [],
  settings = {},
  couponCode = null,
  today = getTodayLocalDate(),
} = {}) {
  const productList = Array.isArray(products) ? products : [];
  const safeItems = Array.isArray(items) ? items : [];
  const deliverySettingsCharge = Math.max(0, Math.round(Number(settings?.deliveryCharge) || 0));

  const lines = safeItems.map((item) => {
    const product = productList.find((p) => p && p.id === item.productId) || null;
    const customization = item.customization || null;
    const quantity = Math.max(1, Math.round(Number(item.quantity) || 1));

    if (!product) {
      return {
        key: item.key,
        productId: item.productId,
        product: null,
        quantity,
        maxQuantity: 0,
        customization,
        unitPrice: 0,
        lineTotal: 0,
        valid: false,
        issue: 'Product no longer available',
      };
    }

    const unitPrice = computeUnitPrice(product, customization);
    const available = Boolean(product.available) && Number(product.stock) > 0;
    if (!available) {
      return {
        key: item.key,
        productId: item.productId,
        product,
        quantity,
        maxQuantity: Math.max(0, Number(product.stock) || 0),
        customization,
        unitPrice,
        lineTotal: 0,
        valid: false,
        issue: 'Out of stock',
      };
    }

    return {
      key: item.key,
      productId: item.productId,
      product,
      quantity,
      maxQuantity: Number(product.stock) || 0,
      customization,
      unitPrice,
      lineTotal: Math.round(unitPrice * quantity),
      valid: true,
      issue: null,
    };
  });

  const validLines = lines.filter((l) => l.valid);
  const subtotal = validLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const itemCount = validLines.reduce((sum, l) => sum + l.quantity, 0);

  const coupon = evaluateCoupon(couponCode, offers, today);
  let appliedOffer = null;
  let discount = 0;
  if (coupon.status === 'valid') {
    appliedOffer = {
      code: coupon.offer.code,
      name: coupon.offer.name,
      discountPercent: coupon.offer.discountPercent,
    };
    if (validLines.length > 0) {
      discount = Math.round((subtotal * coupon.offer.discountPercent) / 100);
    }
  }

  let deliveryCharge = 0;
  if (validLines.length > 0) {
    deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : deliverySettingsCharge;
  }
  const grandTotal = subtotal - discount + deliveryCharge;

  const invalidReasons = [];
  if (safeItems.length === 0) {
    invalidReasons.push('Your cart is empty. Add at least one item before checking out.');
  }
  lines
    .filter((l) => !l.valid)
    .forEach((l) => {
      const label = l.product ? l.product.name : 'An item in your cart';
      invalidReasons.push(`${label}: ${l.issue}`);
    });
  if (coupon.status !== 'none' && coupon.status !== 'valid') {
    invalidReasons.push(coupon.error || 'The applied coupon is not valid.');
  }

  const checkoutAllowed =
    safeItems.length > 0 &&
    validLines.length === safeItems.length &&
    validLines.length >= 1 &&
    (coupon.status === 'none' || coupon.status === 'valid');

  return {
    lines,
    itemCount,
    subtotal,
    discount,
    deliveryCharge,
    grandTotal,
    appliedOffer,
    couponStatus: coupon.status,
    couponError: coupon.error,
    invalidReasons,
    checkoutAllowed,
  };
}
