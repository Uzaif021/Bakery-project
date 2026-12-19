// Field, form and schema validators. Pure, Node-safe, single source of validation rules.
import {
  ORDER_STATUSES,
  REVIEW_STATUSES,
  ROLES,
  DELIVERY_TIME_SLOTS,
  PAYMENT_METHODS,
  CAKE_SIZES,
  CAKE_FLAVORS,
  CAKE_CREAMS,
  CAKE_CATEGORY_IDS,
  STORAGE_KEYS,
  MAX_PRODUCT_IMAGES,
  MIN_PRODUCT_IMAGES,
  SEED_VERSION,
  SCHEMA_VERSION,
} from './constants.js';
import { parseDateOnly } from './helpers.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_RE = /^\+?[\d\s-]+$/;
const POSTAL_RE = /^\d{5}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const OFFER_CODE_RE = /^[A-Z0-9]{3,20}$/;
const ORDER_ID_RE = /^SC-\d{6}-[A-Z0-9]{4}$/;
const LOCAL_ASSET_RE = /^\/assets\/[A-Za-z0-9/_\-.]+$/;
const DATA_URL_RE = /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=\s]+$/;

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isIntegerNumber(v) {
  return typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v);
}

function numeric(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return NaN;
}

function finalize(errors) {
  return { valid: Object.keys(errors).length === 0, errors };
}

// ---------------------------------------------------------------------------
// Field validators (return '' when valid, otherwise a user-readable message)
// ---------------------------------------------------------------------------

export function required(value, label = 'This field') {
  if (value === null || value === undefined) return `${label} is required.`;
  if (typeof value === 'string' && value.trim() === '') return `${label} is required.`;
  return '';
}

export function validateEmail(value) {
  const v = String(value ?? '').trim();
  if (!v) return 'Email address is required.';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address.';
  return '';
}

export function validatePhone(value) {
  const v = String(value ?? '').trim();
  if (!v) return 'Phone number is required.';
  if (!PHONE_CHARS_RE.test(v)) return 'Enter a valid phone number (10–15 digits).';
  const digits = v.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid phone number (10–15 digits).';
  }
  return '';
}

export function validatePostalCode(value) {
  const v = String(value ?? '').trim();
  if (!v) return 'Postal code is required.';
  if (!POSTAL_RE.test(v)) return 'Postal code must be exactly 5 digits.';
  return '';
}

export function validateName(value, min = 2, max = 60, label = 'Name') {
  const v = String(value ?? '').trim();
  if (!v) return `${label} is required.`;
  if (v.length < min) return `${label} must be at least ${min} characters.`;
  if (v.length > max) return `${label} must be ${max} characters or fewer.`;
  return '';
}

export function validatePassword(value) {
  const v = String(value ?? '');
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) {
    return 'Password must include at least one letter and one digit.';
  }
  return '';
}

export function validateUrl(value) {
  const v = String(value ?? '').trim();
  if (!v) return '';
  try {
    const url = new URL(v);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return 'Enter a valid URL starting with http:// or https://.';
    }
    if (!url.hostname) return 'Enter a valid URL starting with http:// or https://.';
    return '';
  } catch {
    return 'Enter a valid URL starting with http:// or https://.';
  }
}

export function validateDateNotPast(dateStr, todayStr) {
  const v = String(dateStr ?? '').trim();
  if (!v) return 'Delivery date is required.';
  if (!DATE_RE.test(v) || !parseDateOnly(v)) return 'Enter a valid date (YYYY-MM-DD).';
  if (todayStr && v < todayStr) return 'Delivery date cannot be in the past.';
  return '';
}

export function validatePrice(value) {
  const n = numeric(value);
  if (!Number.isFinite(n)) return 'Price is required.';
  if (!Number.isInteger(n)) return 'Price must be a whole number of rupees.';
  if (n < 1) return 'Price must be at least Rs. 1.';
  if (n > 1000000) return 'Price cannot exceed Rs. 1,000,000.';
  return '';
}

export function validateStock(value) {
  const n = numeric(value);
  if (!Number.isFinite(n)) return 'Stock quantity is required.';
  if (!Number.isInteger(n)) return 'Stock must be a whole number.';
  if (n < 0) return 'Stock cannot be negative.';
  if (n > 100000) return 'Stock cannot exceed 100,000.';
  return '';
}

export function validateDiscountPercent(value) {
  const n = numeric(value);
  if (!Number.isFinite(n)) return 'Discount percentage is required.';
  if (!Number.isInteger(n)) return 'Discount percentage must be a whole number.';
  if (n < 1) return 'Discount percentage must be at least 1.';
  if (n > 100) return 'Discount percentage cannot exceed 100.';
  return '';
}

export function validateImageDataUrl(value) {
  const v = String(value ?? '').trim();
  if (!v) return 'Image is missing.';
  if (LOCAL_ASSET_RE.test(v) || DATA_URL_RE.test(v)) return '';
  return 'Image must be a local asset path or an uploaded PNG, JPEG, WebP, GIF or AVIF image.';
}

// ---------------------------------------------------------------------------
// Form validators
// ---------------------------------------------------------------------------

export function validateSignupForm(values = {}) {
  const errors = {};
  const fullNameErr = validateName(values.fullName, 3, 60, 'Full name');
  if (fullNameErr) errors.fullName = fullNameErr;
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;
  const passwordErr = validatePassword(values.password);
  if (passwordErr) errors.password = passwordErr;
  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return finalize(errors);
}

export function validateLoginForm(values = {}) {
  const errors = {};
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;
  if (!values.password) errors.password = 'Password is required.';
  return finalize(errors);
}

export function validateProfileForm(values = {}) {
  const errors = {};
  const fullNameErr = validateName(values.fullName, 3, 60, 'Full name');
  if (fullNameErr) errors.fullName = fullNameErr;
  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  const address = String(values.address ?? '').trim();
  if (address && (address.length < 10 || address.length > 200)) {
    errors.address = 'Address must be between 10 and 200 characters (or left empty).';
  }
  const city = String(values.city ?? '').trim();
  if (city && (city.length < 2 || city.length > 60)) {
    errors.city = 'City must be between 2 and 60 characters (or left empty).';
  }
  const postalCode = String(values.postalCode ?? '').trim();
  if (postalCode && !POSTAL_RE.test(postalCode)) {
    errors.postalCode = 'Postal code must be exactly 5 digits (or left empty).';
  }
  return finalize(errors);
}

export function validatePasswordChangeForm(values = {}) {
  const errors = {};
  if (!values.currentPassword) errors.currentPassword = 'Current password is required.';
  const newErr = validatePassword(values.newPassword);
  if (newErr) errors.newPassword = newErr;
  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your new password.';
  else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return finalize(errors);
}

export function validateCheckoutForm(values = {}, todayStr = '') {
  const errors = {};

  const fullNameErr = validateName(values.fullName, 3, 60, 'Full name');
  if (fullNameErr) errors.fullName = fullNameErr;
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;
  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  const address = String(values.address ?? '').trim();
  if (!address) errors.address = 'Complete address is required.';
  else if (address.length < 10) errors.address = 'Address must be at least 10 characters.';
  else if (address.length > 200) errors.address = 'Address must be 200 characters or fewer.';

  const city = String(values.city ?? '').trim();
  if (!city) errors.city = 'City is required.';
  else if (city.length < 2) errors.city = 'City must be at least 2 characters.';
  else if (city.length > 60) errors.city = 'City must be 60 characters or fewer.';

  const postalCode = String(values.postalCode ?? '').trim();
  if (!postalCode) errors.postalCode = 'Postal code is required.';
  else if (!POSTAL_RE.test(postalCode)) errors.postalCode = 'Postal code must be exactly 5 digits.';

  const dateErr = validateDateNotPast(values.deliveryDate, todayStr);
  if (dateErr) errors.deliveryDate = dateErr;

  if (!values.deliveryTime) errors.deliveryTime = 'Delivery time slot is required.';
  else if (!DELIVERY_TIME_SLOTS.includes(values.deliveryTime)) {
    errors.deliveryTime = 'Please choose one of the available delivery time slots.';
  }

  const notes = String(values.notes ?? '');
  if (notes.length > 300) errors.notes = 'Order notes must be 300 characters or fewer.';

  if (!values.paymentMethod) errors.paymentMethod = 'Please select a payment method.';
  else if (!PAYMENT_METHODS.includes(values.paymentMethod)) {
    errors.paymentMethod = 'Online Payment is unavailable in this demo. Please use Cash on Delivery.';
  }

  return finalize(errors);
}

export function validateContactForm(values = {}) {
  const errors = {};
  const nameErr = validateName(values.name, 2, 60, 'Name');
  if (nameErr) errors.name = nameErr;
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;
  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  const subject = String(values.subject ?? '').trim();
  if (!subject) errors.subject = 'Subject is required.';
  else if (subject.length < 3) errors.subject = 'Subject must be at least 3 characters.';
  else if (subject.length > 100) errors.subject = 'Subject must be 100 characters or fewer.';

  const message = String(values.message ?? '').trim();
  if (!message) errors.message = 'Message is required.';
  else if (message.length < 10) errors.message = 'Message must be at least 10 characters.';
  else if (message.length > 1000) errors.message = 'Message must be 1,000 characters or fewer.';

  return finalize(errors);
}

export function validateNewsletterEmail(email, existingEmails = []) {
  const errors = {};
  const emailErr = validateEmail(email);
  if (emailErr) {
    errors.email = emailErr;
  } else {
    const normalized = String(email).trim().toLowerCase();
    const exists = (existingEmails || []).some(
      (item) => String(item ?? '').trim().toLowerCase() === normalized,
    );
    if (exists) errors.email = 'This email is already subscribed.';
  }
  return finalize(errors);
}

function normalizePreviousPrice(value) {
  if (value === null || value === undefined || value === '') return null;
  return numeric(value);
}

export function validateProductForm(values = {}, categories = []) {
  const errors = {};
  const nameErr = validateName(values.name, 2, 80, 'Product name');
  if (nameErr) errors.name = nameErr;

  const description = String(values.description ?? '').trim();
  if (!description) errors.description = 'Description is required.';
  else if (description.length < 10) errors.description = 'Description must be at least 10 characters.';
  else if (description.length > 600) errors.description = 'Description must be 600 characters or fewer.';

  const priceErr = validatePrice(values.price);
  if (priceErr) errors.price = priceErr;

  const priceNum = numeric(values.price);
  const prevNum = normalizePreviousPrice(values.previousPrice);
  if (prevNum !== null) {
    if (!Number.isFinite(prevNum)) errors.previousPrice = 'Previous price must be a number.';
    else if (!Number.isInteger(prevNum)) errors.previousPrice = 'Previous price must be a whole number of rupees.';
    else if (prevNum <= 0) errors.previousPrice = 'Previous price must be greater than Rs. 0.';
    else if (Number.isFinite(priceNum) && prevNum <= priceNum) {
      errors.previousPrice = 'Previous price must be greater than the current price.';
    }
  }

  const categoryIds = new Set((categories || []).map((c) => c.id));
  if (!values.categoryId) errors.categoryId = 'Category is required.';
  else if (!categoryIds.has(values.categoryId)) errors.categoryId = 'Please choose a valid category.';

  const images = Array.isArray(values.images) ? values.images : [];
  if (images.length < MIN_PRODUCT_IMAGES) errors.images = 'At least one product image is required.';
  else if (images.length > MAX_PRODUCT_IMAGES) {
    errors.images = `A product can have at most ${MAX_PRODUCT_IMAGES} images.`;
  } else {
    const badIndex = images.findIndex((img) => validateImageDataUrl(img) !== '');
    if (badIndex !== -1) errors.images = `Image ${badIndex + 1}: ${validateImageDataUrl(images[badIndex])}`;
  }

  const rating = numeric(values.rating);
  if (!Number.isFinite(rating)) errors.rating = 'Rating is required.';
  else if (rating < 0 || rating > 5) errors.rating = 'Rating must be between 0 and 5.';
  else if (Math.abs(rating * 10 - Math.round(rating * 10)) > 1e-9) {
    errors.rating = 'Rating can have at most one decimal place.';
  }

  const stockErr = validateStock(values.stock);
  if (stockErr) errors.stock = stockErr;

  if (values.customizable === true && !CAKE_CATEGORY_IDS.includes(values.categoryId)) {
    errors.customizable = 'Customization is only available for cake categories.';
  }

  return finalize(errors);
}

export function validateCategoryForm(values = {}, categories = [], editingId = null) {
  const errors = {};
  const nameErr = validateName(values.name, 2, 40, 'Category name');
  if (nameErr) {
    errors.name = nameErr;
  } else {
    const normalized = String(values.name).trim().toLowerCase();
    const duplicate = (categories || []).some(
      (c) =>
        c &&
        c.id !== editingId &&
        String(c.name ?? '').trim().toLowerCase() === normalized,
    );
    if (duplicate) errors.name = 'A category with this name already exists.';
  }

  const description = String(values.description ?? '').trim();
  if (!description) errors.description = 'Description is required.';
  else if (description.length < 5) errors.description = 'Description must be at least 5 characters.';
  else if (description.length > 200) errors.description = 'Description must be 200 characters or fewer.';

  return finalize(errors);
}

export function validateOfferForm(values = {}, offers = [], editingId = null) {
  const errors = {};
  const code = String(values.code ?? '').trim().toUpperCase();
  if (!code) errors.code = 'Coupon code is required.';
  else if (!OFFER_CODE_RE.test(code)) {
    errors.code = 'Coupon code must be 3–20 uppercase letters or digits.';
  } else {
    const duplicate = (offers || []).some(
      (o) => o && o.id !== editingId && String(o.code ?? '').toUpperCase() === code,
    );
    if (duplicate) errors.code = 'This coupon code already exists.';
  }

  const nameErr = validateName(values.name, 2, 60, 'Offer name');
  if (nameErr) errors.name = nameErr;

  const description = String(values.description ?? '').trim();
  if (!description) errors.description = 'Description is required.';
  else if (description.length < 5) errors.description = 'Description must be at least 5 characters.';
  else if (description.length > 160) errors.description = 'Description must be 160 characters or fewer.';

  const discountErr = validateDiscountPercent(values.discountPercent);
  if (discountErr) errors.discountPercent = discountErr;

  const expiresAt = values.expiresAt;
  if (expiresAt !== null && expiresAt !== undefined && String(expiresAt).trim() !== '') {
    const v = String(expiresAt).trim();
    if (!DATE_RE.test(v) || !parseDateOnly(v)) {
      errors.expiresAt = 'Expiry date must be a valid date in YYYY-MM-DD format.';
    }
  }

  return finalize(errors);
}

export function validateSettingsForm(values = {}) {
  const errors = {};
  const nameErr = validateName(values.bakeryName, 2, 60, 'Bakery name');
  if (nameErr) errors.bakeryName = nameErr;

  const tagline = String(values.tagline ?? '').trim();
  if (!tagline) errors.tagline = 'Tagline is required.';
  else if (tagline.length < 5) errors.tagline = 'Tagline must be at least 5 characters.';
  else if (tagline.length > 160) errors.tagline = 'Tagline must be 160 characters or fewer.';

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  const address = String(values.address ?? '').trim();
  if (!address) errors.address = 'Address is required.';
  else if (address.length < 5) errors.address = 'Address must be at least 5 characters.';
  else if (address.length > 200) errors.address = 'Address must be 200 characters or fewer.';

  const cityErr = validateName(values.city, 2, 60, 'City');
  if (cityErr) errors.city = cityErr;

  const hours = values.openingHours || {};
  const daysErr = validateName(hours.weekdays, 2, 60, 'Weekday hours');
  if (daysErr) errors['openingHours.weekdays'] = daysErr;
  const weekendErr = validateName(hours.weekend, 2, 60, 'Weekend hours');
  if (weekendErr) errors['openingHours.weekend'] = weekendErr;

  const charge = numeric(values.deliveryCharge);
  if (!Number.isFinite(charge)) errors.deliveryCharge = 'Delivery charge is required.';
  else if (!Number.isInteger(charge)) errors.deliveryCharge = 'Delivery charge must be a whole number.';
  else if (charge < 0) errors.deliveryCharge = 'Delivery charge cannot be negative.';
  else if (charge > 5000) errors.deliveryCharge = 'Delivery charge cannot exceed Rs. 5,000.';

  const social = values.social || {};
  ['instagram', 'facebook', 'twitter', 'youtube'].forEach((key) => {
    const err = validateUrl(social[key]);
    if (err) errors[`social.${key}`] = err;
  });

  return finalize(errors);
}

// ---------------------------------------------------------------------------
// Schema validators (boolean) used for localStorage integrity checks
// ---------------------------------------------------------------------------

export function validateMeta(value) {
  return (
    isPlainObject(value) &&
    value.schemaVersion === SCHEMA_VERSION &&
    typeof value.seedVersion === 'string' &&
    value.seedVersion.length > 0 &&
    isNonEmptyString(value.initializedAt)
  );
}

export function validateCategory(value) {
  return (
    isPlainObject(value) &&
    isNonEmptyString(value.id) &&
    typeof value.name === 'string' &&
    value.name.trim().length >= 2 &&
    value.name.trim().length <= 40 &&
    isNonEmptyString(value.slug) &&
    typeof value.description === 'string' &&
    value.description.trim().length >= 5 &&
    value.description.trim().length <= 200 &&
    isNonEmptyString(value.createdAt) &&
    isNonEmptyString(value.updatedAt)
  );
}

export function validateProduct(value) {
  if (!isPlainObject(value)) return false;
  if (!isNonEmptyString(value.id) || !isNonEmptyString(value.sku)) return false;
  if (typeof value.name !== 'string' || value.name.trim().length < 2 || value.name.trim().length > 80) return false;
  if (typeof value.description !== 'string' || value.description.trim().length < 10 || value.description.trim().length > 600) return false;
  if (!isIntegerNumber(value.price) || value.price < 1) return false;
  if (value.previousPrice !== null) {
    if (!isIntegerNumber(value.previousPrice) || value.previousPrice <= value.price) return false;
  }
  if (!isNonEmptyString(value.categoryId)) return false;
  if (!Array.isArray(value.images) || value.images.length < MIN_PRODUCT_IMAGES || value.images.length > MAX_PRODUCT_IMAGES) return false;
  if (value.images.some((img) => validateImageDataUrl(img) !== '')) return false;
  if (typeof value.rating !== 'number' || !Number.isFinite(value.rating) || value.rating < 0 || value.rating > 5) return false;
  if (!isIntegerNumber(value.stock) || value.stock < 0 || value.stock > 100000) return false;
  if (typeof value.available !== 'boolean') return false;
  if (typeof value.customizable !== 'boolean') return false;
  if (value.customizable && !CAKE_CATEGORY_IDS.includes(value.categoryId)) return false;
  if (typeof value.isFeatured !== 'boolean') return false;
  if (typeof value.isBestSeller !== 'boolean') return false;
  if (!isNonEmptyString(value.createdAt) || !isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateUser(value) {
  if (!isPlainObject(value)) return false;
  if (!isNonEmptyString(value.id)) return false;
  if (!ROLES.includes(value.role)) return false;
  if (validateName(value.fullName, 3, 60, 'Full name') !== '') return false;
  if (validateEmail(value.email) !== '') return false;
  // Phone may be empty for freshly signed-up customers until they complete their profile.
  if (value.phone !== '' && validatePhone(value.phone) !== '') return false;
  if (!isNonEmptyString(value.passwordHash) || !isNonEmptyString(value.passwordSalt)) return false;
  const address = value.address ?? '';
  if (typeof address !== 'string') return false;
  if (address !== '' && (address.trim().length < 10 || address.trim().length > 200)) return false;
  const city = value.city ?? '';
  if (typeof city !== 'string') return false;
  if (city !== '' && (city.trim().length < 2 || city.trim().length > 60)) return false;
  const postal = value.postalCode ?? '';
  if (typeof postal !== 'string') return false;
  if (postal !== '' && !POSTAL_RE.test(postal)) return false;
  if (!isNonEmptyString(value.createdAt) || !isNonEmptyString(value.updatedAt)) return false;
  return true;
}

function isValidCustomizationSchema(c) {
  return (
    isPlainObject(c) &&
    CAKE_SIZES.includes(c.size) &&
    CAKE_FLAVORS.includes(c.flavor) &&
    CAKE_CREAMS.includes(c.cream) &&
    typeof c.message === 'string' &&
    c.message.length <= 80 &&
    typeof c.specialInstructions === 'string' &&
    c.specialInstructions.length <= 300
  );
}

export function validateCart(value) {
  if (!isPlainObject(value)) return false;
  if (!Array.isArray(value.items)) return false;
  const keys = new Set();
  for (const item of value.items) {
    if (!isPlainObject(item)) return false;
    if (!isNonEmptyString(item.key) || !isNonEmptyString(item.productId)) return false;
    if (keys.has(item.key)) return false;
    keys.add(item.key);
    if (!isIntegerNumber(item.quantity) || item.quantity < 1) return false;
    if (item.customization !== null && !isValidCustomizationSchema(item.customization)) return false;
    if (!isNonEmptyString(item.addedAt)) return false;
  }
  if (value.couponCode !== null && !isNonEmptyString(value.couponCode)) return false;
  if (!isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateWishlist(value) {
  if (!isPlainObject(value)) return false;
  if (!Array.isArray(value.productIds)) return false;
  if (value.productIds.some((id) => !isNonEmptyString(id))) return false;
  if (new Set(value.productIds).size !== value.productIds.length) return false;
  if (!isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateOffer(value) {
  if (!isPlainObject(value)) return false;
  if (!isNonEmptyString(value.id)) return false;
  if (typeof value.code !== 'string' || !OFFER_CODE_RE.test(value.code)) return false;
  if (typeof value.name !== 'string' || value.name.trim().length < 2 || value.name.trim().length > 60) return false;
  if (typeof value.description !== 'string' || value.description.trim().length < 5 || value.description.trim().length > 160) return false;
  if (!isIntegerNumber(value.discountPercent) || value.discountPercent < 1 || value.discountPercent > 100) return false;
  if (typeof value.enabled !== 'boolean') return false;
  if (value.expiresAt !== null) {
    if (typeof value.expiresAt !== 'string' || !DATE_RE.test(value.expiresAt) || !parseDateOnly(value.expiresAt)) return false;
  }
  if (!isNonEmptyString(value.createdAt) || !isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateReview(value) {
  if (!isPlainObject(value)) return false;
  if (!isNonEmptyString(value.id) || !isNonEmptyString(value.productId)) return false;
  if (typeof value.customerName !== 'string' || value.customerName.trim().length < 2 || value.customerName.trim().length > 60) return false;
  if (!isIntegerNumber(value.rating) || value.rating < 1 || value.rating > 5) return false;
  if (typeof value.text !== 'string' || value.text.trim().length < 5 || value.text.trim().length > 500) return false;
  if (!REVIEW_STATUSES.includes(value.status)) return false;
  if (!isNonEmptyString(value.createdAt)) return false;
  return true;
}

export function validateOrder(value) {
  if (!isPlainObject(value)) return false;
  if (typeof value.id !== 'string' || !ORDER_ID_RE.test(value.id)) return false;
  if (value.customerId !== null && !isNonEmptyString(value.customerId)) return false;

  const c = value.customer;
  if (!isPlainObject(c)) return false;
  if (validateName(c.fullName, 3, 60, 'Full name') !== '') return false;
  if (validateEmail(c.email) !== '') return false;
  if (validatePhone(c.phone) !== '') return false;
  if (typeof c.address !== 'string' || c.address.trim().length < 10 || c.address.trim().length > 200) return false;
  if (typeof c.city !== 'string' || c.city.trim().length < 2 || c.city.trim().length > 60) return false;
  if (typeof c.postalCode !== 'string' || !POSTAL_RE.test(c.postalCode)) return false;

  const d = value.delivery;
  if (!isPlainObject(d)) return false;
  if (typeof d.date !== 'string' || !DATE_RE.test(d.date) || !parseDateOnly(d.date)) return false;
  if (!DELIVERY_TIME_SLOTS.includes(d.time)) return false;
  if (typeof d.notes !== 'string' || d.notes.length > 300) return false;

  if (!Array.isArray(value.items) || value.items.length === 0) return false;
  for (const item of value.items) {
    if (!isPlainObject(item)) return false;
    if (!isNonEmptyString(item.productId) || !isNonEmptyString(item.name)) return false;
    if (typeof item.image !== 'string') return false;
    if (typeof item.categoryName !== 'string') return false;
    if (!isIntegerNumber(item.quantity) || item.quantity < 1) return false;
    if (item.customization !== null && !isValidCustomizationSchema(item.customization)) return false;
    if (!Number.isFinite(item.basePrice) || item.basePrice < 0) return false;
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) return false;
    if (!Number.isFinite(item.lineTotal) || item.lineTotal < 0) return false;
  }

  if (!Number.isInteger(value.subtotal) || value.subtotal < 0) return false;
  if (!Number.isInteger(value.discount) || value.discount < 0) return false;
  if (value.couponCode !== null && !isNonEmptyString(value.couponCode)) return false;
  if (!Number.isInteger(value.deliveryCharge) || value.deliveryCharge < 0) return false;
  if (!Number.isInteger(value.grandTotal) || value.grandTotal < 0) return false;
  if (!PAYMENT_METHODS.includes(value.paymentMethod)) return false;
  if (!ORDER_STATUSES.includes(value.status)) return false;
  if (!isNonEmptyString(value.createdAt) || !isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateSettings(value) {
  if (!isPlainObject(value)) return false;
  if (validateName(value.bakeryName, 2, 60, 'Bakery name') !== '') return false;
  if (typeof value.tagline !== 'string' || value.tagline.trim().length < 5 || value.tagline.trim().length > 160) return false;
  if (validatePhone(value.phone) !== '') return false;
  if (validateEmail(value.email) !== '') return false;
  if (typeof value.address !== 'string' || value.address.trim().length < 5 || value.address.trim().length > 200) return false;
  if (validateName(value.city, 2, 60, 'City') !== '') return false;
  if (!isPlainObject(value.openingHours)) return false;
  if (typeof value.openingHours.weekdays !== 'string' || value.openingHours.weekdays.trim().length < 2 || value.openingHours.weekdays.trim().length > 60) return false;
  if (typeof value.openingHours.weekend !== 'string' || value.openingHours.weekend.trim().length < 2 || value.openingHours.weekend.trim().length > 60) return false;
  if (!isIntegerNumber(value.deliveryCharge) || value.deliveryCharge < 0 || value.deliveryCharge > 5000) return false;
  if (!isPlainObject(value.social)) return false;
  for (const key of ['instagram', 'facebook', 'twitter', 'youtube']) {
    if (typeof value.social[key] !== 'string') return false;
    if (validateUrl(value.social[key]) !== '') return false;
  }
  if (!isNonEmptyString(value.updatedAt)) return false;
  return true;
}

export function validateNewsletterSubscription(value) {
  return (
    isPlainObject(value) &&
    isNonEmptyString(value.id) &&
    validateEmail(value.email) === '' &&
    isNonEmptyString(value.createdAt)
  );
}

export function validateContactMessage(value) {
  return (
    isPlainObject(value) &&
    isNonEmptyString(value.id) &&
    typeof value.name === 'string' &&
    value.name.trim().length >= 2 &&
    value.name.trim().length <= 60 &&
    validateEmail(value.email) === '' &&
    validatePhone(value.phone) === '' &&
    typeof value.subject === 'string' &&
    value.subject.trim().length >= 3 &&
    value.subject.trim().length <= 100 &&
    typeof value.message === 'string' &&
    value.message.trim().length >= 10 &&
    value.message.trim().length <= 1000 &&
    isNonEmptyString(value.createdAt)
  );
}

export function validateSession(value) {
  return (
    isPlainObject(value) &&
    (value.customerUserId === null || isNonEmptyString(value.customerUserId)) &&
    (value.adminUserId === null || isNonEmptyString(value.adminUserId)) &&
    isNonEmptyString(value.updatedAt)
  );
}

export function validateStoreValue(key, value) {
  switch (key) {
    case STORAGE_KEYS.META:
      return validateMeta(value);
    case STORAGE_KEYS.PRODUCTS:
      return Array.isArray(value) && value.every(validateProduct);
    case STORAGE_KEYS.CATEGORIES:
      return Array.isArray(value) && value.every(validateCategory);
    case STORAGE_KEYS.USERS:
      return Array.isArray(value) && value.every(validateUser);
    case STORAGE_KEYS.ORDERS:
      return Array.isArray(value) && value.every(validateOrder);
    case STORAGE_KEYS.CART:
      return validateCart(value);
    case STORAGE_KEYS.WISHLIST:
      return validateWishlist(value);
    case STORAGE_KEYS.REVIEWS:
      return Array.isArray(value) && value.every(validateReview);
    case STORAGE_KEYS.OFFERS:
      return Array.isArray(value) && value.every(validateOffer);
    case STORAGE_KEYS.SETTINGS:
      return validateSettings(value);
    case STORAGE_KEYS.NEWSLETTER:
      return Array.isArray(value) && value.every(validateNewsletterSubscription);
    case STORAGE_KEYS.CONTACT:
      return Array.isArray(value) && value.every(validateContactMessage);
    case STORAGE_KEYS.SESSION:
      return validateSession(value);
    default:
      return false;
  }
}

// Re-export for convenience in components.
export { SEED_VERSION };
