// The ONLY localStorage boundary for Sweet Crumbs Bakery.
// Every read/write is wrapped, JSON-parsed safely, and surfaced as a result envelope.
import {
  STORAGE_KEYS,
  STORAGE_KEY_LIST,
  STORAGE_PREFIX,
  STORAGE_DOMAIN_LABELS,
  SCHEMA_VERSION,
  SEED_VERSION,
  CAKE_CATEGORY_IDS,
} from './constants.js';
import { validateStoreValue } from './validation.js';
import { cloneDeep, safeJsonParse } from './helpers.js';
import { seedProducts } from '../data/products.js';
import { seedCategories } from '../data/categories.js';
import { seedUsers } from '../data/users.js';
import { seedOrders } from '../data/orders.js';
import { seedReviews } from '../data/reviews.js';
import { seedOffers } from '../data/offers.js';
import { seedSettings } from '../data/settings.js';

const UNAVAILABLE_ERROR = 'Browser storage is unavailable. Changes cannot be saved.';
const QUOTA_ERROR = 'Storage is full. Remove some data (for example uploaded images) and try again.';
const CUSTOMIZABLE_REPAIR_VERSION = 1;

/** Builds a fresh deep copy of the seed value for a storage key. */
export function createSeedValue(key, nowISO = new Date().toISOString()) {
  switch (key) {
    case STORAGE_KEYS.META:
      return {
        schemaVersion: SCHEMA_VERSION,
        seedVersion: SEED_VERSION,
        initializedAt: nowISO,
        customizableRepairVersion: CUSTOMIZABLE_REPAIR_VERSION,
      };
    case STORAGE_KEYS.PRODUCTS:
      return cloneDeep(seedProducts);
    case STORAGE_KEYS.CATEGORIES:
      return cloneDeep(seedCategories);
    case STORAGE_KEYS.USERS:
      return cloneDeep(seedUsers);
    case STORAGE_KEYS.ORDERS:
      return cloneDeep(seedOrders);
    case STORAGE_KEYS.CART:
      return { items: [], couponCode: null, updatedAt: nowISO };
    case STORAGE_KEYS.WISHLIST:
      return { productIds: [], updatedAt: nowISO };
    case STORAGE_KEYS.REVIEWS:
      return cloneDeep(seedReviews);
    case STORAGE_KEYS.OFFERS:
      return cloneDeep(seedOffers);
    case STORAGE_KEYS.SETTINGS:
      return cloneDeep(seedSettings);
    case STORAGE_KEYS.NEWSLETTER:
      return [];
    case STORAGE_KEYS.CONTACT:
      return [];
    case STORAGE_KEYS.SESSION:
      return { customerUserId: null, adminUserId: null, updatedAt: nowISO };
    default:
      return null;
  }
}

/** Returns the browser localStorage if it exists and can be accessed, otherwise null (never throws). */
export function getBrowserStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isQuotaError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

/**
 * Creates a storage adapter around a Web-Storage-like backend.
 * If the backend is missing or blocked, the adapter runs in unavailable mode.
 */
export function createStorage(backend = getBrowserStorage()) {
  const hasBackend =
    Boolean(backend) &&
    typeof backend.getItem === 'function' &&
    typeof backend.setItem === 'function' &&
    typeof backend.removeItem === 'function';

  function isAvailable() {
    if (!hasBackend) return false;
    const probeKey = `${STORAGE_PREFIX}__probe__`;
    try {
      backend.setItem(probeKey, '1');
      backend.removeItem(probeKey);
      return true;
    } catch {
      return false;
    }
  }

  function read(key) {
    if (!hasBackend) {
      return { ok: false, found: false, value: null, error: UNAVAILABLE_ERROR };
    }
    let raw;
    try {
      raw = backend.getItem(key);
    } catch {
      return { ok: false, found: false, value: null, error: UNAVAILABLE_ERROR };
    }
    if (raw === null || raw === undefined) {
      return { ok: true, found: false, value: null, error: null };
    }
    const parsed = safeJsonParse(raw);
    if (!parsed.ok) {
      return {
        ok: false,
        found: true,
        value: null,
        error: 'Saved data could not be read (invalid JSON).',
      };
    }
    return { ok: true, found: true, value: parsed.value, error: null };
  }

  function write(key, value) {
    if (!hasBackend) return { ok: false, error: UNAVAILABLE_ERROR };
    let serialized;
    try {
      serialized = JSON.stringify(value);
    } catch {
      return { ok: false, error: 'This value could not be saved (invalid data).' };
    }
    try {
      backend.setItem(key, serialized);
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: isQuotaError(err) ? QUOTA_ERROR : UNAVAILABLE_ERROR };
    }
  }

  function remove(key) {
    if (!hasBackend) return { ok: false, error: UNAVAILABLE_ERROR };
    try {
      backend.removeItem(key);
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: isQuotaError(err) ? QUOTA_ERROR : UNAVAILABLE_ERROR };
    }
  }

  function clearNamespace() {
    if (!hasBackend) return { ok: false, removed: 0, error: UNAVAILABLE_ERROR };
    let removed = 0;
    try {
      const names = [];
      if (typeof backend.length === 'number' && typeof backend.key === 'function') {
        for (let i = 0; i < backend.length; i += 1) {
          const k = backend.key(i);
          if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) names.push(k);
        }
      } else if (typeof backend === 'object') {
        Object.keys(backend).forEach((k) => {
          if (k.startsWith(STORAGE_PREFIX)) names.push(k);
        });
      }
      names.forEach((k) => {
        try {
          backend.removeItem(k);
          removed += 1;
        } catch {
          // keep removing the rest
        }
      });
      return { ok: true, removed, error: null };
    } catch {
      return { ok: false, removed, error: UNAVAILABLE_ERROR };
    }
  }

  return { isAvailable, read, write, remove, clearNamespace };
}

/**
 * Seeds missing keys and recovers corrupt/invalid keys from seed defaults.
 * Valid existing data is NEVER overwritten.
 */
export function initializeLocalData(storage = createStorage()) {
  const notices = [];
  const seededKeys = [];
  const recoveredKeys = [];

  let available = false;
  try {
    available = Boolean(storage && storage.isAvailable && storage.isAvailable());
  } catch {
    available = false;
  }

  if (!available) {
    notices.push({
      key: STORAGE_KEYS.META,
      type: 'error',
      message:
        'Browser storage is unavailable. The site is running with temporary demo data and changes will not be saved.',
    });
    return {
      notices,
      storageAvailable: false,
      seededKeys: [...STORAGE_KEY_LIST],
      recoveredKeys,
    };
  }

  const nowISO = new Date().toISOString();

  STORAGE_KEY_LIST.forEach((key) => {
    const label = STORAGE_DOMAIN_LABELS[key] || 'application';
    let result;
    try {
      result = storage.read(key);
    } catch {
      result = { ok: false, found: false, value: null, error: UNAVAILABLE_ERROR };
    }

    const handleSeedWrite = (successMessageType) => {
      const seedValue = createSeedValue(key, nowISO);
      const writeResult = storage.write(key, seedValue);
      if (writeResult.ok) {
        return true;
      }
      notices.push({
        key,
        type: 'error',
        message: `Could not save ${label} data. ${writeResult.error || UNAVAILABLE_ERROR}`,
      });
      return false;
    };

    if (!result.found) {
      // Missing key (or storage read failed): seed it.
      if (handleSeedWrite('seed')) {
        seededKeys.push(key);
      }
      return;
    }

    // Present in storage: validate JSON + schema before trusting it.
    const valid = result.ok && validateStoreValue(key, result.value);
    if (valid) return;

    if (handleSeedWrite('recover')) {
      recoveredKeys.push(key);
      notices.push({
        key,
        type: 'warning',
        message: `Saved ${label} data could not be read and was restored to demo defaults.`,
      });
    } else {
      recoveredKeys.push(key);
    }
  });

  // One-time repair for older saved data where seed cakes were stored with
  // `customizable: false`, including records whose `updatedAt` changed after a
  // legacy admin/stock save. The meta marker keeps later admin choices intact.
  try {
    const metaRead = storage.read(STORAGE_KEYS.META);
    const productsRead = storage.read(STORAGE_KEYS.PRODUCTS);
    const metaValid =
      metaRead.ok &&
      metaRead.found &&
      validateStoreValue(STORAGE_KEYS.META, metaRead.value);
    const productsValid =
      productsRead.ok &&
      productsRead.found &&
      validateStoreValue(STORAGE_KEYS.PRODUCTS, productsRead.value);

    if (metaValid && productsValid) {
      const metaWasReset =
        seededKeys.includes(STORAGE_KEYS.META) || recoveredKeys.includes(STORAGE_KEYS.META);
      const metaCurrent =
        Number(metaRead.value.customizableRepairVersion) >= CUSTOMIZABLE_REPAIR_VERSION;
      if (!metaCurrent || metaWasReset) {
        const repaired = migrateSeedProductCustomizable(productsRead.value, { includeEdited: true });
        const changed = repaired.some((product, index) => product !== productsRead.value[index]);
        if (!changed || storage.write(STORAGE_KEYS.PRODUCTS, repaired).ok) {
          if (!metaCurrent) {
            storage.write(STORAGE_KEYS.META, {
              ...metaRead.value,
              customizableRepairVersion: CUSTOMIZABLE_REPAIR_VERSION,
            });
          }
        }
      }
    }
  } catch {
    // Best-effort repair; readStore still applies the safe seed migration.
  }

  return {
    notices,
    storageAvailable: available,
    seededKeys,
    recoveredKeys,
  };
}

/**
 * Reads and validates a persisted store, falling back to the seed value when the key is missing,
 * corrupt, invalid, or browser storage is unavailable. Used by Context providers for initial state.
 */
const LEGACY_PRODUCT_IMAGE = /^\/assets\/images\/products\/([a-z0-9-]+)\.svg$/;

/**
 * Replaces legacy vector seed product images stored in older localStorage data with
 * the current photo paths, without touching admin edits or uploaded images.
 */
export function migrateLegacyProductImages(products) {
  const seedById = new Map(seedProducts.map((product) => [product.id, product]));
  return products.map((product) => {
    const seed = seedById.get(product.id);
    if (!seed || !Array.isArray(product.images)) return product;
    let changed = false;
    const images = product.images.map((img) => {
      const match = LEGACY_PRODUCT_IMAGE.exec(img);
      if (match && seed.images?.[0] === `/assets/images/products/${match[1]}.jpg`) {
        changed = true;
        return seed.images[0];
      }
      return img;
    });
    return changed ? { ...product, images } : product;
  });
}

const SEED_CUSTOMIZABLE_IDS = new Set(
  seedProducts.filter((product) => product.customizable).map((product) => product.id),
);

/**
 * Repairs untouched seed products from older localStorage data where a cake's
 * `customizable` flag was saved as false. Admin-edited products
 * (updatedAt differs from createdAt) are left untouched by default so explicit
 * changes persist. Pass `{ includeEdited: true }` for the one-time repair.
 */
export function migrateSeedProductCustomizable(products, { includeEdited = false } = {}) {
  return products.map((product) => {
    if (!product || !SEED_CUSTOMIZABLE_IDS.has(product.id)) return product;
    if (product.customizable !== false) return product;
    if (!includeEdited && product.updatedAt !== product.createdAt) return product;
    if (!CAKE_CATEGORY_IDS.includes(product.categoryId)) return product;
    return { ...product, customizable: true };
  });
}

export function readStore(key, fallback = undefined) {
  try {
    const adapter = createStorage();
    const res = adapter.read(key);
    if (res.ok && res.found && validateStoreValue(key, res.value)) {
      return key === STORAGE_KEYS.PRODUCTS
        ? migrateSeedProductCustomizable(migrateLegacyProductImages(res.value))
        : res.value;
    }
  } catch {
    // fall through to the fallback seed value
  }
  return fallback !== undefined ? fallback : createSeedValue(key);
}

export { STORAGE_KEYS };
