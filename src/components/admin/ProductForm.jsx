import { useRef, useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { Icon } from '../common/Icons.jsx';
import { validateProductForm } from '../../utils/validation.js';
import { compressImageFile, validateImageFile } from '../../utils/image.js';
import {
  CAKE_CATEGORY_IDS,
  MAX_IMAGE_FILE_SIZE,
  MAX_PRODUCT_IMAGES,
} from '../../utils/constants.js';

function initialValues(product) {
  if (!product) {
    return {
      name: '',
      description: '',
      categoryId: '',
      price: '',
      previousPrice: '',
      rating: '4.5',
      stock: '10',
      available: true,
      customizable: false,
      isFeatured: false,
      isBestSeller: false,
      images: [],
    };
  }
  return {
    name: product.name || '',
    description: product.description || '',
    categoryId: product.categoryId || '',
    price: String(product.price ?? ''),
    previousPrice:
      product.previousPrice === null || product.previousPrice === undefined
        ? ''
        : String(product.previousPrice),
    rating: String(product.rating ?? ''),
    stock: String(product.stock ?? ''),
    available: product.available !== false,
    customizable: Boolean(product.customizable),
    isFeatured: Boolean(product.isFeatured),
    isBestSeller: Boolean(product.isBestSeller),
    images: Array.isArray(product.images) ? product.images : [],
  };
}

/**
 * Create/edit product form. `onSubmit(values)` must return `{ ok, error?, errors? }`.
 * `product` is the existing record in edit mode (id/sku/createdAt are preserved by the context).
 */
export default function ProductForm({ product = null, categories = [], onSubmit, onCancel, submitLabel }) {
  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const [values, setValues] = useState(() => initialValues(product));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [imagePath, setImagePath] = useState('');

  const isEdit = Boolean(product);
  const canCustomize = CAKE_CATEGORY_IDS.includes(values.categoryId);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    if (name === 'categoryId') {
      const nextCategoryId = value;
      const nextCanCustomize = CAKE_CATEGORY_IDS.includes(nextCategoryId);
      setValues((prev) => ({
        ...prev,
        categoryId: nextCategoryId,
        customizable: nextCanCustomize ? prev.customizable : false,
      }));
      clearFieldError('categoryId');
      clearFieldError('customizable');
      return;
    }
    setField(name, type === 'checkbox' ? checked : value);
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleImageSelect = async (event) => {
    const files = Array.from(event.target.files || []);
    // Reset the input so selecting the same file again still fires change.
    event.target.value = '';
    if (files.length === 0) return;

    setUploadError('');
    clearFieldError('images');

    const remainingSlots = MAX_PRODUCT_IMAGES - values.images.length;
    if (remainingSlots <= 0) {
      setUploadError(`A product can have at most ${MAX_PRODUCT_IMAGES} images.`);
      return;
    }

    const accepted = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setUploadError(
        `Only ${remainingSlots} more ${remainingSlots === 1 ? 'image fits' : 'images fit'} (max ${MAX_PRODUCT_IMAGES} per product). Extra files were skipped.`,
      );
    }

    setUploading(true);
    const added = [];
    try {
      for (const file of accepted) {
        const basicError = validateImageFile(file);
        if (basicError) {
          setUploadError(basicError);
          continue;
        }
        try {
          // Smaller output keeps browser localStorage usage low (demo app has no backend/file storage).
          const dataUrl = await compressImageFile(file, { maxDimension: 900, quality: 0.72 });
          added.push(dataUrl);
        } catch (err) {
          setUploadError(err instanceof Error && err.message ? err.message : 'The selected image could not be processed.');
        }
      }
    } finally {
      setUploading(false);
    }

    if (added.length > 0) {
      setValues((prev) => ({
        ...prev,
        images: [...prev.images, ...added].slice(0, MAX_PRODUCT_IMAGES),
      }));
    }
  };

  const removeImage = (index) => {
    setValues((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    clearFieldError('images');
    setUploadError('');
  };

  const addImageByPath = () => {
    const nextPath = String(imagePath || '').trim();
    if (!nextPath) {
      setUploadError('Paste a local image path first (for example: /assets/images/products/my-cake.jpg).');
      return;
    }
    if (values.images.length >= MAX_PRODUCT_IMAGES) {
      setUploadError(`A product can have at most ${MAX_PRODUCT_IMAGES} images.`);
      return;
    }
    if (!/^\/assets\/[A-Za-z0-9/_\-.]+$/.test(nextPath)) {
      setUploadError('Use a local app path like /assets/images/products/my-cake.jpg. This avoids browser storage limits.');
      return;
    }
    setValues((prev) => ({ ...prev, images: [...prev.images, nextPath].slice(0, MAX_PRODUCT_IMAGES) }));
    setImagePath('');
    setUploadError('');
    clearFieldError('images');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...values,
      previousPrice: values.previousPrice === '' ? null : values.previousPrice,
    };
    const validation = validateProductForm(payload, categories);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const result = onSubmit ? await onSubmit(payload) : { ok: false, error: 'Nothing to save.' };
      if (result && result.ok === false) {
        if (result.errors) setErrors(result.errors);
        setFormError(result.error || 'The product could not be saved.');
        focusFirstInvalid();
      }
    } catch (err) {
      setFormError(err instanceof Error && err.message ? err.message : 'The product could not be saved.');
    } finally {
      setSubmitting(false);
    }
  };

  const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      {/* Basic info */}
      <section className="card p-5 sm:p-6" aria-labelledby="product-basic-heading">
        <h2 id="product-basic-heading" className="font-heading text-xl font-semibold text-dark">
          Basic Information
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Product Name"
            name="name"
            required
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="e.g. Chocolate Fudge Cake"
            maxLength={80}
            containerClassName="sm:col-span-2"
          />
          <Input
            label="Description"
            name="description"
            as="textarea"
            rows={4}
            required
            value={values.description}
            onChange={handleChange}
            error={errors.description}
            placeholder="Describe the product, its flavours and what makes it special…"
            maxLength={600}
            hint={`${values.description.length}/600 characters (min 10).`}
            containerClassName="sm:col-span-2"
          />
          <div>
            <label htmlFor="product-category" className="field-label">
              Category<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
            </label>
            <select
              id="product-category"
              name="categoryId"
              required
              value={values.categoryId}
              onChange={handleChange}
              aria-invalid={errors.categoryId ? 'true' : undefined}
              aria-describedby={errors.categoryId ? 'product-category-error' : undefined}
              className={`field-input ${errors.categoryId ? 'field-input-error' : ''}`}
            >
              <option value="">Select a category</option>
              {sortedCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId ? (
              <p id="product-category-error" role="alert" className="field-error">
                {errors.categoryId}
              </p>
            ) : null}
            <p className="field-hint">
              Only birthday, wedding and chocolate cakes can be marked customizable.
            </p>
          </div>
          <Input
            label="Rating (0 – 5)"
            name="rating"
            type="number"
            inputMode="decimal"
            required
            min="0"
            max="5"
            step="0.1"
            value={values.rating}
            onChange={handleChange}
            error={errors.rating}
            hint="Up to one decimal place, e.g. 4.7."
          />
        </div>
      </section>

      {/* Pricing & stock */}
      <section className="card p-5 sm:p-6" aria-labelledby="product-pricing-heading">
        <h2 id="product-pricing-heading" className="font-heading text-xl font-semibold text-dark">
          Pricing &amp; Stock
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Input
            label="Price (PKR)"
            name="price"
            type="number"
            inputMode="numeric"
            required
            min="1"
            step="1"
            value={values.price}
            onChange={handleChange}
            error={errors.price}
            placeholder="e.g. 2500"
            hint="Whole rupees, greater than 0."
          />
          <Input
            label="Previous Price (PKR)"
            name="previousPrice"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            optionalTag
            value={values.previousPrice}
            onChange={handleChange}
            error={errors.previousPrice}
            placeholder="e.g. 2800"
            hint="Shown struck-through when higher than the price."
          />
          <Input
            label="Stock Quantity"
            name="stock"
            type="number"
            inputMode="numeric"
            required
            min="0"
            step="1"
            value={values.stock}
            onChange={handleChange}
            error={errors.stock}
            placeholder="e.g. 12"
            hint="0 = Out of Stock, 1–5 = Low Stock."
          />
        </div>
      </section>

      {/* Images */}
      <section className="card p-5 sm:p-6" aria-labelledby="product-images-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="product-images-heading" className="font-heading text-xl font-semibold text-dark">
            Product Images
          </h2>
          <span className="text-xs text-dark/55">
            {values.images.length} / {MAX_PRODUCT_IMAGES} images
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-dark/60">
          Upload a PNG, JPEG, WebP, GIF or AVIF image up to 5 MB. Images are resized and compressed in your
          browser, then saved locally with the product — nothing is uploaded to a server.
        </p>

        <div className="mt-4">
          <input
            ref={fileInputRef}
            id="product-image-input"
            type="file"
            aria-label="Upload product images"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            multiple
            className="sr-only"
            onChange={handleImageSelect}
            disabled={uploading || values.images.length >= MAX_PRODUCT_IMAGES}
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || values.images.length >= MAX_PRODUCT_IMAGES}
              className="btn-secondary"
            >
              {uploading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-chocolate border-t-transparent" aria-hidden="true" />
              ) : (
                <Icon name="upload" className="h-4 w-4" />
              )}
              {uploading ? 'Processing image…' : 'Upload Images'}
            </button>
            <span className="text-xs text-dark/55">
              {values.images.length >= MAX_PRODUCT_IMAGES
                ? 'Maximum reached — remove an image to add another.'
                : `You can add ${MAX_PRODUCT_IMAGES - values.images.length} more.`}
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-beige bg-cream/40 p-3">
            <label htmlFor="product-image-path" className="field-label">
              Or add local image path (recommended)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="product-image-path"
                type="text"
                value={imagePath}
                onChange={(event) => setImagePath(event.target.value)}
                className="field-input"
                placeholder="/assets/images/products/my-cake.jpg"
              />
              <button type="button" onClick={addImageByPath} className="btn-secondary shrink-0">
                <Icon name="plus" className="h-4 w-4" /> Add Path
              </button>
            </div>
            <p className="mt-1.5 text-xs text-dark/55">
              Local paths do not use browser storage quota. Use this when uploads fail due to storage limits.
            </p>
          </div>

          {uploadError ? (
            <p role="alert" className="field-error">
              <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {uploadError}
            </p>
          ) : null}
          {errors.images ? (
            <p role="alert" className="field-error">
              <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {errors.images}
            </p>
          ) : null}
        </div>

        {values.images.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-caramel/70 bg-cream/50 px-4 py-8 text-center text-sm text-dark/60">
            <Icon name="image" className="mx-auto h-8 w-8 text-chocolate/60" />
            <p className="mt-2">No images yet. Upload at least one image for this product.</p>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {values.images.map((src, index) => (
              <li
                key={`${index}-${src.slice(-24)}`}
                className="group relative overflow-hidden rounded-xl border border-beige bg-cream/40"
              >
                <img
                  src={src}
                  alt={`Product image ${index + 1} preview`}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-chocolate px-2 py-0.5 text-[10px] font-semibold text-white">
                    Main
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-700 shadow-soft transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  aria-label={`Remove image ${index + 1}`}
                >
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Options */}
      <section className="card p-5 sm:p-6" aria-labelledby="product-options-heading">
        <h2 id="product-options-heading" className="font-heading text-xl font-semibold text-dark">
          Availability &amp; Options
        </h2>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige bg-cream/40 p-3.5">
            <input
              type="checkbox"
              name="available"
              checked={values.available}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 accent-chocolate"
            />
            <span>
              <span className="block text-sm font-semibold text-dark">Available for purchase</span>
              <span className="mt-0.5 block text-xs text-dark/60">
                Unchecked products show as unavailable and cannot be added to the cart.
              </span>
            </span>
          </label>

          <label
            className={`flex items-start gap-3 rounded-xl border border-beige p-3.5 ${
              canCustomize ? 'cursor-pointer bg-cream/40' : 'cursor-not-allowed bg-beige/30 opacity-70'
            }`}
          >
            <input
              type="checkbox"
              name="customizable"
              checked={values.customizable && canCustomize}
              onChange={handleChange}
              disabled={!canCustomize}
              aria-describedby="customizable-hint"
              className="mt-0.5 h-4 w-4 accent-chocolate"
            />
            <span>
              <span className="block text-sm font-semibold text-dark">Customizable cake</span>
              <span id="customizable-hint" className="mt-0.5 block text-xs text-dark/60">
                {canCustomize
                  ? 'Adds size (Small/Medium/Large), flavour, cream, message and instructions.'
                  : 'Only available for Birthday Cakes, Wedding Cakes and Chocolate Cakes.'}
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige bg-cream/40 p-3.5">
            <input
              type="checkbox"
              name="isFeatured"
              checked={values.isFeatured}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 accent-chocolate"
            />
            <span>
              <span className="block text-sm font-semibold text-dark">Featured product</span>
              <span className="mt-0.5 block text-xs text-dark/60">
                Prefer this product in the home page Featured Products section.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige bg-cream/40 p-3.5">
            <input
              type="checkbox"
              name="isBestSeller"
              checked={values.isBestSeller}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 accent-chocolate"
            />
            <span>
              <span className="block text-sm font-semibold text-dark">Best seller</span>
              <span className="mt-0.5 block text-xs text-dark/60">
                Show this product in the home page Best Sellers section.
              </span>
            </span>
          </label>
        </div>
        {errors.customizable ? (
          <p role="alert" className="field-error">
            {errors.customizable}
          </p>
        ) : null}
        {isEdit ? (
          <p className="mt-3 text-xs text-dark/55">
            SKU <span className="font-mono font-semibold text-dark/70">{product.sku}</span> is preserved when
            editing.
          </p>
        ) : null}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" loading={submitting} icon="check">
          {submitLabel || (isEdit ? 'Save Changes' : 'Add Product')}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" size="lg" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-dark/50">Maximum file size: {Math.round(MAX_IMAGE_FILE_SIZE / (1024 * 1024))} MB per image.</p>
    </form>
  );
}
