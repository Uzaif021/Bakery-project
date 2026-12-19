// Three seeded demo coupon codes.
const CREATED = '2026-11-01T09:00:00.000Z';

export const seedOffers = [
  {
    id: 'offer-sweet10',
    code: 'SWEET10',
    name: 'Sweet Ten',
    description: 'Enjoy 10% off your merchandise subtotal on every order.',
    discountPercent: 10,
    enabled: true,
    expiresAt: null,
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'offer-bakery15',
    code: 'BAKERY15',
    name: 'Bakery Favorites 15',
    description: 'Save 15% on our bakery favourites, from croissants to cupcakes.',
    discountPercent: 15,
    enabled: true,
    expiresAt: null,
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'offer-welcome5',
    code: 'WELCOME5',
    name: 'Warm Welcome',
    description: 'A warm 5% welcome discount for your first sweet treat.',
    discountPercent: 5,
    enabled: true,
    expiresAt: null,
    createdAt: CREATED,
    updatedAt: CREATED,
  },
];

export default seedOffers;
