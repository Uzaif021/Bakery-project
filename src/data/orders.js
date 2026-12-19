// 6 sample demo orders. Totals are computed through the shared pricing helper so stored seed
// values always match runtime pricing rules (data-model §2.8).
import { seedProducts } from './products.js';
import { seedCategories } from './categories.js';
import { seedOffers } from './offers.js';
import { seedSettings } from './settings.js';
import { computeCartPricing, computeUnitPrice } from '../utils/pricing.js';
import { CART_KEY_SEPARATOR } from '../utils/constants.js';

const SEED_TODAY = '2026-12-18';

function cakeCustomization(size, message = '') {
  return {
    size,
    flavor: 'Chocolate',
    cream: 'Chocolate',
    message,
    specialInstructions: '',
  };
}

function buildOrder({
  id,
  customerId,
  customer,
  delivery,
  lines,
  couponCode = null,
  status,
  createdAt,
}) {
  const cartItems = lines.map(({ productId, quantity, customization = null }, index) => ({
    key: `${productId}${CART_KEY_SEPARATOR}${customization ? `cake-${customization.size}-${index}` : 'base'}`,
    productId,
    quantity,
    customization,
    addedAt: createdAt,
  }));

  const pricing = computeCartPricing({
    items: cartItems,
    products: seedProducts,
    offers: seedOffers,
    settings: seedSettings,
    couponCode,
    today: SEED_TODAY,
  });

  const items = lines.map(({ productId, quantity, customization = null }) => {
    const product = seedProducts.find((p) => p.id === productId);
    const category = seedCategories.find((c) => c.id === product.categoryId);
    const basePrice = product.price;
    const unitPrice = computeUnitPrice(product, customization);
    return {
      productId,
      name: product.name,
      image: product.images[0],
      categoryName: category ? category.name : '',
      quantity,
      customization,
      basePrice,
      unitPrice,
      lineTotal: unitPrice * quantity,
    };
  });

  return {
    id,
    customerId,
    customer,
    delivery,
    items,
    subtotal: pricing.subtotal,
    discount: pricing.discount,
    couponCode: pricing.appliedOffer ? pricing.appliedOffer.code : null,
    deliveryCharge: pricing.deliveryCharge,
    grandTotal: pricing.grandTotal,
    paymentMethod: 'Cash on Delivery',
    status,
    createdAt,
    updatedAt: createdAt,
  };
}

const ayesha = {
  fullName: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '+92 321 2345678',
  address: '45 Garden Block, Gulberg II',
  city: 'Lahore',
  postalCode: '54660',
};

const hamza = {
  fullName: 'Hamza Ali',
  email: 'hamza@example.com',
  phone: '+92 333 3456789',
  address: '12 Clifton Block 5',
  city: 'Karachi',
  postalCode: '75600',
};

const sana = {
  fullName: 'Sana Fatima',
  email: 'sana@example.com',
  phone: '+92 300 4567890',
  address: '8 F-7 Markaz',
  city: 'Islamabad',
  postalCode: '44000',
};

const bilal = {
  fullName: 'Bilal Ahmed',
  email: 'bilal@example.com',
  phone: '+92 345 5678901',
  address: '22 Model Town Link Road',
  city: 'Lahore',
  postalCode: '54700',
};

export const seedOrders = [
  buildOrder({
    id: 'SC-261205-A7K2',
    customerId: 'usr-cust-ayesha',
    customer: ayesha,
    delivery: { date: '2026-12-06', time: '12:00 PM - 02:00 PM', notes: 'Please ring the bell on arrival.' },
    lines: [
      { productId: 'prod-chocolate-fudge-cake', quantity: 1, customization: cakeCustomization('Medium', 'Happy Birthday!') },
      { productId: 'prod-strawberry-cupcake', quantity: 2 },
    ],
    status: 'Delivered',
    createdAt: '2026-12-05T10:15:00.000Z',
  }),
  buildOrder({
    id: 'SC-261208-B4M9',
    customerId: 'usr-cust-hamza',
    customer: hamza,
    delivery: { date: '2026-12-09', time: '04:00 PM - 06:00 PM', notes: '' },
    lines: [
      { productId: 'prod-chocolate-chip-cookies', quantity: 2 },
      { productId: 'prod-brownie', quantity: 2 },
      { productId: 'prod-fresh-milk-bread', quantity: 1 },
    ],
    couponCode: 'WELCOME5',
    status: 'Delivered',
    createdAt: '2026-12-08T16:40:00.000Z',
  }),
  buildOrder({
    id: 'SC-261212-C2P6',
    customerId: 'usr-cust-sana',
    customer: sana,
    delivery: { date: '2026-12-13', time: '12:00 PM - 02:00 PM', notes: 'Call before delivery.' },
    lines: [
      { productId: 'prod-vanilla-birthday-cake', quantity: 1, customization: cakeCustomization('Small') },
      { productId: 'prod-chocolate-mousse', quantity: 1 },
    ],
    status: 'Out for Delivery',
    createdAt: '2026-12-12T09:05:00.000Z',
  }),
  buildOrder({
    id: 'SC-261215-D8R3',
    customerId: 'usr-cust-ayesha',
    customer: ayesha,
    delivery: { date: '2026-12-19', time: '02:00 PM - 04:00 PM', notes: '' },
    lines: [
      { productId: 'prod-cheese-croissant', quantity: 2 },
      { productId: 'prod-glazed-donut', quantity: 4 },
    ],
    couponCode: 'BAKERY15',
    status: 'Preparing',
    createdAt: '2026-12-15T11:20:00.000Z',
  }),
  buildOrder({
    id: 'SC-261217-E5T1',
    customerId: 'usr-cust-hamza',
    customer: hamza,
    delivery: { date: '2026-12-20', time: '04:00 PM - 06:00 PM', notes: 'No nuts please.' },
    lines: [
      { productId: 'prod-red-velvet-cake', quantity: 1, customization: cakeCustomization('Large') },
      { productId: 'prod-butter-cookies', quantity: 1 },
    ],
    couponCode: 'SWEET10',
    status: 'Pending',
    createdAt: '2026-12-17T18:05:00.000Z',
  }),
  buildOrder({
    id: 'SC-261210-F3W8',
    customerId: null,
    customer: bilal,
    delivery: { date: '2026-12-11', time: '04:00 PM - 06:00 PM', notes: '' },
    lines: [
      { productId: 'prod-garlic-bread', quantity: 2 },
      { productId: 'prod-chicken-patties', quantity: 2 },
    ],
    status: 'Cancelled',
    createdAt: '2026-12-10T13:30:00.000Z',
  }),
];

export default seedOrders;
