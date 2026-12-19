// Seeded demo admin + 3 sample customers. Passwords are stored ONLY as non-cryptographic
// demo hashes with fixed salts (see README for the documented demo credentials).
import { hashDemoPassword } from '../utils/auth.js';

function seededUser({
  id,
  role,
  fullName,
  email,
  phone,
  password,
  salt,
  address,
  city,
  postalCode,
  createdAt = '2026-11-01T10:00:00.000Z',
}) {
  return {
    id,
    role,
    fullName,
    email,
    phone,
    passwordHash: hashDemoPassword(password, salt),
    passwordSalt: salt,
    address,
    city,
    postalCode,
    createdAt,
    updatedAt: createdAt,
  };
}

export const seedUsers = [
  seededUser({
    id: 'usr-admin',
    role: 'admin',
    fullName: 'Sweet Crumbs Admin',
    email: 'admin@sweetcrumbs.example',
    phone: '+92 300 1234567',
    password: 'Admin@123',
    salt: '5c0a1f2e3d4b5a69',
    address: '123 Baker Street, Gulberg III',
    city: 'Lahore',
    postalCode: '54660',
    createdAt: '2026-11-01T08:00:00.000Z',
  }),
  seededUser({
    id: 'usr-cust-ayesha',
    role: 'customer',
    fullName: 'Ayesha Khan',
    email: 'ayesha@example.com',
    phone: '+92 321 2345678',
    password: 'Demo@123',
    salt: 'a1e5ha0c0ffeec0de',
    address: '45 Garden Block, Gulberg II',
    city: 'Lahore',
    postalCode: '54660',
  }),
  seededUser({
    id: 'usr-cust-hamza',
    role: 'customer',
    fullName: 'Hamza Ali',
    email: 'hamza@example.com',
    phone: '+92 333 3456789',
    password: 'Demo@123',
    salt: 'ha3mza9c0ffee1234',
    address: '12 Clifton Block 5',
    city: 'Karachi',
    postalCode: '75600',
  }),
  seededUser({
    id: 'usr-cust-sana',
    role: 'customer',
    fullName: 'Sana Fatima',
    email: 'sana@example.com',
    phone: '+92 300 4567890',
    password: 'Demo@123',
    salt: '5a4a6a7c0ffee567',
    address: '8 F-7 Markaz',
    city: 'Islamabad',
    postalCode: '44000',
  }),
];

export default seedUsers;
