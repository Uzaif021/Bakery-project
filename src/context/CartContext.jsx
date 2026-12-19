import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CART_KEY_SEPARATOR, STORAGE_KEYS } from '../utils/constants.js';
import { createStorage, readStore } from '../utils/storage.js';
import { computeCartPricing, evaluateCoupon, normalizeCustomization } from '../utils/pricing.js';
import { validateCart } from '../utils/validation.js';
import { getTodayLocalDate } from '../utils/helpers.js';
import { useData } from './DataContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);

function customizationKeyPart(customization) {
  return [
    customization.size,
    customization.flavor,
    customization.cream,
    customization.message || '',
    customization.specialInstructions || '',
  ].join('|');
}

export function CartProvider({ children }) {
  const { products, offers, settings } = useData();
  const toast = useToast();
  const [storage] = useState(() => createStorage());
  const [cart, setCart] = useState(() => readStore(STORAGE_KEYS.CART));

  const persistCart = useCallback(
    (next) => {
      if (!validateCart(next)) {
        return { ok: false, error: 'Cart data failed validation and was not saved.' };
      }
      return storage.write(STORAGE_KEYS.CART, next);
    },
    [storage],
  );

  const pricing = useMemo(
    () =>
      computeCartPricing({
        items: cart.items,
        products,
        offers,
        settings,
        couponCode: cart.couponCode,
        today: getTodayLocalDate(),
      }),
    [cart.items, cart.couponCode, products, offers, settings],
  );

  // Revalidation effect: when catalog/offers/settings change, drop invalid coupons and clamp
  // quantities that exceed a positive stock. Invalid lines stay in the cart (flagged) and block
  // checkout until the customer removes them.
  useEffect(() => {
    let nextItems = cart.items;
    let itemsChanged = false;
    const clamped = [];
    nextItems = cart.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product && Number(product.stock) > 0 && item.quantity > Number(product.stock)) {
        itemsChanged = true;
        clamped.push({ name: product.name, stock: Number(product.stock) });
        return { ...item, quantity: Number(product.stock) };
      }
      return item;
    });

    let nextCoupon = cart.couponCode;
    let couponChanged = false;
    let couponError = null;
    let removedCoupon = null;
    if (cart.couponCode) {
      const evaluation = evaluateCoupon(cart.couponCode, offers, getTodayLocalDate());
      if (evaluation.status !== 'valid' && evaluation.status !== 'none') {
        removedCoupon = cart.couponCode;
        couponError = evaluation.error;
        nextCoupon = null;
        couponChanged = true;
      }
    }

    if (!itemsChanged && !couponChanged) return;

    const nextCart = {
      items: nextItems,
      couponCode: nextCoupon,
      updatedAt: new Date().toISOString(),
    };
    if (!validateCart(nextCart)) return;
    const written = storage.write(STORAGE_KEYS.CART, nextCart);
    if (!written.ok) {
      toast.error(written.error || 'Could not update your cart.');
      return;
    }
    setCart(nextCart);
    if (removedCoupon) {
      toast.warning(
        `Coupon ${removedCoupon} was removed from your cart. ${couponError || ''}`.trim(),
      );
    }
    clamped.forEach(({ name, stock }) => {
      toast.info(`${name}: quantity adjusted to ${stock}, the available stock.`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, offers, settings]);

  const addItem = useCallback(
    (productId, options = {}) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'This product is no longer available.' };
      if (!product.available) return { ok: false, error: `${product.name} is currently unavailable.` };
      const stock = Number(product.stock) || 0;
      if (stock <= 0) return { ok: false, error: `${product.name} is out of stock.` };

      const requestedQty = options.quantity === undefined ? 1 : Number(options.quantity);
      if (!Number.isFinite(requestedQty) || !Number.isInteger(requestedQty) || requestedQty < 1) {
        return { ok: false, error: 'Please choose a valid quantity (whole number of 1 or more).' };
      }

      let customization = null;
      if (product.customizable) {
        const normalized = normalizeCustomization(options.customization ?? undefined);
        if (!normalized.ok) return { ok: false, error: normalized.error };
        customization = normalized.customization;
      } else if (options.customization !== null && options.customization !== undefined) {
        return { ok: false, error: `${product.name} cannot be customized.` };
      }

      const key = customization
        ? `${product.id}${CART_KEY_SEPARATOR}${customizationKeyPart(customization)}`
        : `${product.id}${CART_KEY_SEPARATOR}base`;

      const existing = cart.items.find((i) => i.key === key);
      const mergedQty = (existing ? existing.quantity : 0) + requestedQty;
      let finalQty = mergedQty;
      let message = null;
      if (mergedQty > stock) {
        finalQty = stock;
        message = `Only ${stock} of ${product.name} available. Your cart quantity was set to ${stock}.`;
      }
      if (existing && existing.quantity >= stock) {
        return {
          ok: false,
          error: `You already have the maximum available quantity (${stock}) of ${product.name} in your cart.`,
        };
      }

      const nowISO = new Date().toISOString();
      const nextItems = existing
        ? cart.items.map((i) => (i.key === key ? { ...i, quantity: finalQty } : i))
        : [
            ...cart.items,
            {
              key,
              productId: product.id,
              quantity: finalQty,
              customization,
              addedAt: nowISO,
            },
          ];
      const nextCart = { ...cart, items: nextItems, updatedAt: nowISO };
      const written = persistCart(nextCart);
      if (!written.ok) return { ok: false, error: written.error };
      setCart(nextCart);
      return message ? { ok: true, message } : { ok: true };
    },
    [products, cart, persistCart],
  );

  const updateQuantity = useCallback(
    (key, quantity) => {
      const item = cart.items.find((i) => i.key === key);
      if (!item) return { ok: false, error: 'This cart item was not found.' };
      const product = products.find((p) => p.id === item.productId);
      if (!product) return { ok: false, error: 'This product is no longer available.' };
      if (!product.available) return { ok: false, error: `${product.name} is currently unavailable.` };
      const stock = Number(product.stock) || 0;
      if (stock <= 0) return { ok: false, error: `${product.name} is out of stock.` };

      const raw = Number(quantity);
      if (!Number.isFinite(raw)) return { ok: false, error: 'Please enter a valid quantity.' };
      const rounded = Math.round(raw);
      let finalQty = Math.min(Math.max(rounded, 1), stock);
      let message = null;
      if (rounded > stock) {
        finalQty = stock;
        message = `Only ${stock} of ${product.name} available. Quantity set to ${stock}.`;
      } else if (rounded < 1) {
        finalQty = 1;
        message = `Quantity must be at least 1. Quantity set to 1.`;
      }
      if (finalQty === item.quantity) {
        return message ? { ok: true, quantity: finalQty, message } : { ok: true, quantity: finalQty };
      }
      const nextCart = {
        ...cart,
        items: cart.items.map((i) => (i.key === key ? { ...i, quantity: finalQty } : i)),
        updatedAt: new Date().toISOString(),
      };
      const written = persistCart(nextCart);
      if (!written.ok) return { ok: false, error: written.error };
      setCart(nextCart);
      return message ? { ok: true, quantity: finalQty, message } : { ok: true, quantity: finalQty };
    },
    [cart, products, persistCart],
  );

  const removeItem = useCallback(
    (key) => {
      if (!cart.items.some((i) => i.key === key)) {
        return { ok: false, error: 'This cart item was not found.' };
      }
      const nextCart = {
        ...cart,
        items: cart.items.filter((i) => i.key !== key),
        updatedAt: new Date().toISOString(),
      };
      const written = persistCart(nextCart);
      if (!written.ok) return { ok: false, error: written.error };
      setCart(nextCart);
      return { ok: true };
    },
    [cart, persistCart],
  );

  const clearCart = useCallback(() => {
    const nextCart = {
      items: [],
      couponCode: null,
      updatedAt: new Date().toISOString(),
    };
    const written = persistCart(nextCart);
    if (!written.ok) return { ok: false, error: written.error };
    setCart(nextCart);
    return { ok: true };
  }, [persistCart]);

  const removeCoupon = useCallback(() => {
    if (!cart.couponCode) return { ok: true };
    const nextCart = { ...cart, couponCode: null, updatedAt: new Date().toISOString() };
    const written = persistCart(nextCart);
    if (!written.ok) return { ok: false, error: written.error };
    setCart(nextCart);
    return { ok: true };
  }, [cart, persistCart]);

  const applyCoupon = useCallback(
    (code) => {
      const raw = String(code ?? '').trim().toUpperCase();
      if (!raw) return { ok: false, error: 'Enter a coupon code.' };
      const validLines = pricing.lines.filter((l) => l.valid);
      if (validLines.length === 0) {
        return { ok: false, error: 'Add items before applying a coupon' };
      }
      const offer = offers.find((o) => o.code === raw);
      if (!offer) return { ok: false, error: 'Invalid coupon code.' };
      if (!offer.enabled) return { ok: false, error: 'This coupon is disabled.' };
      const today = getTodayLocalDate();
      if (offer.expiresAt && offer.expiresAt < today) {
        return { ok: false, error: 'This coupon has expired.' };
      }
      if (cart.couponCode === raw) {
        return { ok: false, error: 'This coupon is already applied.' };
      }
      const nextCart = { ...cart, couponCode: raw, updatedAt: new Date().toISOString() };
      const written = persistCart(nextCart);
      if (!written.ok) return { ok: false, error: written.error };
      setCart(nextCart);
      return { ok: true, message: `Coupon ${raw} applied.` };
    },
    [offers, pricing.lines, cart, persistCart],
  );

  const value = useMemo(
    () => ({
      lines: pricing.lines,
      itemCount: pricing.itemCount,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      deliveryCharge: pricing.deliveryCharge,
      grandTotal: pricing.grandTotal,
      appliedCoupon: pricing.appliedOffer,
      couponStatus: pricing.couponStatus,
      couponError: pricing.couponError,
      invalidReasons: pricing.invalidReasons,
      checkoutAllowed: pricing.checkoutAllowed,
      couponCode: cart.couponCode,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    }),
    [pricing, cart.couponCode, addItem, updateQuantity, removeItem, clearCart, applyCoupon, removeCoupon],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider.');
  return ctx;
}

export default CartContext;
