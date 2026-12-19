// Demo-only credential helpers.
// IMPORTANT: this is a non-cryptographic hash used ONLY to avoid storing plaintext demo
// passwords in localStorage. It is NOT secure authentication and must never be reused.

function fnv1a(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function mix(input, rounds = 12) {
  let a = fnv1a(input);
  let b = fnv1a(`${input}::${a}`);
  let c = fnv1a(`${b}::${input}::${a}`);
  let out = '';
  for (let i = 0; i < rounds; i += 1) {
    a = (fnv1a(`${a}:${c}:${i}`) ^ b) >>> 0;
    b = (fnv1a(`${b}:${a}:${c}:${i}`) + a) >>> 0;
    c = (fnv1a(`${c}:${i}:${b}:${a}`) ^ a) >>> 0;
    out += a.toString(16).padStart(8, '0');
  }
  return out;
}

export function hashDemoPassword(password, salt) {
  return mix(`sc::${String(salt ?? '')}::${String(password ?? '')}`);
}

function randomSalt() {
  try {
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // ignore and fall back
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

export function createDemoCredentials(password) {
  const passwordSalt = randomSalt();
  const passwordHash = hashDemoPassword(password, passwordSalt);
  return { passwordHash, passwordSalt };
}

export function verifyDemoPassword(password, user) {
  if (!user || typeof user.passwordHash !== 'string' || typeof user.passwordSalt !== 'string') {
    return false;
  }
  return hashDemoPassword(password, user.passwordSalt) === user.passwordHash;
}

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function stripCredentials(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, ...publicUser } = user;
  return publicUser;
}
