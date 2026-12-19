import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants.js';
import { createStorage, readStore } from '../utils/storage.js';
import { validateStoreValue, validateWishlist } from '../utils/validation.js';
import { getProductStockStatus, isProductPurchasable } from '../utils/catalog.js';
import { useData } from './DataContext.jsx';
import { useCart } from './CartContext.jsx';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { products } = useData();
  const { addItem } = useCart();
  const [storage] = useState(() => createStorage());
  const [wishlist, setWishlist] = useState(() => readStore(STORAGE_KEYS.WISHLIST));

  const persist = useCallback(
    (next) => {
      if (!validateWishlist(next) || !validateStoreValue(STORAGE_KEYS.WISHLIST, next)) {
        return { ok: false, error: 'Wishlist data failed validation and was not saved.' };
      }
      return storage.write(STORAGE_KEYS.WISHLIST, next);
    },
    [storage],
  );

  // Prune product ids that no longer exist whenever the catalog changes (no toast loop).
  useEffect(() => {
    if (wishlist.productIds.length === 0) return;
    const existing = new Set(products.map((p) => p.id));
    const pruned = wishlist.productIds.filter((id) => existing.has(id));
    if (pruned.length === wishlist.productIds.length) return;
    const next = { productIds: pruned, updatedAt: new Date().toISOString() };
    if (validateWishlist(next)) {
      const written = storage.write(STORAGE_KEYS.WISHLIST, next);
      if (written.ok) setWishlist(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const items = useMemo(() => {
    return wishlist.productIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean)
      .map((product) => ({
        product,
        available: isProductPurchasable(product),
        stockStatus: getProductStockStatus(product),
      }));
  }, [wishlist.productIds, products]);

  const isWishlisted = useCallback(
    (productId) => wishlist.productIds.includes(productId),
    [wishlist.productIds],
  );

  const toggleWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'This product is no longer available.' };
      const exists = wishlist.productIds.includes(productId);
      const nextIds = exists
        ? wishlist.productIds.filter((id) => id !== productId)
        : [...wishlist.productIds, productId];
      const next = { productIds: nextIds, updatedAt: new Date().toISOString() };
      const written = persist(next);
      if (!written.ok) return { ok: false, error: written.error };
      setWishlist(next);
      return { ok: true, added: !exists };
    },
    [products, wishlist.productIds, persist],
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      if (!wishlist.productIds.includes(productId)) {
        return { ok: false, error: 'This product is not in your wishlist.' };
      }
      const next = {
        productIds: wishlist.productIds.filter((id) => id !== productId),
        updatedAt: new Date().toISOString(),
      };
      const written = persist(next);
      if (!written.ok) return { ok: false, error: written.error };
      setWishlist(next);
      return { ok: true };
    },
    [wishlist.productIds, persist],
  );

  const moveToCart = useCallback(
    (productId, options = {}) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'This product is no longer available.' };
      const added = addItem(productId, options);
      if (!added.ok) return added;
      const next = {
        productIds: wishlist.productIds.filter((id) => id !== productId),
        updatedAt: new Date().toISOString(),
      };
      const written = persist(next);
      if (!written.ok) {
        // The cart add succeeded; report the wishlist persistence issue clearly.
        return { ok: false, error: written.error };
      }
      setWishlist(next);
      const baseMessage = `${product.name} was moved to your cart.`;
      return { ok: true, message: added.message ? `${baseMessage} ${added.message}` : baseMessage };
    },
    [products, addItem, wishlist.productIds, persist],
  );

  const value = useMemo(
    () => ({
      productIds: wishlist.productIds,
      items,
      count: items.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      moveToCart,
    }),
    [wishlist.productIds, items, isWishlisted, toggleWishlist, removeFromWishlist, moveToCart],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider.');
  return ctx;
}

export default WishlistContext;
