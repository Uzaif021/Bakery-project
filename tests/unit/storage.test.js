import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createStorage,
  initializeLocalData,
  createSeedValue,
  readStore,
  migrateSeedProductCustomizable,
} from '../../src/utils/storage.js';
import { STORAGE_KEYS, STORAGE_KEY_LIST, STORAGE_PREFIX } from '../../src/utils/constants.js';
import { validateStoreValue } from '../../src/utils/validation.js';
import { seedOrders } from '../../src/data/orders.js';
import { seedProducts } from '../../src/data/products.js';

class MemoryStorage {
  constructor() {
    this.store = new Map();
  }
  getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null;
  }
  setItem(key, value) {
    this.store.set(key, String(value));
  }
  removeItem(key) {
    this.store.delete(key);
  }
  key(index) {
    return Array.from(this.store.keys())[index] ?? null;
  }
  get length() {
    return this.store.size;
  }
}

test('createSeedValue produces valid seed data for all 13 keys', () => {
  STORAGE_KEY_LIST.forEach((key) => {
    const value = createSeedValue(key, '2026-12-18T00:00:00.000Z');
    assert.equal(validateStoreValue(key, value), true, `seed for ${key} should be valid`);
  });
  assert.equal(STORAGE_KEY_LIST.length, 13);
  assert.equal(createSeedValue(STORAGE_KEYS.PRODUCTS).length, 16);
  assert.equal(createSeedValue(STORAGE_KEYS.CATEGORIES).length, 9);
  assert.equal(createSeedValue(STORAGE_KEYS.USERS).length, 4);
  assert.equal(createSeedValue(STORAGE_KEYS.ORDERS).length, 6);
  assert.equal(createSeedValue(STORAGE_KEYS.REVIEWS).length, 8);
  assert.equal(createSeedValue(STORAGE_KEYS.OFFERS).length, 3);
  assert.deepEqual(createSeedValue(STORAGE_KEYS.CART).items, []);
  assert.deepEqual(createSeedValue(STORAGE_KEYS.WISHLIST).productIds, []);
  assert.deepEqual(createSeedValue(STORAGE_KEYS.NEWSLETTER), []);
  assert.deepEqual(createSeedValue(STORAGE_KEYS.CONTACT), []);
  assert.deepEqual(createSeedValue(STORAGE_KEYS.SESSION, '2026-12-18T00:00:00.000Z'), {
    customerUserId: null,
    adminUserId: null,
    updatedAt: '2026-12-18T00:00:00.000Z',
  });
});

test('seed reviews have 5 approved, 2 pending, 1 rejected and seed orders match expected totals', () => {
  const reviews = createSeedValue(STORAGE_KEYS.REVIEWS);
  const counts = reviews.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(counts, { approved: 5, pending: 2, rejected: 1 });

  const byId = Object.fromEntries(seedOrders.map((o) => [o.id, o]));
  assert.equal(byId['SC-261205-A7K2'].grandTotal, 3700);
  assert.equal(byId['SC-261205-A7K2'].deliveryCharge, 0);
  assert.equal(byId['SC-261208-B4M9'].discount, 99);
  assert.equal(byId['SC-261208-B4M9'].grandTotal, 2131);
  assert.equal(byId['SC-261212-C2P6'].grandTotal, 2900);
  assert.equal(byId['SC-261215-D8R3'].discount, 270);
  assert.equal(byId['SC-261215-D8R3'].grandTotal, 1780);
  assert.equal(byId['SC-261217-E5T1'].subtotal, 4300);
  assert.equal(byId['SC-261217-E5T1'].discount, 430);
  assert.equal(byId['SC-261217-E5T1'].grandTotal, 3870);
  assert.equal(byId['SC-261210-F3W8'].grandTotal, 1310);
  assert.equal(byId['SC-261210-F3W8'].customerId, null);
  const revenue = seedOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.grandTotal, 0);
  assert.equal(revenue, 14381);
});

test('empty storage seeds all 13 keys and marks storage available', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  const result = initializeLocalData(storage);
  assert.equal(result.storageAvailable, true);
  assert.equal(result.seededKeys.length, 13);
  assert.equal(result.recoveredKeys.length, 0);
  assert.equal(result.notices.length, 0);
  STORAGE_KEY_LIST.forEach((key) => {
    assert.equal(mem.getItem(key) !== null, true, `${key} should exist`);
  });
  const products = JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS));
  assert.equal(products.length, 16);
});

test('corrupt JSON in one key only re-seeds that key and preserves valid data', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  const customCart = {
    items: [
      {
        key: 'prod-brownie::base',
        productId: 'prod-brownie',
        quantity: 2,
        customization: null,
        addedAt: '2026-12-18T10:00:00.000Z',
      },
    ],
    couponCode: 'SWEET10',
    updatedAt: '2026-12-18T10:00:00.000Z',
  };
  assert.equal(storage.write(STORAGE_KEYS.CART, customCart).ok, true);
  mem.setItem(STORAGE_KEYS.PRODUCTS, '{bad json');

  const result = initializeLocalData(storage);
  assert.deepEqual(result.recoveredKeys, [STORAGE_KEYS.PRODUCTS]);
  assert.equal(result.notices.length, 1);
  assert.equal(result.notices[0].type, 'warning');
  assert.match(result.notices[0].message, /Saved product data could not be read and was restored to demo defaults\./);
  assert.deepEqual(JSON.parse(mem.getItem(STORAGE_KEYS.CART)), customCart);
  assert.equal(JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS)).length, 16);
});

test('wrong-shape stored values are recovered from seed defaults', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  mem.setItem(STORAGE_KEYS.SETTINGS, '{}');
  mem.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify({ productIds: 'nope', updatedAt: 'x' }));
  mem.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify({ not: 'an array' }));

  const result = initializeLocalData(storage);
  assert.deepEqual(result.recoveredKeys.sort(), [
    STORAGE_KEYS.PRODUCTS,
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.WISHLIST,
  ].sort());
  assert.equal(validateStoreValue(STORAGE_KEYS.SETTINGS, JSON.parse(mem.getItem(STORAGE_KEYS.SETTINGS))), true);
});

test('valid existing data is never overwritten on re-initialization', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  const settings = JSON.parse(mem.getItem(STORAGE_KEYS.SETTINGS));
  settings.bakeryName = 'My Custom Bakery';
  settings.deliveryCharge = 400;
  storage.write(STORAGE_KEYS.SETTINGS, settings);

  const result = initializeLocalData(storage);
  assert.equal(result.recoveredKeys.length, 0);
  assert.equal(result.seededKeys.length, 0);
  const stored = JSON.parse(mem.getItem(STORAGE_KEYS.SETTINGS));
  assert.equal(stored.bakeryName, 'My Custom Bakery');
  assert.equal(stored.deliveryCharge, 400);
});

test('unavailable storage runs in memory with an error notice', () => {
  const storage = createStorage(null);
  assert.equal(storage.isAvailable(), false);
  const read = storage.read(STORAGE_KEYS.PRODUCTS);
  assert.equal(read.found, false);
  const write = storage.write(STORAGE_KEYS.PRODUCTS, []);
  assert.equal(write.ok, false);
  assert.match(write.error, /unavailable/i);

  const result = initializeLocalData(storage);
  assert.equal(result.storageAvailable, false);
  assert.equal(result.notices.length, 1);
  assert.equal(result.notices[0].type, 'error');
  assert.equal(result.seededKeys.length, 13);
});

test('backend whose getItem/setItem throw is treated as unavailable', () => {
  const throwing = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('SecurityError');
    },
    removeItem() {
      throw new Error('SecurityError');
    },
  };
  const storage = createStorage(throwing);
  assert.equal(storage.isAvailable(), false);
  const read = storage.read(STORAGE_KEYS.CART);
  assert.equal(read.found, false);
  const result = initializeLocalData(storage);
  assert.equal(result.storageAvailable, false);
  assert.equal(result.notices[0].type, 'error');
});

test('quota errors return a structured failure and leave previous value unchanged', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  const before = mem.getItem(STORAGE_KEYS.PRODUCTS);

  const originalSetItem = mem.setItem.bind(mem);
  mem.setItem = (key, value) => {
    if (key === STORAGE_KEYS.PRODUCTS) {
      const err = new Error('Quota exceeded');
      err.name = 'QuotaExceededError';
      throw err;
    }
    return originalSetItem(key, value);
  };

  const result = storage.write(STORAGE_KEYS.PRODUCTS, [{ huge: 'data' }]);
  assert.equal(result.ok, false);
  assert.match(result.error, /Storage is full/);
  assert.equal(mem.getItem(STORAGE_KEYS.PRODUCTS), before);
});

test('clearNamespace removes only sc.v1.* keys', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  mem.setItem('unrelated.key', 'keep-me');
  mem.setItem('sc.v0.old', 'keep-me-too');

  const result = storage.clearNamespace();
  assert.equal(result.ok, true);
  assert.equal(result.removed, 13);
  assert.equal(mem.getItem('unrelated.key'), 'keep-me');
  assert.equal(mem.getItem('sc.v0.old'), 'keep-me-too');
  STORAGE_KEY_LIST.forEach((key) => {
    assert.ok(key.startsWith(STORAGE_PREFIX));
    assert.equal(mem.getItem(key), null);
  });
});

test('read reports invalid JSON as found but not ok', () => {
  const mem = new MemoryStorage();
  mem.setItem(STORAGE_KEYS.CART, '{oops');
  const storage = createStorage(mem);
  const res = storage.read(STORAGE_KEYS.CART);
  assert.equal(res.ok, false);
  assert.equal(res.found, true);
  assert.equal(res.value, null);
});

test('migrateSeedProductCustomizable restores untouched seed cakes saved with customizable false', () => {
  const products = structuredClone(seedProducts).map((product) =>
    product.id === 'prod-vanilla-birthday-cake' || product.id === 'prod-red-velvet-cake'
      ? { ...product, customizable: false }
      : product,
  );
  const migrated = migrateSeedProductCustomizable(products);
  assert.equal(migrated.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, true);
  assert.equal(migrated.find((p) => p.id === 'prod-red-velvet-cake').customizable, true);
  // Original input is not mutated.
  assert.equal(products.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, false);
  // Non-cake seed products stay non-customizable.
  assert.equal(migrated.find((p) => p.id === 'prod-brownie').customizable, false);
});

test('migrateSeedProductCustomizable leaves admin-edited products untouched', () => {
  const products = structuredClone(seedProducts).map((product) =>
    product.id === 'prod-vanilla-birthday-cake'
      ? { ...product, customizable: false, updatedAt: '2026-12-20T00:00:00.000Z' }
      : product,
  );
  const migrated = migrateSeedProductCustomizable(products);
  assert.equal(migrated.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, false);

  const repaired = migrateSeedProductCustomizable(products, { includeEdited: true });
  assert.equal(repaired.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, true);
});

test('initializeLocalData runs the customizable repair once and preserves later admin changes', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);

  // Simulate older saved data: no repair marker, and Vanilla was saved as
  // non-customizable after its updatedAt timestamp changed.
  const meta = JSON.parse(mem.getItem(STORAGE_KEYS.META));
  delete meta.customizableRepairVersion;
  mem.setItem(STORAGE_KEYS.META, JSON.stringify(meta));
  const legacyProducts = JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS)).map((product) =>
    product.id === 'prod-vanilla-birthday-cake'
      ? {
          ...product,
          customizable: false,
          updatedAt: '2026-12-20T10:00:00.000Z',
        }
      : product,
  );
  mem.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(legacyProducts));

  const firstRun = initializeLocalData(storage);
  assert.deepEqual(firstRun.recoveredKeys, []);
  const repairedProducts = JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS));
  assert.equal(repairedProducts.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, true);
  assert.equal(JSON.parse(mem.getItem(STORAGE_KEYS.META)).customizableRepairVersion, 1);

  // Once the repair marker is present, a later admin decision to disable
  // customization must persist across reloads.
  const adminDisabled = repairedProducts.map((product) =>
    product.id === 'prod-vanilla-birthday-cake'
      ? { ...product, customizable: false, updatedAt: '2026-12-21T10:00:00.000Z' }
      : product,
  );
  mem.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(adminDisabled));
  initializeLocalData(storage);
  const afterAdminChange = JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS));
  assert.equal(afterAdminChange.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, false);
});

test('readStore repairs legacy customizable false from stored products', () => {
  const mem = new MemoryStorage();
  const storage = createStorage(mem);
  initializeLocalData(storage);
  const stored = JSON.parse(mem.getItem(STORAGE_KEYS.PRODUCTS));
  const legacy = stored.map((product) =>
    product.id === 'prod-vanilla-birthday-cake' ? { ...product, customizable: false } : product,
  );
  mem.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(legacy));

  const previousWindow = globalThis.window;
  globalThis.window = { localStorage: mem };
  try {
    const products = readStore(STORAGE_KEYS.PRODUCTS);
    assert.equal(products.find((p) => p.id === 'prod-vanilla-birthday-cake').customizable, true);

    const adminEdited = legacy.map((product) =>
      product.id === 'prod-red-velvet-cake'
        ? { ...product, customizable: false, updatedAt: '2026-12-20T00:00:00.000Z' }
        : product,
    );
    mem.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(adminEdited));
    const next = readStore(STORAGE_KEYS.PRODUCTS);
    assert.equal(next.find((p) => p.id === 'prod-red-velvet-cake').customizable, false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
