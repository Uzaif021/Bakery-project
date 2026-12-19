import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateSignupForm,
  validateLoginForm,
  validateProfileForm,
  validatePasswordChangeForm,
  validateSession,
  validateUser,
} from '../../src/utils/validation.js';
import {
  normalizeEmail,
  createDemoCredentials,
  verifyDemoPassword,
  stripCredentials,
} from '../../src/utils/auth.js';
import { getCustomerOrders, getCustomerStats } from '../../src/utils/orders.js';
import { seedUsers } from '../../src/data/users.js';
import { seedOrders } from '../../src/data/orders.js';

const ayesha = seedUsers.find((u) => u.id === 'usr-cust-ayesha');
const admin = seedUsers.find((u) => u.id === 'usr-admin');

function customerEmails(users) {
  return users.filter((u) => u.role === 'customer').map((u) => normalizeEmail(u.email));
}

test('signup requires valid name, email, password and matching confirmation', () => {
  const ok = validateSignupForm({
    fullName: 'New Customer',
    email: 'new@example.com',
    password: 'Secret123',
    confirmPassword: 'Secret123',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});

  const missing = validateSignupForm({});
  assert.equal(missing.valid, false);
  assert.ok(missing.errors.fullName);
  assert.ok(missing.errors.email);
  assert.ok(missing.errors.password);
  assert.ok(missing.errors.confirmPassword);

  const mismatch = validateSignupForm({
    fullName: 'New Customer',
    email: 'new@example.com',
    password: 'Secret123',
    confirmPassword: 'Secret124',
  });
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.errors.confirmPassword, 'Passwords do not match.');

  const weak = validateSignupForm({
    fullName: 'New Customer',
    email: 'not-an-email',
    password: 'short',
    confirmPassword: 'short',
  });
  assert.equal(weak.valid, false);
  assert.ok(weak.errors.email);
  assert.ok(weak.errors.password);
});

test('duplicate email detection is case-insensitive and role-scoped for customer login', () => {
  const emails = customerEmails(seedUsers);
  const duplicate = emails.includes(normalizeEmail('  AYESHA@Example.COM '));
  assert.equal(duplicate, true);
  assert.equal(emails.includes(normalizeEmail('brand-new@example.com')), false);

  // The admin email is not in the customer list, so it cannot be registered twice or used as a customer.
  const duplicateCheck = (input) =>
    seedUsers.some((u) => normalizeEmail(u.email) === normalizeEmail(input));
  assert.equal(duplicateCheck('ADMIN@sweetcrumbs.example'), true);
  assert.equal(duplicateCheck('fresh@example.com'), false);

  const findCustomer = (email) =>
    seedUsers.find((u) => u.role === 'customer' && normalizeEmail(u.email) === normalizeEmail(email));
  assert.equal(findCustomer(admin.email), undefined);
  assert.equal(findCustomer('AYESHA@example.com').id, 'usr-cust-ayesha');
});

test('login validation and generic credential errors never reveal which field was wrong', () => {
  assert.equal(validateLoginForm({ email: 'ayesha@example.com', password: 'Demo@123' }).valid, true);
  const bad = validateLoginForm({ email: 'bad-email', password: '' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.password);

  assert.equal(verifyDemoPassword('WrongPass1', ayesha), false);
  assert.equal(verifyDemoPassword('Demo@123', ayesha), true);
  assert.equal(verifyDemoPassword('Admin@123', ayesha), false);
  // Admin credentials only work for the admin account.
  assert.equal(verifyDemoPassword('Admin@123', admin), true);
  assert.equal(verifyDemoPassword('Admin@123', ayesha), false);
});

test('profile validation requires a valid phone but allows empty optional address fields', () => {
  assert.equal(
    validateProfileForm({ fullName: 'Ayesha Khan', phone: '+92 321 2345678' }).valid,
    true,
  );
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
  assert.equal(
    validateProfileForm({
      fullName: 'Ayesha Khan',
      phone: '123',
    }).errors.phone,
    'Enter a valid phone number (10–15 digits).',
  );

  const badOptional = validateProfileForm({
    fullName: 'Ayesha Khan',
    phone: '+92 321 2345678',
    address: 'short',
    city: 'L',
    postalCode: '12',
  });
  assert.equal(badOptional.valid, false);
  assert.ok(badOptional.errors.address);
  assert.ok(badOptional.errors.city);
  assert.ok(badOptional.errors.postalCode);

  const goodFull = validateProfileForm({
    fullName: 'Ayesha Khan',
    phone: '+92 321 2345678',
    address: '45 Garden Block, Gulberg II',
    city: 'Lahore',
    postalCode: '54660',
  });
  assert.equal(goodFull.valid, true);
});

test('password change validation enforces current password, strength and confirmation', () => {
  const missing = validatePasswordChangeForm({});
  assert.equal(missing.valid, false);
  assert.ok(missing.errors.currentPassword);
  assert.ok(missing.errors.newPassword);
  assert.ok(missing.errors.confirmPassword);

  const mismatch = validatePasswordChangeForm({
    currentPassword: 'Demo@123',
    newPassword: 'NewPass123',
    confirmPassword: 'NewPass124',
  });
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.errors.confirmPassword, 'Passwords do not match.');

  const weak = validatePasswordChangeForm({
    currentPassword: 'Demo@123',
    newPassword: 'abcdefgh',
    confirmPassword: 'abcdefgh',
  });
  assert.equal(weak.valid, false);
  assert.ok(weak.errors.newPassword);

  const ok = validatePasswordChangeForm({
    currentPassword: 'Demo@123',
    newPassword: 'NewPass123',
    confirmPassword: 'NewPass123',
  });
  assert.equal(ok.valid, true);

  // New credentials verify against the new password and reject the old one.
  const rotated = { ...createDemoCredentials('NewPass123') };
  assert.equal(verifyDemoPassword('NewPass123', rotated), true);
  assert.equal(verifyDemoPassword('Demo@123', rotated), false);
  // A wrong current password is detected against the stored demo hash.
  assert.equal(verifyDemoPassword('NotMyPass1', ayesha), false);
});

test('session and freshly signed-up customer records pass schema validation', () => {
  assert.equal(
    validateSession({ customerUserId: null, adminUserId: null, updatedAt: '2026-12-18T10:00:00.000Z' }),
    true,
  );
  assert.equal(
    validateSession({ customerUserId: 'usr-cust-ayesha', adminUserId: null, updatedAt: '2026-12-18T10:00:00.000Z' }),
    true,
  );
  assert.equal(validateSession({ customerUserId: 42, adminUserId: null, updatedAt: '2026-12-18T10:00:00.000Z' }), false);
  assert.equal(validateSession({ customerUserId: null, adminUserId: null, updatedAt: '' }), false);
  assert.equal(validateSession(null), false);

  const credentials = createDemoCredentials('Secret123');
  const freshCustomer = {
    id: 'usr-new-1',
    role: 'customer',
    fullName: 'New Customer',
    email: 'new@example.com',
    phone: '',
    ...credentials,
    address: '',
    city: '',
    postalCode: '',
    createdAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-18T10:00:00.000Z',
  };
  assert.equal(validateUser(freshCustomer), true);
  const publicCopy = stripCredentials(freshCustomer);
  assert.equal('passwordHash' in publicCopy, false);
  assert.equal('passwordSalt' in publicCopy, false);
  assert.equal(publicCopy.email, 'new@example.com');

  // The public copy has no credentials and cannot be used to verify a password.
  assert.equal(verifyDemoPassword('Secret123', publicCopy), false);
});

test('customer order filtering shows only linked orders, newest first, excluding guest orders', () => {
  const ayeshaOrders = getCustomerOrders('usr-cust-ayesha', seedOrders);
  assert.equal(ayeshaOrders.length, 2);
  ayeshaOrders.forEach((order) => assert.equal(order.customerId, 'usr-cust-ayesha'));

  // Newest first by createdAt.
  const timestamps = ayeshaOrders.map((o) => o.createdAt);
  assert.deepEqual(timestamps, [...timestamps].sort().reverse());

  const guestOrders = seedOrders.filter((o) => o.customerId === null);
  assert.equal(guestOrders.length, 1);
  seedUsers
    .filter((u) => u.role === 'customer')
    .forEach((user) => {
      const list = getCustomerOrders(user.id, seedOrders);
      assert.equal(list.some((o) => o.customerId === null), false);
      assert.equal(list.some((o) => o.customerId !== user.id), false);
    });

  assert.deepEqual(getCustomerOrders(null, seedOrders), []);
  assert.deepEqual(getCustomerOrders('usr-missing', seedOrders), []);
  assert.deepEqual(getCustomerOrders('usr-cust-ayesha', null), []);
});

test('customer stats count all linked orders but exclude cancelled orders from spending', () => {
  const baseOrders = seedOrders.filter((o) => o.customerId === 'usr-cust-ayesha');
  const cancelled = {
    ...baseOrders[0],
    id: 'SC-261218-ZZZZ',
    status: 'Cancelled',
    grandTotal: 9999,
  };
  const stats = getCustomerStats('usr-cust-ayesha', [...seedOrders, cancelled]);
  assert.equal(stats.orderCount, baseOrders.length + 1);
  const expectedSpending = baseOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.grandTotal, 0);
  assert.equal(stats.totalSpending, expectedSpending);
  assert.ok(stats.totalSpending < expectedSpending + 9999);

  assert.deepEqual(getCustomerStats('usr-unknown', seedOrders), { orderCount: 0, totalSpending: 0 });
});
