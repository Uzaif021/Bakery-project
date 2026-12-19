import { createContext, useContext, useMemo, useState } from 'react';
import {
  STORAGE_KEYS,
  CAKE_CATEGORY_IDS,
  ORDER_STATUSES,
  REVIEW_STATUSES,
} from '../utils/constants.js';
import { createStorage, readStore } from '../utils/storage.js';
import {
  validateStoreValue,
  validateProduct,
  validateProductForm,
  validateCategory,
  validateCategoryForm,
  validateOffer,
  validateOfferForm,
  validateSettingsForm,
  validateOrder,
  validateCheckoutForm,
  validateContactForm,
  validateNewsletterEmail,
  validateNewsletterSubscription,
  validateContactMessage,
} from '../utils/validation.js';
import { computeCartPricing } from '../utils/pricing.js';
import { generateOrderId, isTerminalStatus } from '../utils/orders.js';
import { generateId, getTodayLocalDate, slugify } from '../utils/helpers.js';

const DataContext = createContext(null);

function uniqueId(base, existingIds) {
  const taken = new Set(existingIds);
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

function nextSku(products) {
  let max = 0;
  products.forEach((p) => {
    const m = /^SC-(\d+)$/.exec(p.sku || '');
    if (m) max = Math.max(max, Number(m[1]));
  });
  return `SC-${String(max + 1).padStart(3, '0')}`;
}

function buildProductPayload(input, existing = null) {
  const priceNum = Number(input.price);
  const price = Number.isFinite(priceNum) ? Math.round(priceNum) : NaN;

  let previousPrice = null;
  if (input.previousPrice !== null && input.previousPrice !== undefined && input.previousPrice !== '') {
    const prevNum = Number(input.previousPrice);
    previousPrice = Number.isFinite(prevNum) ? Math.round(prevNum) : NaN;
  }

  const ratingNum = Number(input.rating);
  const stockNum = Number(input.stock);
  const categoryId = String(input.categoryId ?? '');
  const nowISO = new Date().toISOString();

  return {
    ...(existing ? { id: existing.id, sku: existing.sku, createdAt: existing.createdAt } : {}),
    name: String(input.name ?? '').trim(),
    description: String(input.description ?? '').trim(),
    price,
    previousPrice,
    categoryId,
    images: Array.isArray(input.images) ? input.images.map((img) => String(img).trim()).filter(Boolean) : [],
    rating: Number.isFinite(ratingNum) ? Math.round(ratingNum * 10) / 10 : NaN,
    stock: Number.isFinite(stockNum) ? Math.round(stockNum) : NaN,
    available: input.available !== false,
    customizable: Boolean(input.customizable) && CAKE_CATEGORY_IDS.includes(categoryId),
    isFeatured: Boolean(input.isFeatured),
    isBestSeller: Boolean(input.isBestSeller),
    updatedAt: nowISO,
  };
}

function buildOfferPayload(input) {
  const code = String(input.code ?? '').trim().toUpperCase();
  const discountNum = Number(input.discountPercent);
  const expiresRaw =
    input.expiresAt === null || input.expiresAt === undefined ? '' : String(input.expiresAt).trim();
  return {
    code,
    name: String(input.name ?? '').trim(),
    description: String(input.description ?? '').trim(),
    discountPercent: Number.isFinite(discountNum) ? Math.round(discountNum) : NaN,
    enabled: input.enabled !== false,
    expiresAt: expiresRaw === '' ? null : expiresRaw,
  };
}

export function DataProvider({ children }) {
  const [storage] = useState(() => createStorage());

  const [products, setProducts] = useState(() => readStore(STORAGE_KEYS.PRODUCTS));
  const [categories, setCategories] = useState(() => readStore(STORAGE_KEYS.CATEGORIES));
  const [offers, setOffers] = useState(() => readStore(STORAGE_KEYS.OFFERS));
  const [reviews, setReviews] = useState(() => readStore(STORAGE_KEYS.REVIEWS));
  const [orders, setOrders] = useState(() => readStore(STORAGE_KEYS.ORDERS));
  const [settings, setSettings] = useState(() => readStore(STORAGE_KEYS.SETTINGS));
  const [newsletterSubscriptions, setNewsletterSubscriptions] = useState(() =>
    readStore(STORAGE_KEYS.NEWSLETTER),
  );
  const [contactMessages, setContactMessages] = useState(() => readStore(STORAGE_KEYS.CONTACT));

  // Persist + validate helper. Returns { ok, error }.
  const persist = (key, value) => {
    if (!validateStoreValue(key, value)) {
      return { ok: false, error: 'Data failed validation and was not saved.' };
    }
    return storage.write(key, value);
  };

  // ---------------- Products ----------------

  const addProduct = (input) => {
    const payload = buildProductPayload(input);
    const validation = validateProductForm(payload, categories);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const nowISO = new Date().toISOString();
    const id = uniqueId(`prod-${slugify(payload.name) || 'product'}`, products.map((p) => p.id));
    const product = {
      id,
      sku: nextSku(products),
      ...payload,
      createdAt: nowISO,
      updatedAt: nowISO,
    };
    if (!validateProduct(product)) {
      return { ok: false, error: 'Product data could not be validated.' };
    }
    const next = [...products, product];
    const written = persist(STORAGE_KEYS.PRODUCTS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setProducts(next);
    return { ok: true, product };
  };

  const updateProduct = (id, input) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    const merged = { ...existing, ...input };
    const payload = buildProductPayload(merged, existing);
    const validation = validateProductForm(payload, categories);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const product = { ...existing, ...payload };
    if (!validateProduct(product)) {
      return { ok: false, error: 'Product data could not be validated.' };
    }
    const next = products.map((p) => (p.id === id ? product : p));
    const written = persist(STORAGE_KEYS.PRODUCTS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setProducts(next);
    return { ok: true, product };
  };

  const deleteProduct = (id) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return { ok: false, error: 'Product not found.' };
    const nextProducts = products.filter((p) => p.id !== id);
    const nextReviews = reviews.filter((r) => r.productId !== id);
    const reviewsChanged = nextReviews.length !== reviews.length;

    const productWrite = persist(STORAGE_KEYS.PRODUCTS, nextProducts);
    if (!productWrite.ok) return { ok: false, error: productWrite.error };

    if (reviewsChanged) {
      const reviewWrite = persist(STORAGE_KEYS.REVIEWS, nextReviews);
      if (!reviewWrite.ok) {
        // Best-effort rollback so products/reviews stay consistent.
        persist(STORAGE_KEYS.PRODUCTS, products);
        return { ok: false, error: reviewWrite.error };
      }
    }
    setProducts(nextProducts);
    if (reviewsChanged) setReviews(nextReviews);
    return { ok: true };
  };

  const setProductAvailability = (id, available) => {
    if (typeof available !== 'boolean') return { ok: false, error: 'Invalid availability value.' };
    return updateProduct(id, { available });
  };

  const updateStock = (id, stock) => {
    const n = Number(stock);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > 100000) {
      return { ok: false, error: 'Stock must be a whole number between 0 and 100,000.' };
    }
    return updateProduct(id, { stock: n });
  };

  // ---------------- Categories ----------------

  const addCategory = (input) => {
    const payload = {
      name: String(input?.name ?? '').trim(),
      description: String(input?.description ?? '').trim(),
    };
    const validation = validateCategoryForm(payload, categories);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const baseSlug = slugify(payload.name) || 'category';
    const candidateId = uniqueId(`cat-${baseSlug}`, categories.map((c) => c.id));
    const slug = candidateId.replace(/^cat-/, '');
    const nowISO = new Date().toISOString();
    const category = {
      id: candidateId,
      name: payload.name,
      slug,
      description: payload.description,
      createdAt: nowISO,
      updatedAt: nowISO,
    };
    if (!validateCategory(category)) return { ok: false, error: 'Category data could not be validated.' };
    const next = [...categories, category];
    const written = persist(STORAGE_KEYS.CATEGORIES, next);
    if (!written.ok) return { ok: false, error: written.error };
    setCategories(next);
    return { ok: true, category };
  };

  const updateCategory = (id, input) => {
    const existing = categories.find((c) => c.id === id);
    if (!existing) return { ok: false, error: 'Category not found.' };
    const merged = {
      name: String(input?.name ?? existing.name).trim(),
      description: String(input?.description ?? existing.description).trim(),
    };
    const validation = validateCategoryForm(merged, categories, id);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const category = {
      ...existing,
      name: merged.name,
      description: merged.description,
      updatedAt: new Date().toISOString(),
    };
    if (!validateCategory(category)) return { ok: false, error: 'Category data could not be validated.' };
    const next = categories.map((c) => (c.id === id ? category : c));
    const written = persist(STORAGE_KEYS.CATEGORIES, next);
    if (!written.ok) return { ok: false, error: written.error };
    setCategories(next);
    return { ok: true, category };
  };

  const deleteCategory = (id) => {
    const existing = categories.find((c) => c.id === id);
    if (!existing) return { ok: false, error: 'Category not found.' };
    if (products.some((p) => p.categoryId === id)) {
      return {
        ok: false,
        error: 'Cannot delete a category that still has products. Reassign or delete those products first.',
      };
    }
    const next = categories.filter((c) => c.id !== id);
    const written = persist(STORAGE_KEYS.CATEGORIES, next);
    if (!written.ok) return { ok: false, error: written.error };
    setCategories(next);
    return { ok: true };
  };

  // ---------------- Orders ----------------

  const placeOrder = (input = {}) => {
    const today = getTodayLocalDate();
    const customer = input.customer || {};
    const delivery = input.delivery || {};
    const values = {
      fullName: customer.fullName ?? '',
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      address: customer.address ?? '',
      city: customer.city ?? '',
      postalCode: customer.postalCode ?? '',
      deliveryDate: delivery.date ?? '',
      deliveryTime: delivery.time ?? '',
      notes: delivery.notes ?? '',
      paymentMethod: input.paymentMethod ?? '',
    };
    const validation = validateCheckoutForm(values, today);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted checkout fields.', errors: validation.errors };
    }

    const cart = input.cart || {};
    const items = Array.isArray(cart.items) ? cart.items : [];
    const couponCode = cart.couponCode ?? null;
    if (items.length === 0) {
      return { ok: false, error: 'Your cart is empty. Add at least one item before checking out.' };
    }

    const pricing = computeCartPricing({ items, products, offers, settings, couponCode, today });

    if (
      pricing.couponStatus === 'invalid' ||
      pricing.couponStatus === 'disabled' ||
      pricing.couponStatus === 'expired'
    ) {
      return { ok: false, error: pricing.couponError || 'The applied coupon is not valid.' };
    }
    const invalidLine = pricing.lines.find((l) => !l.valid);
    if (invalidLine) {
      const label = invalidLine.product ? invalidLine.product.name : 'An item in your cart';
      return { ok: false, error: `${label}: ${invalidLine.issue}. Please update your cart.` };
    }
    const overStock = pricing.lines.find((l) => l.product && l.quantity > l.product.stock);
    if (overStock) {
      return {
        ok: false,
        error: `Only ${overStock.product.stock} of ${overStock.product.name} left in stock. Please update your cart.`,
      };
    }
    if (!pricing.checkoutAllowed) {
      return { ok: false, error: pricing.invalidReasons[0] || 'Your cart is not ready for checkout.' };
    }

    const categoryName = (categoryId) => {
      const c = categories.find((cat) => cat.id === categoryId);
      return c ? c.name : '';
    };

    const orderItems = pricing.lines.map((line) => ({
      productId: line.product.id,
      name: line.product.name,
      image: (line.product.images && line.product.images[0]) || '',
      categoryName: categoryName(line.product.categoryId),
      quantity: line.quantity,
      customization: line.customization ? { ...line.customization } : null,
      basePrice: line.product.price,
      unitPrice: line.unitPrice,
      lineTotal: line.lineTotal,
    }));

    const nowISO = new Date().toISOString();
    const existingIds = orders.map((o) => o.id);
    const order = {
      id: generateOrderId(existingIds),
      customerId: input.customerId || null,
      customer: {
        fullName: String(values.fullName).trim(),
        email: String(values.email).trim(),
        phone: String(values.phone).trim(),
        address: String(values.address).trim(),
        city: String(values.city).trim(),
        postalCode: String(values.postalCode).trim(),
      },
      delivery: {
        date: values.deliveryDate,
        time: values.deliveryTime,
        notes: String(values.notes || '').trim(),
      },
      items: orderItems,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      couponCode: pricing.appliedOffer ? pricing.appliedOffer.code : null,
      deliveryCharge: pricing.deliveryCharge,
      grandTotal: pricing.grandTotal,
      paymentMethod: 'Cash on Delivery',
      status: 'Pending',
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    if (!validateOrder(order)) {
      return { ok: false, error: 'Order data could not be validated and was not saved.' };
    }
    const next = [...orders, order];
    const written = persist(STORAGE_KEYS.ORDERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOrders(next);
    return { ok: true, order };
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    const existing = orders.find((o) => o.id === orderId);
    if (!existing) return { ok: false, error: 'Order not found.' };
    if (isTerminalStatus(existing.status)) {
      return { ok: false, error: 'Delivered and Cancelled orders cannot be changed.' };
    }
    if (!ORDER_STATUSES.includes(nextStatus)) {
      return { ok: false, error: `Invalid order status: ${nextStatus}.` };
    }
    if (nextStatus === existing.status) {
      return { ok: false, error: 'The order is already in that status.' };
    }
    const updated = { ...existing, status: nextStatus, updatedAt: new Date().toISOString() };
    if (!validateOrder(updated)) return { ok: false, error: 'Order data could not be validated.' };
    const next = orders.map((o) => (o.id === orderId ? updated : o));
    const written = persist(STORAGE_KEYS.ORDERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOrders(next);
    return { ok: true, order: updated };
  };

  const cancelOrder = (orderId) => {
    const existing = orders.find((o) => o.id === orderId);
    if (!existing) return { ok: false, error: 'Order not found.' };
    if (isTerminalStatus(existing.status)) {
      return { ok: false, error: 'Delivered and Cancelled orders cannot be changed.' };
    }
    const updated = { ...existing, status: 'Cancelled', updatedAt: new Date().toISOString() };
    if (!validateOrder(updated)) return { ok: false, error: 'Order data could not be validated.' };
    const next = orders.map((o) => (o.id === orderId ? updated : o));
    const written = persist(STORAGE_KEYS.ORDERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOrders(next);
    return { ok: true, order: updated };
  };

  // ---------------- Offers ----------------

  const addOffer = (input) => {
    const payload = buildOfferPayload(input || {});
    const validation = validateOfferForm(payload, offers);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const nowISO = new Date().toISOString();
    const id = uniqueId(`offer-${slugify(payload.code) || 'code'}`, offers.map((o) => o.id));
    const offer = { id, ...payload, createdAt: nowISO, updatedAt: nowISO };
    if (!validateOffer(offer)) return { ok: false, error: 'Offer data could not be validated.' };
    const next = [...offers, offer];
    const written = persist(STORAGE_KEYS.OFFERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOffers(next);
    return { ok: true, offer };
  };

  const updateOffer = (id, input) => {
    const existing = offers.find((o) => o.id === id);
    if (!existing) return { ok: false, error: 'Offer not found.' };
    const merged = { ...existing, ...(input || {}) };
    const payload = buildOfferPayload(merged);
    const validation = validateOfferForm(payload, offers, id);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const offer = {
      ...existing,
      ...payload,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    if (!validateOffer(offer)) return { ok: false, error: 'Offer data could not be validated.' };
    const next = offers.map((o) => (o.id === id ? offer : o));
    const written = persist(STORAGE_KEYS.OFFERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOffers(next);
    return { ok: true, offer };
  };

  const deleteOffer = (id) => {
    const existing = offers.find((o) => o.id === id);
    if (!existing) return { ok: false, error: 'Offer not found.' };
    const next = offers.filter((o) => o.id !== id);
    const written = persist(STORAGE_KEYS.OFFERS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setOffers(next);
    return { ok: true };
  };

  const toggleOffer = (id) => {
    const existing = offers.find((o) => o.id === id);
    if (!existing) return { ok: false, error: 'Offer not found.' };
    return updateOffer(id, { enabled: !existing.enabled });
  };

  // ---------------- Reviews ----------------

  const setReviewStatus = (id, status) => {
    if (!REVIEW_STATUSES.includes(status)) return { ok: false, error: 'Invalid review status.' };
    const existing = reviews.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'Review not found.' };
    const updated = { ...existing, status };
    const next = reviews.map((r) => (r.id === id ? updated : r));
    const written = persist(STORAGE_KEYS.REVIEWS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setReviews(next);
    return { ok: true, review: updated };
  };

  const deleteReview = (id) => {
    const existing = reviews.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'Review not found.' };
    const next = reviews.filter((r) => r.id !== id);
    const written = persist(STORAGE_KEYS.REVIEWS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setReviews(next);
    return { ok: true };
  };

  // ---------------- Settings ----------------

  const updateSettings = (input = {}) => {
    const validation = validateSettingsForm(input);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const hours = input.openingHours || {};
    const social = input.social || {};
    const next = {
      bakeryName: String(input.bakeryName).trim(),
      tagline: String(input.tagline).trim(),
      phone: String(input.phone).trim(),
      email: String(input.email).trim(),
      address: String(input.address).trim(),
      city: String(input.city).trim(),
      openingHours: {
        weekdays: String(hours.weekdays).trim(),
        weekend: String(hours.weekend).trim(),
      },
      deliveryCharge: Math.round(Number(input.deliveryCharge)),
      social: {
        instagram: String(social.instagram ?? '').trim(),
        facebook: String(social.facebook ?? '').trim(),
        twitter: String(social.twitter ?? '').trim(),
        youtube: String(social.youtube ?? '').trim(),
      },
      updatedAt: new Date().toISOString(),
    };
    if (validateSettingsForm(next).valid === false) {
      return { ok: false, error: 'Settings could not be validated.', errors: validateSettingsForm(next).errors };
    }
    const written = storage.write(STORAGE_KEYS.SETTINGS, next);
    if (!written.ok) return { ok: false, error: written.error };
    setSettings(next);
    return { ok: true, settings: next };
  };

  // ---------------- Newsletter & contact ----------------

  const subscribeNewsletter = (email) => {
    const normalized = String(email ?? '').trim().toLowerCase();
    const validation = validateNewsletterEmail(
      email,
      newsletterSubscriptions.map((s) => s.email),
    );
    if (!validation.valid) {
      return { ok: false, error: validation.errors.email || 'Please enter a valid email address.', errors: validation.errors };
    }
    const subscription = {
      id: generateId('sub'),
      email: normalized,
      createdAt: new Date().toISOString(),
    };
    if (!validateNewsletterSubscription(subscription)) {
      return { ok: false, error: 'Subscription could not be validated.' };
    }
    const next = [...newsletterSubscriptions, subscription];
    const written = persist(STORAGE_KEYS.NEWSLETTER, next);
    if (!written.ok) return { ok: false, error: written.error };
    setNewsletterSubscriptions(next);
    return { ok: true, subscription };
  };

  const submitContactMessage = (input = {}) => {
    const values = {
      name: String(input.name ?? '').trim(),
      email: String(input.email ?? '').trim(),
      phone: String(input.phone ?? '').trim(),
      subject: String(input.subject ?? '').trim(),
      message: String(input.message ?? '').trim(),
    };
    const validation = validateContactForm(values);
    if (!validation.valid) {
      return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
    }
    const contactMessage = {
      id: generateId('msg'),
      ...values,
      createdAt: new Date().toISOString(),
    };
    if (!validateContactMessage(contactMessage)) {
      return { ok: false, error: 'Message could not be validated.' };
    }
    const next = [...contactMessages, contactMessage];
    const written = persist(STORAGE_KEYS.CONTACT, next);
    if (!written.ok) return { ok: false, error: written.error };
    setContactMessages(next);
    return { ok: true, contactMessage };
  };

  const value = useMemo(
    () => ({
      products,
      categories,
      offers,
      reviews,
      orders,
      settings,
      newsletterSubscriptions,
      contactMessages,
      addProduct,
      updateProduct,
      deleteProduct,
      setProductAvailability,
      updateStock,
      addCategory,
      updateCategory,
      deleteCategory,
      placeOrder,
      updateOrderStatus,
      cancelOrder,
      addOffer,
      updateOffer,
      deleteOffer,
      toggleOffer,
      setReviewStatus,
      deleteReview,
      updateSettings,
      subscribeNewsletter,
      submitContactMessage,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, categories, offers, reviews, orders, settings, newsletterSubscriptions, contactMessages],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider.');
  return ctx;
}

export default DataContext;
