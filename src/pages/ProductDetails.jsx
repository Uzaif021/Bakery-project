import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductGallery from '../components/products/ProductGallery.jsx';
import ProductGrid from '../components/products/ProductGrid.jsx';
import QuickViewModal from '../components/products/QuickViewModal.jsx';
import { Icon, StarRating } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCartFeedback, useWishlistFeedback } from '../hooks/useShopFeedback.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import {
  CAKE_CREAMS,
  CAKE_FLAVORS,
  CAKE_SIZES,
  DEFAULT_CUSTOMIZATION,
  DEMO_DISCLOSURES,
  ROUTES,
} from '../utils/constants.js';
import {
  formatPKR,
  getDiscountPercent,
  getSizeAdjustment,
} from '../utils/pricing.js';
import {
  getProductStockStatus,
  getRelatedProducts,
  getStockStatusLabel,
  isProductPurchasable,
} from '../utils/catalog.js';
import { formatDisplayDate } from '../utils/helpers.js';

const STOCK_STYLES = {
  in_stock: 'bg-emerald-50 text-emerald-800',
  low_stock: 'bg-amber-50 text-amber-900',
  out_of_stock: 'bg-red-50 text-red-700',
};

function Stars({ value }) {
  return (
    <span
      role="img"
      className="inline-flex items-center gap-0.5 text-caramel"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((s) => (
        <Icon
          key={s}
          name="star"
          className={`h-4 w-4 ${s <= value ? '' : 'opacity-25'}`}
        />
      ))}
    </span>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { products, categories, reviews } = useData();
  const { isWishlisted } = useWishlist();
  const { addToCart } = useCartFeedback();
  const { toggleWishlist } = useWishlistFeedback();

  const product = products.find((p) => p.id === id) || null;
  useDocumentTitle(product ? product.name : 'Product Not Found');

  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState(DEFAULT_CUSTOMIZATION);
  const [formError, setFormError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Reset local selections when navigating to a different product.
  useEffect(() => {
    setQuantity(1);
    setCustomization(DEFAULT_CUSTOMIZATION);
    setFormError('');
  }, [id]);

  const category = product ? categories.find((c) => c.id === product.categoryId) : null;
  const approvedReviews = useMemo(
    () =>
      product
        ? reviews
            .filter((r) => r.productId === product.id && r.status === 'approved')
            .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        : [],
    [reviews, product],
  );
  const related = useMemo(
    () => (product ? getRelatedProducts(product, products, 4) : []),
    [product, products],
  );

  if (!product) {
    return (
      <section className="bg-cream py-12 sm:py-16">
        <div className="container-page">
          <Breadcrumb
            items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Shop', to: ROUTES.SHOP }, { label: 'Product not found' }]}
            className="mb-6"
          />
          <EmptyState
            icon="cake"
            title="We couldn't find that product"
            message="It may have been removed from our menu or the link might be incorrect. Browse the shop to discover something freshly baked."
            action={{ label: 'Back to Shop', to: ROUTES.SHOP, icon: 'store' }}
          />
        </div>
      </section>
    );
  }

  const discount = getDiscountPercent(product.previousPrice, product.price);
  const stockStatus = getProductStockStatus(product);
  const purchasable = isProductPurchasable(product);
  const wishlisted = isWishlisted(product.id);
  const stock = Number(product.stock) || 0;
  const maxQty = Math.max(1, stock);

  const unitPrice = product.customizable
    ? product.price + getSizeAdjustment(customization.size)
    : product.price;
  const lineTotal = unitPrice * quantity;

  const updateCustomization = (field, value) => {
    setCustomization((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handleAddToCart = () => {
    if (!purchasable) {
      setFormError(
        !product.available
          ? 'This product is currently unavailable.'
          : 'This product is out of stock right now.',
      );
      return;
    }
    if (quantity < 1) {
      setFormError('Please choose a quantity of at least 1.');
      return;
    }
    if (quantity > stock) {
      setFormError(`Only ${stock} of ${product.name} available.`);
      return;
    }
    if (product.customizable && customization.message.length > 80) {
      setFormError('Cake message must be 80 characters or fewer.');
      return;
    }
    if (product.customizable && customization.specialInstructions.length > 300) {
      setFormError('Special instructions must be 300 characters or fewer.');
      return;
    }
    const options = product.customizable
      ? { quantity, customization }
      : { quantity };
    const result = addToCart(product, options, `${product.name} added to your cart.`);
    if (result.ok) setFormError('');
  };

  return (
    <>
      <section className="bg-cream py-8 sm:py-10">
        <div className="container-page">
          <Breadcrumb
            items={[
              { label: 'Home', to: ROUTES.HOME },
              { label: 'Shop', to: ROUTES.SHOP },
              ...(category
                ? [{ label: category.name, to: `${ROUTES.SHOP}?category=${encodeURIComponent(category.id)}` }]
                : []),
              { label: product.name },
            ]}
            className="mb-6"
          />

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Gallery */}
            <div className="min-w-0">
              <ProductGallery images={product.images} name={product.name} />
              <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-beige bg-white p-4 text-sm text-dark/75 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Icon name="truck" className="h-5 w-5 shrink-0 text-chocolate" />
                  <span>Free delivery above Rs. 3,000</span>
                </div>
                <div className="flex items-center gap-2">
                  <Icon name="leaf" className="h-5 w-5 shrink-0 text-chocolate" />
                  <span>Baked fresh to order</span>
                </div>
                <div className="flex items-center gap-2">
                  <Icon name="bag" className="h-5 w-5 shrink-0 text-chocolate" />
                  <span>Cash on Delivery</span>
                </div>
              </div>
            </div>

            {/* Summary & purchase panel */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {category ? (
                  <Link
                    to={`${ROUTES.SHOP}?category=${encodeURIComponent(category.id)}`}
                    className="eyebrow transition hover:text-chocolate"
                  >
                    {category.name}
                  </Link>
                ) : null}
                <span className="text-dark/25" aria-hidden="true">
                  •
                </span>
                <span className="text-xs text-dark/70">SKU: {product.sku}</span>
              </div>

              <h1 className="mt-2 font-heading text-3xl font-bold leading-tight text-dark sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StarRating rating={product.rating} />
                <span className="text-xs text-dark/70">
                  {approvedReviews.length > 0
                    ? `${approvedReviews.length} customer ${approvedReviews.length === 1 ? 'review' : 'reviews'}`
                    : 'No customer reviews yet'}
                </span>
                <span className={`pill ${STOCK_STYLES[stockStatus]}`}>{getStockStatusLabel(stockStatus)}</span>
                {product.isBestSeller ? <span className="pill bg-caramel/40 text-dark">Best Seller</span> : null}
                {product.isFeatured ? <span className="pill bg-cream text-chocolate">Featured</span> : null}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-heading text-3xl font-bold text-chocolate">{formatPKR(unitPrice)}</span>
                {!product.customizable &&
                product.previousPrice &&
                product.previousPrice > product.price ? (
                  <>
                    <span className="text-lg text-dark/70 line-through">
                      {formatPKR(product.previousPrice)}
                    </span>
                    <span className="pill bg-chocolate text-white">Save {discount}%</span>
                  </>
                ) : null}
                {product.customizable && customization.size !== 'Small' ? (
                  <span className="text-xs text-dark/70">
                    Base {formatPKR(product.price)} + {formatPKR(getSizeAdjustment(customization.size))}{' '}
                    {customization.size} size
                  </span>
                ) : null}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-dark/75 sm:text-base">{product.description}</p>

              {!purchasable ? (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {!product.available
                      ? 'This product is currently unavailable. It will be back soon — explore related treats below.'
                      : 'This product is out of stock right now. Explore related treats below or check back soon.'}
                  </span>
                </div>
              ) : null}

              {/* Customization */}
              {product.customizable ? (
                <fieldset className="mt-6 space-y-5 rounded-2xl border border-caramel/70 bg-white p-5">
                  <legend className="px-1 font-heading text-lg font-semibold text-dark">
                    Make it yours
                  </legend>

                  <div>
                    <span className="field-label" id="size-label">
                      Cake Size<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                    </span>
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="size-label">
                      {CAKE_SIZES.map((size) => {
                        const adj = getSizeAdjustment(size);
                        const checked = customization.size === size;
                        return (
                          <label
                            key={size}
                            className={`flex cursor-pointer flex-col items-center rounded-xl border-2 px-2 py-3 text-center transition ${
                              checked
                                ? 'border-chocolate bg-cream'
                                : 'border-beige bg-white hover:border-caramel'
                            }`}
                          >
                            <input
                              type="radio"
                              name="cake-size"
                              value={size}
                              checked={checked}
                              onChange={() => updateCustomization('size', size)}
                              className="sr-only"
                            />
                            <span className="text-sm font-semibold text-dark">{size}</span>
                            <span className="mt-0.5 text-xs text-dark/70">
                              {adj === 0 ? formatPKR(product.price) : `+${formatPKR(adj)}`}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cake-flavor" className="field-label">
                        Flavor<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                      </label>
                      <select
                        id="cake-flavor"
                        value={customization.flavor}
                        onChange={(event) => updateCustomization('flavor', event.target.value)}
                        className="field-input"
                      >
                        {CAKE_FLAVORS.map((flavor) => (
                          <option key={flavor} value={flavor}>
                            {flavor}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="cake-cream" className="field-label">
                        Cream<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                      </label>
                      <select
                        id="cake-cream"
                        value={customization.cream}
                        onChange={(event) => updateCustomization('cream', event.target.value)}
                        className="field-input"
                      >
                        {CAKE_CREAMS.map((cream) => (
                          <option key={cream} value={cream}>
                            {cream}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cake-message" className="field-label">
                      Cake message
                    </label>
                    <input
                      id="cake-message"
                      type="text"
                      value={customization.message}
                      onChange={(event) => updateCustomization('message', event.target.value)}
                      maxLength={80}
                      placeholder="e.g. Happy Birthday, Sara!"
                      className="field-input"
                      aria-describedby="cake-message-hint"
                    />
                    <p id="cake-message-hint" className="field-hint flex justify-between gap-2">
                      <span>Piped on top of the cake. Up to 80 characters.</span>
                      <span className="shrink-0 font-medium">
                        {customization.message.length}/80
                      </span>
                    </p>
                  </div>

                  <div>
                    <label htmlFor="cake-instructions" className="field-label">
                      Special instructions
                    </label>
                    <textarea
                      id="cake-instructions"
                      rows={3}
                      value={customization.specialInstructions}
                      onChange={(event) => updateCustomization('specialInstructions', event.target.value)}
                      maxLength={300}
                      placeholder="Allergies, colour preferences, or anything else we should know…"
                      className="field-input"
                      aria-describedby="cake-instructions-hint"
                    />
                    <p id="cake-instructions-hint" className="field-hint flex justify-between gap-2">
                      <span>Optional notes for our bakers. Up to 300 characters.</span>
                      <span className="shrink-0 font-medium">
                        {customization.specialInstructions.length}/300
                      </span>
                    </p>
                  </div>
                </fieldset>
              ) : null}

              {/* Quantity + actions */}
              <div className="mt-6 rounded-2xl border border-beige bg-white p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="field-label" id="qty-label">
                      Quantity
                    </span>
                    <div
                      className="inline-flex items-center rounded-full border border-beige bg-cream/50"
                      role="group"
                      aria-labelledby="qty-label"
                    >
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1 || !purchasable}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-chocolate transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Icon name="minus" className="h-4 w-4" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={maxQty}
                        value={quantity}
                        onChange={(event) => {
                          const raw = Number(event.target.value);
                          if (!Number.isFinite(raw)) return;
                          setQuantity(Math.min(maxQty, Math.max(1, Math.round(raw))));
                        }}
                        disabled={!purchasable}
                        aria-label="Quantity"
                        className="w-12 border-0 bg-transparent p-0 text-center text-sm font-semibold text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        disabled={quantity >= maxQty || !purchasable}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-chocolate transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Icon name="plus" className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="field-hint">
                      {stock > 0 ? `${stock} in stock` : 'Currently out of stock'}
                      {stock > 0 && stock <= 5 ? ' — low stock, order soon!' : ''}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-medium uppercase tracking-wider text-dark/70">Line total</p>
                    <p className="font-heading text-2xl font-bold text-chocolate" aria-live="polite">
                      {formatPKR(lineTotal)}
                    </p>
                  </div>
                </div>

                {formError ? (
                  <p role="alert" className="field-error">
                    <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {formError}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    onClick={handleAddToCart}
                    disabled={!purchasable}
                    size="lg"
                    icon="cart"
                    className="flex-1"
                  >
                    {purchasable ? 'Add to Cart' : 'Currently Unavailable'}
                  </Button>
                  <Button
                    onClick={() => toggleWishlist(product)}
                    variant="secondary"
                    size="lg"
                    icon={wishlisted ? 'heartFilled' : 'heart'}
                    aria-pressed={wishlisted}
                  >
                    {wishlisted ? 'In Wishlist' : 'Add to Wishlist'}
                  </Button>
                </div>

                <Link
                  to={ROUTES.CART}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
                >
                  <Icon name="bag" className="h-4 w-4" /> View your cart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Approved reviews */}
      <section className="border-t border-beige bg-white py-12" aria-labelledby="product-reviews-heading">
        <div className="container-page">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Customer feedback</p>
              <h2 id="product-reviews-heading" className="section-title mt-2">
                Reviews
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-caramel/70 bg-cream px-4 py-1.5 text-xs font-medium text-dark/70">
              <Icon name="info" className="h-3.5 w-3.5 text-chocolate" />
              {DEMO_DISCLOSURES.reviews}
            </p>
          </div>

          {approvedReviews.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-caramel/70 bg-cream/50 px-5 py-8 text-center">
              <p className="font-heading text-lg font-semibold text-dark">No approved reviews yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-dark/70">
                This treat hasn&apos;t been reviewed yet. Sample reviews for other products live on their
                own pages.
              </p>
            </div>
          ) : (
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {approvedReviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-beige bg-cream/40 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-chocolate text-xs font-bold text-white"
                      >
                        {review.customerName
                          .split(' ')
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </span>
                      <div className="leading-tight">
                        <p className="text-sm font-semibold text-dark">{review.customerName}</p>
                        <p className="text-xs text-dark/70">{formatDisplayDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-dark/75">{review.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 ? (
        <section className="bg-cream py-12" aria-labelledby="related-products-heading">
          <div className="container-page">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">You may also like</p>
                <h2 id="related-products-heading" className="section-title mt-2">
                  Related Products
                </h2>
              </div>
              <Link
                to={`${ROUTES.SHOP}${category ? `?category=${encodeURIComponent(category.id)}` : ''}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-chocolate underline-offset-4 hover:underline"
              >
                More {category ? category.name : 'products'}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
            <ProductGrid products={related} onQuickView={setQuickViewProduct} className="mt-6" />
          </div>
        </section>
      ) : null}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}
