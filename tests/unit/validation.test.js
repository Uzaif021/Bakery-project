import test from 'node:test';
import assert from 'node:assert/strict';
import {
  required,
  validateEmail,
  validatePhone,
  validatePostalCode,
  validateName,
  validatePassword,
  validateUrl,
  validateDateNotPast,
  validatePrice,
  validateStock,
  validateDiscountPercent,
  validateImageDataUrl,
  validateSignupForm,
  validateLoginForm,
  validateProfileForm,
  validatePasswordChangeForm,
  validateCheckoutForm,
  validateContactForm,
  validateNewsletterEmail,
  validateProductForm,
  validateCategoryForm,
  validateOfferForm,
  validateSettingsForm,
  validateProduct,
  validateCategory,
  validateUser,
  validateOrder,
  validateCart,
  validateWishlist,
  validateReview,
  validateOffer,
  validateSettings,
  validateNewsletterSubscription,
  validateContactMessage,
  validateSession,
  validateMeta,
  validateStoreValue,
} from '../../src/utils/validation.js';
import { STORAGE_KEYS } from '../../src/utils/constants.js';
import { seedProducts } from '../../src/data/products.js';
import { seedCategories } from '../../src/data/categories.js';
import { seedUsers } from '../../src/data/users.js';
import { seedOrders } from '../../src/data/orders.js';
import { seedOffers } from '../../src/data/offers.js';
import { seedReviews } from '../../src/data/reviews.js';
import { seedSettings } from '../../src/data/settings.js';

const validCheckout = {
  fullName: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '+92 321 2345678',
  address: '45 Garden Block, Gulberg II',
  city: 'Lahore',
  postalCode: '54660',
  deliveryDate: '2026-12-20',
  deliveryTime: '12:00 PM - 02:00 PM',
  notes: 'Please call on arrival.',
  paymentMethod: 'Cash on Delivery',
};

const validProductInput = {
  name: 'Chocolate Eclair',
  description: 'A crisp choux pastry filled with silky chocolate cream and glazed on top.',
  price: 450,
  previousPrice: 500,
  categoryId: 'cat-pastries',
  images: ['/assets/images/products/brownie.svg'],
  rating: 4.5,
  stock: 10,
  available: true,
  customizable: false,
  isFeatured: false,
  isBestSeller: false,
};

test('field validators accept valid values and return specific messages', () => {
  assert.equal(required('x'), '');
  assert.match(required('  ', 'Name'), /Name is required/);
  assert.match(required(null), /required/);

  assert.equal(validateEmail('user@example.com'), '');
  assert.match(validateEmail(''), /required/);
  assert.match(validateEmail('not-an-email'), /valid email/);

  assert.equal(validatePhone('+92 321 2345678'), '');
  assert.equal(validatePhone('0321-2345678'), '');
  assert.match(validatePhone('12345'), /valid phone/);
  assert.match(validatePhone('phone'), /valid phone/);
  assert.match(validatePhone(''), /required/);

  assert.equal(validatePostalCode('54660'), '');
  assert.match(validatePostalCode('5466'), /exactly 5 digits/);
  assert.match(validatePostalCode('5466a'), /exactly 5 digits/);
  assert.match(validatePostalCode(''), /required/);

  assert.equal(validateName('Ayesha Khan', 3, 60, 'Full name'), '');
  assert.match(validateName('Al', 3, 60, 'Full name'), /at least 3/);
  assert.match(validateName('x'.repeat(61)), /60 characters or fewer/);

  assert.equal(validatePassword('Demo@123'), '');
  assert.match(validatePassword('short1'), /at least 8/);
  assert.match(validatePassword('allletters'), /letter and one digit/);
  assert.match(validatePassword('12345678'), /letter and one digit/);

  assert.equal(validateUrl(''), '');
  assert.equal(validateUrl('https://example.com/page'), '');
  assert.match(validateUrl('ftp://example.com'), /http/);
  assert.match(validateUrl('not a url'), /valid URL/);

  assert.equal(validateDateNotPast('2026-12-18', '2026-12-18'), '');
  assert.equal(validateDateNotPast('2026-12-19', '2026-12-18'), '');
  assert.match(validateDateNotPast('2026-12-17', '2026-12-18'), /past/);
  assert.match(validateDateNotPast('2026-02-30', '2026-12-18'), /valid date/);

  assert.equal(validatePrice(500), '');
  assert.equal(validatePrice('500'), '');
  assert.match(validatePrice(0), /at least/);
  assert.match(validatePrice(10.5), /whole number/);
  assert.match(validatePrice(2000000), /1,000,000/);

  assert.equal(validateStock(0), '');
  assert.equal(validateStock(100000), '');
  assert.match(validateStock(-1), /negative/);
  assert.match(validateStock(2.5), /whole number/);
  assert.match(validateStock(100001), /100,000/);

  assert.equal(validateDiscountPercent(15), '');
  assert.match(validateDiscountPercent(0), /at least 1/);
  assert.match(validateDiscountPercent(101), /100/);
  assert.match(validateDiscountPercent(12.5), /whole number/);

  assert.equal(validateImageDataUrl('/assets/images/products/brownie.svg'), '');
  assert.equal(validateImageDataUrl('data:image/png;base64,AAAA'), '');
  assert.match(validateImageDataUrl('https://example.com/img.png'), /local asset path/);
  assert.match(validateImageDataUrl('data:image/svg+xml;base64,AAAA'), /local asset path/);
  assert.match(validateImageDataUrl(''), /missing/);
});

test('signup, login and password-change forms validate correctly', () => {
  const ok = validateSignupForm({
    fullName: 'New Customer',
    email: 'new@example.com',
    password: 'Passw0rd!',
    confirmPassword: 'Passw0rd!',
  });
  assert.equal(ok.valid, true);

  const bad = validateSignupForm({
    fullName: 'Al',
    email: 'bad',
    password: 'short',
    confirmPassword: 'different',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.password);
  assert.match(bad.errors.confirmPassword, /do not match/);

  assert.equal(validateLoginForm({ email: 'a@b.com', password: 'x' }).valid, true);
  const badLogin = validateLoginForm({ email: '', password: '' });
  assert.equal(badLogin.valid, false);
  assert.ok(badLogin.errors.email);
  assert.ok(badLogin.errors.password);

  assert.equal(
    validatePasswordChangeForm({
      currentPassword: 'Demo@123',
      newPassword: 'Newpass1',
      confirmPassword: 'Newpass1',
    }).valid,
    true,
  );
  const badChange = validatePasswordChangeForm({
    currentPassword: '',
    newPassword: 'short',
    confirmPassword: 'other',
  });
  assert.equal(badChange.valid, false);
  assert.ok(badChange.errors.currentPassword);
  assert.ok(badChange.errors.newPassword);
  assert.ok(badChange.errors.confirmPassword);
});

test('profile form allows empty optional address fields but rejects invalid ones', () => {
  assert.equal(
    validateProfileForm({
      fullName: 'Ayesha Khan',
      phone: '+92 321 2345678',
      address: '',
      city: '',
      postalCode: '',
    }).valid,
    true,
  );
  const bad = validateProfileForm({
    fullName: 'Ayesha Khan',
    phone: '+92 321 2345678',
    address: 'short',
    city: 'L',
    postalCode: '123',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.address);
  assert.ok(bad.errors.city);
  assert.ok(bad.errors.postalCode);
});

test('checkout form enforces required fields, formats, dates and payment method', () => {
  assert.equal(validateCheckoutForm(validCheckout, '2026-12-18').valid, true);

  const empty = validateCheckoutForm({}, '2026-12-18');
  assert.equal(empty.valid, false);
  ['fullName', 'email', 'phone', 'address', 'city', 'postalCode', 'deliveryDate', 'deliveryTime', 'paymentMethod'].forEach(
    (field) => assert.ok(empty.errors[field], `expected error for ${field}`),
  );

  const past = validateCheckoutForm({ ...validCheckout, deliveryDate: '2026-12-17' }, '2026-12-18');
  assert.match(past.errors.deliveryDate, /past/);

  assert.equal(validateCheckoutForm({ ...validCheckout, deliveryDate: '2026-12-18' }, '2026-12-18').valid, true);

  const badSlot = validateCheckoutForm({ ...validCheckout, deliveryTime: 'Midnight' }, '2026-12-18');
  assert.ok(badSlot.errors.deliveryTime);

  const badPostal = validateCheckoutForm({ ...validCheckout, postalCode: '1234' }, '2026-12-18');
  assert.ok(badPostal.errors.postalCode);

  const badEmail = validateCheckoutForm({ ...validCheckout, email: 'ayesha' }, '2026-12-18');
  assert.ok(badEmail.errors.email);

  const longNotes = validateCheckoutForm({ ...validCheckout, notes: 'x'.repeat(301) }, '2026-12-18');
  assert.ok(longNotes.errors.notes);

  const online = validateCheckoutForm({ ...validCheckout, paymentMethod: 'Online Payment' }, '2026-12-18');
  assert.equal(online.valid, false);
  assert.match(online.errors.paymentMethod, /Online Payment is unavailable/);
});

test('contact and newsletter validation rules', () => {
  const okContact = validateContactForm({
    name: 'Ali',
    email: 'ali@example.com',
    phone: '+92 300 1112233',
    subject: 'Cake enquiry',
    message: 'Do you make sugar-free birthday cakes?',
  });
  assert.equal(okContact.valid, true);

  const badContact = validateContactForm({ name: 'A', email: 'x', phone: '1', subject: 'hi', message: 'short' });
  assert.equal(badContact.valid, false);
  ['name', 'email', 'phone', 'subject', 'message'].forEach((f) => assert.ok(badContact.errors[f]));

  assert.equal(validateNewsletterEmail('new@example.com', ['existing@example.com']).valid, true);
  const dup = validateNewsletterEmail('Existing@Example.com', ['existing@example.com']);
  assert.equal(dup.valid, false);
  assert.match(dup.errors.email, /already subscribed/);
  assert.equal(validateNewsletterEmail('bad-email', []).valid, false);
});

test('product form enforces price relationship, category, images, rating and customization rules', () => {
  assert.equal(validateProductForm(validProductInput, seedCategories).valid, true);
  assert.equal(validateProductForm({ ...validProductInput, previousPrice: '' }, seedCategories).valid, true);
  assert.equal(validateProductForm({ ...validProductInput, previousPrice: null }, seedCategories).valid, true);

  const badPriceRelation = validateProductForm(
    { ...validProductInput, previousPrice: 450 },
    seedCategories,
  );
  assert.ok(badPriceRelation.errors.previousPrice);
  const lowerPrev = validateProductForm({ ...validProductInput, previousPrice: 400 }, seedCategories);
  assert.ok(lowerPrev.errors.previousPrice);

  const badCategory = validateProductForm(
    { ...validProductInput, categoryId: 'cat-missing' },
    seedCategories,
  );
  assert.ok(badCategory.errors.categoryId);

  const noImages = validateProductForm({ ...validProductInput, images: [] }, seedCategories);
  assert.ok(noImages.errors.images);
  const tooMany = validateProductForm(
    { ...validProductInput, images: new Array(5).fill('/assets/images/products/brownie.svg') },
    seedCategories,
  );
  assert.ok(tooMany.errors.images);
  const remoteImage = validateProductForm(
    { ...validProductInput, images: ['https://example.com/cake.png'] },
    seedCategories,
  );
  assert.ok(remoteImage.errors.images);

  const badRating = validateProductForm({ ...validProductInput, rating: 4.55 }, seedCategories);
  assert.ok(badRating.errors.rating);
  const highRating = validateProductForm({ ...validProductInput, rating: 5.5 }, seedCategories);
  assert.ok(highRating.errors.rating);

  const negativeStock = validateProductForm({ ...validProductInput, stock: -1 }, seedCategories);
  assert.ok(negativeStock.errors.stock);

  const wrongCustomizable = validateProductForm(
    { ...validProductInput, customizable: true },
    seedCategories,
  );
  assert.ok(wrongCustomizable.errors.customizable);

  const cakeCustomizable = validateProductForm(
    { ...validProductInput, categoryId: 'cat-birthday-cakes', customizable: true },
    seedCategories,
  );
  assert.equal(cakeCustomizable.valid, true);

  const shortDescription = validateProductForm(
    { ...validProductInput, description: 'Too short' },
    seedCategories,
  );
  assert.ok(shortDescription.errors.description);
});

test('category form enforces unique names (case-insensitive) excluding self', () => {
  assert.equal(validateCategoryForm({ name: 'Tarts', description: 'Buttery tart shells with fruit.' }, seedCategories).valid, true);
  const dup = validateCategoryForm({ name: 'cupcakes', description: 'Another description' }, seedCategories);
  assert.ok(dup.errors.name);
  assert.match(dup.errors.name, /already exists/);

  const selfEdit = validateCategoryForm(
    { name: 'Cupcakes', description: 'Updated description for cupcakes.' },
    seedCategories,
    'cat-cupcakes',
  );
  assert.equal(selfEdit.valid, true);

  const badDesc = validateCategoryForm({ name: 'Tarts', description: 'tiny' }, seedCategories);
  assert.ok(badDesc.errors.description);
});

test('offer form validates code uniqueness, discount percentage and expiry format', () => {
  const base = {
    code: 'spring20',
    name: 'Spring Sale',
    description: 'Enjoy 20% off all spring favourites.',
    discountPercent: 20,
    enabled: true,
    expiresAt: '2027-03-31',
  };
  assert.equal(validateOfferForm(base, seedOffers).valid, true);
  assert.equal(validateOfferForm({ ...base, expiresAt: '' }, seedOffers).valid, true);
  assert.equal(validateOfferForm({ ...base, expiresAt: null }, seedOffers).valid, true);

  const dup = validateOfferForm({ ...base, code: 'sweet10' }, seedOffers);
  assert.match(dup.errors.code, /already exists/);
  assert.equal(validateOfferForm({ ...base, code: 'sweet10' }, seedOffers, 'offer-sweet10').valid, true);

  assert.ok(validateOfferForm({ ...base, code: 'x' }, seedOffers).errors.code);
  assert.ok(validateOfferForm({ ...base, code: 'BAD CODE' }, seedOffers).errors.code);
  assert.ok(validateOfferForm({ ...base, discountPercent: 0 }, seedOffers).errors.discountPercent);
  assert.ok(validateOfferForm({ ...base, discountPercent: 101 }, seedOffers).errors.discountPercent);
  assert.ok(validateOfferForm({ ...base, expiresAt: '2027-02-30' }, seedOffers).errors.expiresAt);
  assert.ok(validateOfferForm({ ...base, expiresAt: '31/03/2027' }, seedOffers).errors.expiresAt);
  assert.ok(validateOfferForm({ ...base, name: 'A' }, seedOffers).errors.name);
  assert.ok(validateOfferForm({ ...base, description: 'abc' }, seedOffers).errors.description);
});

test('settings form validates identity, hours, delivery charge and social URLs', () => {
  const { updatedAt, ...editableSettings } = seedSettings;
  assert.equal(validateSettingsForm(editableSettings).valid, true);

  const bad = validateSettingsForm({
    ...editableSettings,
    bakeryName: 'A',
    tagline: 'abc',
    phone: '123',
    email: 'no',
    address: 'abc',
    city: 'L',
    openingHours: { weekdays: '', weekend: 'x' },
    deliveryCharge: 6000,
    social: { instagram: 'ftp://x', facebook: '', twitter: 'not a url', youtube: 'https://youtube.com/@ok' },
  });
  assert.equal(bad.valid, false);
  [
    'bakeryName', 'tagline', 'phone', 'email', 'address', 'city',
    'openingHours.weekdays', 'openingHours.weekend', 'deliveryCharge',
    'social.instagram', 'social.twitter',
  ].forEach((key) => assert.ok(bad.errors[key], `expected error for ${key}`));
  assert.equal(bad.errors['social.facebook'], undefined);
  assert.equal(bad.errors['social.youtube'], undefined);

  assert.equal(validateSettingsForm({ ...editableSettings, deliveryCharge: 0 }).valid, true);
  assert.ok(validateSettingsForm({ ...editableSettings, deliveryCharge: -5 }).errors.deliveryCharge);
  assert.ok(validateSettingsForm({ ...editableSettings, deliveryCharge: 12.5 }).errors.deliveryCharge);
});

test('schema validators accept all seeded data and reject malformed structures', () => {
  seedProducts.forEach((p) => assert.equal(validateProduct(p), true, p.id));
  seedCategories.forEach((c) => assert.equal(validateCategory(c), true, c.id));
  seedUsers.forEach((u) => assert.equal(validateUser(u), true, u.id));
  seedOrders.forEach((o) => assert.equal(validateOrder(o), true, o.id));
  seedOffers.forEach((o) => assert.equal(validateOffer(o), true, o.id));
  seedReviews.forEach((r) => assert.equal(validateReview(r), true, r.id));
  assert.equal(validateSettings(seedSettings), true);
  assert.equal(validateMeta({ schemaVersion: 1, seedVersion: '2026-12-18.1', initializedAt: '2026-12-18T00:00:00.000Z' }), true);
  assert.equal(validateSession({ customerUserId: null, adminUserId: 'usr-admin', updatedAt: 'x' }), true);
  assert.equal(validateWishlist({ productIds: ['a', 'b'], updatedAt: 'x' }), true);
  assert.equal(validateCart({ items: [], couponCode: null, updatedAt: 'x' }), true);
  assert.equal(validateNewsletterSubscription({ id: 'sub-1', email: 'a@b.com', createdAt: 'x' }), true);
  assert.equal(
    validateContactMessage({
      id: 'msg-1',
      name: 'Ali',
      email: 'ali@example.com',
      phone: '+92 300 1112233',
      subject: 'Hello there',
      message: 'This is a long enough message.',
      createdAt: 'x',
    }),
    true,
  );

  assert.equal(validateProduct({}), false);
  assert.equal(validateProduct({ ...seedProducts[0], price: -1 }), false);
  assert.equal(validateProduct({ ...seedProducts[0], previousPrice: seedProducts[0].price }), false);
  assert.equal(validateProduct({ ...seedProducts[0], images: [] }), false);
  assert.equal(validateProduct({ ...seedProducts[0], stock: 1.5 }), false);
  assert.equal(validateProduct({ ...seedProducts[0], categoryId: 'cat-cupcakes', customizable: true }), false);
  assert.equal(validateCategory({}), false);
  assert.equal(validateUser({ ...seedUsers[1], email: 'bad' }), false);
  assert.equal(validateUser({ ...seedUsers[1], role: 'owner' }), false);
  assert.equal(validateUser({ ...seedUsers[1], passwordHash: '' }), false);
  assert.equal(validateOrder({}), false);
  assert.equal(validateOrder({ ...seedOrders[0], status: 'Shipped' }), false);
  assert.equal(validateOrder({ ...seedOrders[0], items: [] }), false);
  assert.equal(validateOrder({ ...seedOrders[0], grandTotal: 1.5 }), false);
  assert.equal(validateOrder({ ...seedOrders[0], paymentMethod: 'Online Payment' }), false);
  assert.equal(validateCart({}), false);
  assert.equal(validateCart({ items: [{ key: 'k', productId: 'p', quantity: 0, customization: null, addedAt: 'x' }], couponCode: null, updatedAt: 'x' }), false);
  assert.equal(validateCart({ items: [{ key: 'k', productId: 'p', quantity: 1, customization: { size: 'Huge', flavor: 'Chocolate', cream: 'Chocolate', message: '', specialInstructions: '' }, addedAt: 'x' }], couponCode: null, updatedAt: 'x' }), false);
  assert.equal(validateWishlist({ productIds: ['a', 'a'], updatedAt: 'x' }), false);
  assert.equal(validateReview({ ...seedReviews[0], rating: 6 }), false);
  assert.equal(validateReview({ ...seedReviews[0], status: 'hidden' }), false);
  assert.equal(validateOffer({ ...seedOffers[0], code: 'lowercase' }), false);
  assert.equal(validateOffer({ ...seedOffers[0], discountPercent: 0 }), false);
  assert.equal(validateOffer({ ...seedOffers[0], expiresAt: 'bad' }), false);
  assert.equal(validateSettings({}), false);
  assert.equal(validateSettings({ ...seedSettings, deliveryCharge: -1 }), false);
  assert.equal(validateSettings({ ...seedSettings, social: { ...seedSettings.social, facebook: 'ftp://x' } }), false);
  assert.equal(validateMeta({ schemaVersion: 2, seedVersion: 'x', initializedAt: 'y' }), false);
  assert.equal(validateSession({ customerUserId: 5, adminUserId: null, updatedAt: 'x' }), false);
  assert.equal(validateNewsletterSubscription({ id: 'sub-1', email: 'bad', createdAt: 'x' }), false);
  assert.equal(validateContactMessage({ id: 'msg-1' }), false);
});

test('validateStoreValue dispatches per storage key', () => {
  assert.equal(validateStoreValue(STORAGE_KEYS.PRODUCTS, seedProducts), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.PRODUCTS, {}), false);
  assert.equal(validateStoreValue(STORAGE_KEYS.CATEGORIES, seedCategories), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.USERS, seedUsers), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.ORDERS, seedOrders), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.OFFERS, seedOffers), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.REVIEWS, seedReviews), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.SETTINGS, seedSettings), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.SETTINGS, {}), false);
  assert.equal(validateStoreValue(STORAGE_KEYS.NEWSLETTER, []), true);
  assert.equal(validateStoreValue(STORAGE_KEYS.CONTACT, []), true);
  assert.equal(validateStoreValue('sc.v1.unknown', []), false);
});
