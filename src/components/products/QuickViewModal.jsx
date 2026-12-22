import { Link } from 'react-router-dom';
import Modal from '../common/Modal.jsx';
import ProductImage from '../common/ProductImage.jsx';
import Button from '../common/Button.jsx';
import { Icon, StarRating } from '../common/Icons.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCartFeedback, useWishlistFeedback } from '../../hooks/useShopFeedback.js';
import { formatPKR, getDiscountPercent, normalizeCustomization } from '../../utils/pricing.js';
import { getProductStockStatus, getStockStatusLabel, isProductPurchasable } from '../../utils/catalog.js';

export default function QuickViewModal({ product, onClose }) {
  const { categories } = useData();
  const { isWishlisted } = useWishlist();
  const { addToCart } = useCartFeedback();
  const { toggleWishlist } = useWishlistFeedback();

  if (!product) return null;

  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.previousPrice, product.price);
  const stockStatus = getProductStockStatus(product);
  const purchasable = isProductPurchasable(product);
  const wishlisted = isWishlisted(product.id);
  const defaults = normalizeCustomization(undefined).customization;

  const stockStyles = {
    in_stock: 'bg-emerald-50 text-emerald-800',
    low_stock: 'bg-amber-50 text-amber-900',
    out_of_stock: 'bg-red-50 text-red-700',
  };

  const handleAdd = () => {
    if (product.customizable) {
      const result = addToCart(product, { quantity: 1, customization: defaults });
      if (result.ok) onClose();
      return;
    }
    const result = addToCart(product, { quantity: 1 });
    if (result.ok) onClose();
  };

  return (
    <Modal open={Boolean(product)} onClose={onClose} title="Quick View" size="lg">
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        <div>
          <ProductImage
            src={product.images?.[0]}
            alt={product.name}
            className="aspect-[4/3] w-full rounded-2xl border border-beige"
            sizes="(min-width: 640px) 380px, 92vw"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`pill ${stockStyles[stockStatus]}`}>{getStockStatusLabel(stockStatus)}</span>
            {product.customizable ? <span className="pill bg-caramel/40 text-dark">Customizable</span> : null}
            <span className="text-xs text-dark/70">SKU: {product.sku}</span>
          </div>
        </div>

        <div className="flex flex-col">
          <p className="eyebrow">{category?.name || 'Bakery'}</p>
          <h3 className="mt-1 font-heading text-2xl font-bold leading-tight text-dark">{product.name}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StarRating rating={product.rating} />
            <span className="text-xs text-dark/70">({product.rating.toFixed(1)} rating)</span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-chocolate">{formatPKR(product.price)}</span>
            {product.previousPrice && product.previousPrice > product.price ? (
              <>
                <span className="text-sm text-dark/70 line-through">{formatPKR(product.previousPrice)}</span>
                <span className="pill bg-chocolate text-white">Save {discount}%</span>
              </>
            ) : null}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-dark/70">{product.description}</p>

          {product.customizable ? (
            <div className="mt-4 rounded-xl border border-caramel/70 bg-cream/70 px-4 py-3 text-xs leading-relaxed text-dark/75">
              <p className="font-semibold text-dark">Customizable cake</p>
              <p className="mt-0.5">
                Choose Small ({formatPKR(product.price)}), Medium (+Rs. 500) or Large (+Rs. 1,000), plus
                flavor, cream and a message up to 80 characters on the product page.
              </p>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              onClick={handleAdd}
              disabled={!purchasable}
              icon="cart"
              aria-label={product.customizable ? `Add ${product.name} with default Small options to cart` : `Add ${product.name} to cart`}
            >
              {purchasable ? (product.customizable ? 'Add Default (Small)' : 'Add to Cart') : 'Out of Stock'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => toggleWishlist(product)}
              icon={wishlisted ? 'heartFilled' : 'heart'}
              aria-pressed={wishlisted}
            >
              {wishlisted ? 'In Wishlist' : 'Add to Wishlist'}
            </Button>
          </div>

          <Link
            to={`/product/${product.id}`}
            onClick={onClose}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
          >
            {product.customizable ? 'Customize on the product page' : 'View full details'}
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
