import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashDemoPassword,
  createDemoCredentials,
  verifyDemoPassword,
  normalizeEmail,
  stripCredentials,
} from '../../src/utils/auth.js';
import { seedUsers } from '../../src/data/users.js';

test('hashDemoPassword is deterministic and salt-dependent', () => {
  const a = hashDemoPassword('Demo@123', 'salt-one');
  const b = hashDemoPassword('Demo@123', 'salt-one');
  const c = hashDemoPassword('Demo@123', 'salt-two');
  const d = hashDemoPassword('Different1', 'salt-one');
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.notEqual(a, d);
  assert.ok(a.length >= 32);
  assert.notEqual(a, 'Demo@123');
});

test('createDemoCredentials produces a unique salt and verifiable hash', () => {
  const c1 = createDemoCredentials('Passw0rd!');
  const c2 = createDemoCredentials('Passw0rd!');
  assert.ok(c1.passwordSalt && c1.passwordSalt.length >= 8);
  assert.ok(c1.passwordHash && c1.passwordHash.length >= 32);
  assert.notEqual(c1.passwordSalt, c2.passwordSalt);
  assert.notEqual(c1.passwordHash, c2.passwordHash);

  const user = { passwordHash: c1.passwordHash, passwordSalt: c1.passwordSalt };
  assert.equal(verifyDemoPassword('Passw0rd!', user), true);
  assert.equal(verifyDemoPassword('WrongPass1', user), false);
  assert.equal(verifyDemoPassword('Passw0rd!', null), false);
  assert.equal(verifyDemoPassword('Passw0rd!', {}), false);
});

test('seeded demo accounts verify with the documented credentials', () => {
  const admin = seedUsers.find((u) => u.id === 'usr-admin');
  const ayesha = seedUsers.find((u) => u.id === 'usr-cust-ayesha');
  const hamza = seedUsers.find((u) => u.id === 'usr-cust-hamza');
  const sana = seedUsers.find((u) => u.id === 'usr-cust-sana');

  assert.equal(verifyDemoPassword('Admin@123', admin), true);
  assert.equal(verifyDemoPassword('admin@123', admin), false);
  assert.equal(verifyDemoPassword('Demo@123', ayesha), true);
  assert.equal(verifyDemoPassword('Demo@123', hamza), true);
  assert.equal(verifyDemoPassword('Demo@123', sana), true);
  assert.equal(verifyDemoPassword('Demo@123', admin), false);

  seedUsers.forEach((u) => {
    assert.ok(!JSON.stringify(u).includes('"Admin@123"'));
    assert.ok(!JSON.stringify(u).includes('"Demo@123"'));
  });
});

test('normalizeEmail trims and lowercases; stripCredentials removes secrets', () => {
  assert.equal(normalizeEmail('  Ayesha@Example.COM '), 'ayesha@example.com');
  assert.equal(normalizeEmail(null), '');

  const user = seedUsers[1];
  const publicUser = stripCredentials(user);
  assert.equal(publicUser.email, user.email);
  assert.equal('passwordHash' in publicUser, false);
  assert.equal('passwordSalt' in publicUser, false);
  assert.equal(user.passwordHash !== undefined, true);
  assert.equal(stripCredentials(null), null);
});
