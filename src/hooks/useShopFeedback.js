import { useCallback } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

/** Wraps cart addItem with user-facing toast feedback. */
export function useCartFeedback() {
  const { addItem } = useCart();
  const toast = useToast();
  const addToCart = useCallback(
    (product, options = {}, successMessage = '') => {
      if (!product) return { ok: false, error: 'Product not found.' };
      const result = addItem(product.id, options);
      if (result.ok) {
        toast.success(result.message || successMessage || `${product.name} added to your cart.`);
      } else {
        toast.error(result.error || 'Could not add this item to your cart.');
      }
      return result;
    },
    [addItem, toast],
  );
  return { addToCart };
}

/** Wraps wishlist toggle with user-facing toast feedback. */
export function useWishlistFeedback() {
  const { toggleWishlist } = useWishlist();
  const toast = useToast();
  const toggle = useCallback(
    (product) => {
      if (!product) return { ok: false, error: 'Product not found.' };
      const result = toggleWishlist(product.id);
      if (result.ok) {
        toast.success(
          result.added
            ? `${product.name} added to your wishlist.`
            : `${product.name} removed from your wishlist.`,
        );
      } else {
        toast.error(result.error || 'Could not update your wishlist.');
      }
      return result;
    },
    [toggleWishlist, toast],
  );
  return { toggleWishlist: toggle };
}

export default useCartFeedback;
