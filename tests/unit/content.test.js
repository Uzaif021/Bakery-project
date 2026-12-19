import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContactForm,
  validateNewsletterEmail,
  validateContactMessage,
  validateNewsletterSubscription,
  validateSettings,
  validateSettingsForm,
  validatePhone,
  validateEmail,
} from '../../src/utils/validation.js';
import { faqEntries } from '../../src/data/faq.js';
import { seedSettings } from '../../src/data/settings.js';
import { sampleTestimonials } from '../../src/data/testimonials.js';
import { seedUsers } from '../../src/data/users.js';
import { FREE_DELIVERY_THRESHOLD } from '../../src/utils/constants.js';

const validContact = {
  name: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '+92 321 2345678',
  subject: 'Custom birthday cake enquiry',
  message: 'I would like a chocolate cake with a birthday message for Saturday.',
};

test('contact form validates every field and accepts a complete message', () => {
  const ok = validateContactForm(validContact);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});

  const empty = validateContactForm({});
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.phone);
  assert.ok(empty.errors.subject);
  assert.ok(empty.errors.message);

  const bad = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    phone: '123',
    subject: 'Hi',
    message: 'too short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.subject);
  assert.ok(bad.errors.message);

  const tooLong = validateContactForm({
    ...validContact,
    name: 'A'.repeat(61),
    subject: 'S'.repeat(101),
    message: 'M'.repeat(1001),
  });
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.name);
  assert.ok(tooLong.errors.subject);
  assert.ok(tooLong.errors.message);

  // Boundary values are accepted.
  const boundaries = validateContactForm({
    ...validContact,
    name: 'Al',
    subject: 'ABC',
    message: '1234567890',
  });
  assert.equal(boundaries.valid, true);

  const maxBoundaries = validateContactForm({
    ...validContact,
    subject: 'S'.repeat(100),
    message: 'M'.repeat(1000),
  });
  assert.equal(maxBoundaries.valid, true);

  // Signed-in customer details can prefill the form and still validate.
  const ayesha = seedUsers.find((u) => u.id === 'usr-cust-ayesha');
  const prefilled = validateContactForm({
    ...validContact,
    name: ayesha.fullName,
    email: ayesha.email,
    phone: ayesha.phone,
  });
  assert.equal(prefilled.valid, true);
});

test('saved contact messages follow the schema and reject malformed records', () => {
  const message = {
    id: 'msg-test-1',
    ...validContact,
    createdAt: '2026-12-18T10:00:00.000Z',
  };
  assert.equal(validateContactMessage(message), true);
  assert.equal(validateContactMessage({ ...message, email: 'bad' }), false);
  assert.equal(validateContactMessage({ ...message, phone: '123' }), false);
  assert.equal(validateContactMessage({ ...message, message: 'short' }), false);
  assert.equal(validateContactMessage({ ...message, subject: '' }), false);
  assert.equal(validateContactMessage({ ...message, id: '' }), false);
  assert.equal(validateContactMessage(null), false);
});

test('newsletter validation checks format and rejects duplicate emails case-insensitively', () => {
  const existing = ['ayesha@example.com', 'Subscriber@Example.com'];

  assert.equal(validateNewsletterEmail('new@example.com', existing).valid, true);
  assert.equal(validateNewsletterEmail('  NEW@Example.com  ', existing).valid, true);

  const duplicate = validateNewsletterEmail('AYESHA@example.com', existing);
  assert.equal(duplicate.valid, false);
  assert.equal(duplicate.errors.email, 'This email is already subscribed.');

  const duplicateWithSpaces = validateNewsletterEmail('  subscriber@example.COM ', existing);
  assert.equal(duplicateWithSpaces.valid, false);
  assert.equal(duplicateWithSpaces.errors.email, 'This email is already subscribed.');

  const invalid = validateNewsletterEmail('not-an-email', existing);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.email);

  const empty = validateNewsletterEmail('', existing);
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);

  // No existing subscribers is fine.
  assert.equal(validateNewsletterEmail('first@example.com', []).valid, true);
  // Stored subscription records validate.
  assert.equal(
    validateNewsletterSubscription({
      id: 'sub-1',
      email: 'new@example.com',
      createdAt: '2026-12-18T10:00:00.000Z',
    }),
    true,
  );
  assert.equal(
    validateNewsletterSubscription({ id: 'sub-1', email: 'bad', createdAt: '2026-12-18T10:00:00.000Z' }),
    false,
  );
});

test('FAQ data has a valid shape and covers ordering, delivery, customization, demo payments, accounts and wishlist', () => {
  assert.ok(Array.isArray(faqEntries));
  assert.ok(faqEntries.length >= 10);

  const ids = new Set();
  faqEntries.forEach((entry) => {
    assert.match(entry.id, /^faq-[a-z0-9-]+$/);
    assert.equal(ids.has(entry.id), false, `duplicate FAQ id: ${entry.id}`);
    ids.add(entry.id);
    assert.ok(entry.category && typeof entry.category === 'string');
    assert.ok(entry.question.endsWith('?'), `question should be a question: ${entry.question}`);
    assert.ok(entry.question.length >= 10);
    assert.ok(entry.answer.length >= 30);
  });

  const categories = new Set(faqEntries.map((entry) => entry.category));
  ['Ordering', 'Delivery', 'Customization', 'Payments & Demo', 'Account & Wishlist'].forEach((category) => {
    assert.equal(categories.has(category), true, `missing FAQ category: ${category}`);
  });

  const corpus = faqEntries.map((e) => `${e.question} ${e.answer}`.toLowerCase()).join(' ');

  // Delivery and free-delivery threshold.
  assert.ok(corpus.includes('free'));
  assert.ok(corpus.includes('3,000'));
  assert.ok(Number(FREE_DELIVERY_THRESHOLD) === 3000);

  // Cake customization rules.
  assert.ok(corpus.includes('medium') && corpus.includes('large'));
  assert.ok(corpus.includes('rs. 500') && corpus.includes('rs. 1,000'));

  // Demo payments & Cash on Delivery disclosure.
  assert.ok(corpus.includes('cash on delivery'));
  assert.ok(corpus.includes('online payment'));
  assert.ok(corpus.includes('disabled'));

  // Accounts, wishlist and coupons.
  assert.ok(corpus.includes('guest checkout'));
  assert.ok(corpus.includes('wishlist'));
  ['sweet10', 'bakery15', 'welcome5'].forEach((code) => assert.ok(corpus.includes(code)));
});

test('settings supply valid contact, hours, delivery and social values for content pages', () => {
  assert.equal(validateSettings(seedSettings), true);
  assert.equal(validateSettingsForm(seedSettings).valid, true);

  // Contact page reads these non-empty settings fields directly.
  assert.ok(seedSettings.bakeryName.length >= 2);
  assert.ok(seedSettings.tagline.length >= 5);
  assert.equal(validatePhone(seedSettings.phone), '');
  assert.equal(validateEmail(seedSettings.email), '');
  assert.ok(seedSettings.address.length >= 5);
  assert.ok(seedSettings.city.length >= 2);
  assert.ok(seedSettings.openingHours.weekdays.length >= 2);
  assert.ok(seedSettings.openingHours.weekend.length >= 2);
  assert.ok(Number.isInteger(seedSettings.deliveryCharge) && seedSettings.deliveryCharge >= 0);

  Object.values(seedSettings.social).forEach((url) => {
    assert.match(url, /^https?:\/\//);
  });

  // Updating settings (as the admin Settings page does) keeps content-page values valid.
  const updated = {
    ...seedSettings,
    bakeryName: 'Sweet Crumbs Kitchen',
    phone: '+92 42 35761234',
    email: 'hello@newbakery.example',
    city: 'Karachi',
    openingHours: { weekdays: '8:00 AM – 11:00 PM', weekend: '9:00 AM – 10:00 PM' },
    deliveryCharge: 300,
    social: { instagram: '', facebook: 'https://facebook.com/newbakery', twitter: '', youtube: '' },
  };
  assert.equal(validateSettingsForm(updated).valid, true);
  assert.equal(validateSettings(updated), true);
  assert.equal(validatePhone(updated.phone), '');
  assert.equal(validateEmail(updated.email), '');

  // FAQ copy stays consistent with the default seeded delivery charge.
  const deliveryEntry = faqEntries.find((e) => e.id === 'faq-delivery-charges');
  assert.ok(deliveryEntry.answer.includes(`Rs. ${seedSettings.deliveryCharge}`));
});

test('sample testimonials are well-formed and clearly bounded for the home page', () => {
  assert.ok(Array.isArray(sampleTestimonials));
  assert.ok(sampleTestimonials.length >= 3 && sampleTestimonials.length <= 6);
  const ids = new Set();
  sampleTestimonials.forEach((item) => {
    assert.equal(ids.has(item.id), false);
    ids.add(item.id);
    assert.ok(item.name.length >= 2);
    assert.ok(item.location.length >= 2);
    assert.ok(Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5);
    assert.ok(item.text.length >= 20);
  });
});
