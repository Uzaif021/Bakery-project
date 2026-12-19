// Shared constants for Sweet Crumbs Bakery (frontend-only demo).
// This module is side-effect free and safe to import in Node tests.

export const APP_NAME = 'Sweet Crumbs Bakery';
export const SEED_VERSION = '2026-12-18.1';
export const SCHEMA_VERSION = 1;
export const STORAGE_PREFIX = 'sc.v1.';

export const STORAGE_KEYS = {
  META: 'sc.v1.meta',
  PRODUCTS: 'sc.v1.products',
  CATEGORIES: 'sc.v1.categories',
  USERS: 'sc.v1.users',
  ORDERS: 'sc.v1.orders',
  CART: 'sc.v1.cart',
  WISHLIST: 'sc.v1.wishlist',
  REVIEWS: 'sc.v1.reviews',
  OFFERS: 'sc.v1.offers',
  SETTINGS: 'sc.v1.settings',
  NEWSLETTER: 'sc.v1.newsletterSubscriptions',
  CONTACT: 'sc.v1.contactMessages',
  SESSION: 'sc.v1.session',
};

export const STORAGE_KEY_LIST = [
  STORAGE_KEYS.META,
  STORAGE_KEYS.PRODUCTS,
  STORAGE_KEYS.CATEGORIES,
  STORAGE_KEYS.USERS,
  STORAGE_KEYS.ORDERS,
  STORAGE_KEYS.CART,
  STORAGE_KEYS.WISHLIST,
  STORAGE_KEYS.REVIEWS,
  STORAGE_KEYS.OFFERS,
  STORAGE_KEYS.SETTINGS,
  STORAGE_KEYS.NEWSLETTER,
  STORAGE_KEYS.CONTACT,
  STORAGE_KEYS.SESSION,
];

export const STORAGE_DOMAIN_LABELS = {
  [STORAGE_KEYS.META]: 'application metadata',
  [STORAGE_KEYS.PRODUCTS]: 'product',
  [STORAGE_KEYS.CATEGORIES]: 'category',
  [STORAGE_KEYS.USERS]: 'user account',
  [STORAGE_KEYS.ORDERS]: 'order',
  [STORAGE_KEYS.CART]: 'cart',
  [STORAGE_KEYS.WISHLIST]: 'wishlist',
  [STORAGE_KEYS.REVIEWS]: 'review',
  [STORAGE_KEYS.OFFERS]: 'offer',
  [STORAGE_KEYS.SETTINGS]: 'settings',
  [STORAGE_KEYS.NEWSLETTER]: 'newsletter',
  [STORAGE_KEYS.CONTACT]: 'contact message',
  [STORAGE_KEYS.SESSION]: 'session',
};

export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  SHOP: '/shop',
  CATEGORIES: '/categories',
  PRODUCT_DETAILS: '/product/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order-success/:orderId',
  LOGIN: '/login',
  SIGNUP: '/signup',
  ACCOUNT: '/account',
  ORDERS: '/account/orders',
  WISHLIST: '/wishlist',
  CONTACT: '/contact',
  FAQ: '/faq',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCT_ADD: '/admin/products/add',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_INVENTORY: '/admin/inventory',
  ADMIN_OFFERS: '/admin/offers',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_SETTINGS: '/admin/settings',
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const TERMINAL_ORDER_STATUSES = ['Delivered', 'Cancelled'];
export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];
export const ROLES = ['customer', 'admin'];

export const STOCK = { OUT: 0, LOW_MAX: 5 };
export const FREE_DELIVERY_THRESHOLD = 3000;

export const DELIVERY_TIME_SLOTS = [
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
];

export const CAKE_SIZES = ['Small', 'Medium', 'Large'];
export const CAKE_SIZE_ADJUSTMENTS = { Small: 0, Medium: 500, Large: 1000 };
export const CAKE_FLAVORS = ['Chocolate', 'Vanilla', 'Red Velvet', 'Strawberry'];
export const CAKE_CREAMS = ['Chocolate', 'Vanilla', 'Buttercream'];
export const CAKE_CATEGORY_IDS = ['cat-birthday-cakes', 'cat-wedding-cakes', 'cat-chocolate-cakes'];

export const DEFAULT_CUSTOMIZATION = {
  size: 'Small',
  flavor: 'Chocolate',
  cream: 'Chocolate',
  message: '',
  specialInstructions: '',
};

export const PAYMENT_METHODS = ['Cash on Delivery'];
export const DEFAULT_PAYMENT_METHOD = 'Cash on Delivery';
export const UNAVAILABLE_PAYMENT_METHOD = 'Online Payment';

export const CATEGORY_ALIASES = {
  cakes: CAKE_CATEGORY_IDS,
  bread: ['cat-fresh-bread'],
};

// Home "Shop by Category" shortcuts (FR-009).
export const HOME_CATEGORY_SHORTCUTS = [
  {
    label: 'Cakes',
    filter: 'cakes',
    description: 'Birthday, wedding and chocolate cakes baked to order.',
    icon: 'cake',
  },
  {
    label: 'Cupcakes',
    filter: 'cat-cupcakes',
    description: 'Soft little cakes with swirled frosting.',
    icon: 'cupcake',
  },
  {
    label: 'Cookies',
    filter: 'cat-cookies',
    description: 'Crisp, chewy and baked fresh in small batches.',
    icon: 'cookie',
  },
  {
    label: 'Bread',
    filter: 'bread',
    description: 'Daily-baked loaves with a golden crust.',
    icon: 'bread',
  },
  {
    label: 'Pastries',
    filter: 'cat-pastries',
    description: 'Flaky savoury and sweet oven-fresh pastries.',
    icon: 'croissant',
  },
  {
    label: 'Donuts',
    filter: 'cat-donuts',
    description: 'Pillowy donuts glazed and decorated by hand.',
    icon: 'donut',
  },
  {
    label: 'Desserts',
    filter: 'cat-desserts',
    description: 'Mousse, brownies and cheesecakes to finish sweetly.',
    icon: 'dessert',
  },
];

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
];

export const IMAGE_ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
];
export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024; // 5 MB raw file
export const MAX_PRODUCT_IMAGES = 4;
export const MIN_PRODUCT_IMAGES = 1;

export const CART_KEY_SEPARATOR = '::';
export const SHOP_PAGE_SIZE = 8;

export const ANNOUNCEMENT_TEXT =
  'Freshly Baked Daily | Free Delivery on Orders Above Rs. 3,000';

export const DEMO_DISCLOSURES = {
  footer:
    'Frontend-only demonstration: products, accounts and orders are stored only in this browser. Nothing is sent to a real bakery and no real payments are processed.',
  auth: 'Demo account — stored only in this browser; not secure real-world authentication.',
  checkout:
    'Demo checkout — no real payment is collected or processed. Orders are saved locally for demonstration only.',
  onlinePayment: 'Demo only — unavailable',
  orderConfirmation:
    'This is a frontend demonstration. Your order has not been transmitted to a real bakery.',
  admin:
    'Demo admin dashboard — data is stored locally in this browser and is not secured like a production admin panel.',
  reviews: 'Sample demo reviews — stored locally in this browser.',
  testimonials: 'Sample testimonials for demonstration only.',
  chart: 'Sample data',
  contact:
    'Demo contact form — messages are saved only in this browser and no email is sent.',
  newsletter:
    'Demo newsletter — subscriptions are saved only in this browser; no emails are sent.',
};

export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@sweetcrumbs.example', password: 'Admin@123' },
  customer: { email: 'ayesha@example.com', password: 'Demo@123' },
};
