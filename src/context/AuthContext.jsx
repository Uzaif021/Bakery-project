import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO_CREDENTIALS, STORAGE_KEYS } from '../utils/constants.js';
import { readStore, createStorage } from '../utils/storage.js';
import { seedUsers } from '../data/users.js';
import {
  createDemoCredentials,
  normalizeEmail,
  stripCredentials,
  verifyDemoPassword,
} from '../utils/auth.js';
import {
  validateSignupForm,
  validateLoginForm,
  validatePasswordChangeForm,
  validateProfileForm,
  validateSession,
  validateStoreValue,
} from '../utils/validation.js';
import { generateId } from '../utils/helpers.js';

const AuthContext = createContext(null);

const GENERIC_LOGIN_ERROR = 'Invalid email or password.';
const DUPLICATE_EMAIL_ERROR = 'An account with this email already exists.';

export function AuthProvider({ children }) {
  const [storage] = useState(() => createStorage());
  const [users, setUsers] = useState(() => readStore(STORAGE_KEYS.USERS));
  const [session, setSession] = useState(() => readStore(STORAGE_KEYS.SESSION));
  const bootstrapped = useRef(false);

  const persistUsers = useCallback(
    (next) => {
      if (!validateStoreValue(STORAGE_KEYS.USERS, next)) {
        return { ok: false, error: 'Account data failed validation and was not saved.' };
      }
      return storage.write(STORAGE_KEYS.USERS, next);
    },
    [storage],
  );

  const persistSession = useCallback(
    (next) => {
      if (!validateStoreValue(STORAGE_KEYS.SESSION, next)) {
        return { ok: false, error: 'Session data failed validation and was not saved.' };
      }
      return storage.write(STORAGE_KEYS.SESSION, next);
    },
    [storage],
  );

  // Bootstrap cleanup: clear session pointers that reference missing users or the wrong role.
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    const customerOk =
      session.customerUserId === null ||
      users.some((u) => u.id === session.customerUserId && u.role === 'customer');
    const adminOk =
      session.adminUserId === null ||
      users.some((u) => u.id === session.adminUserId && u.role === 'admin');
    if (customerOk && adminOk) return;
    const cleaned = {
      customerUserId: customerOk ? session.customerUserId : null,
      adminUserId: adminOk ? session.adminUserId : null,
      updatedAt: new Date().toISOString(),
    };
    if (validateSession(cleaned)) {
      const res = storage.write(STORAGE_KEYS.SESSION, cleaned);
      if (res.ok) setSession(cleaned);
    }
  }, [session, users, storage]);

  const findSessionUser = (list, id, role) =>
    list.find((u) => u.id === id && u.role === role) || null;

  const currentUser = useMemo(
    () => stripCredentials(findSessionUser(users, session.customerUserId, 'customer')),
    [users, session.customerUserId],
  );
  const adminUser = useMemo(
    () => stripCredentials(findSessionUser(users, session.adminUserId, 'admin')),
    [users, session.adminUserId],
  );
  const customers = useMemo(
    () => users.filter((u) => u.role === 'customer').map(stripCredentials),
    [users],
  );

  const signup = useCallback(
    (input = {}) => {
      const values = {
        fullName: String(input.fullName ?? '').trim(),
        email: String(input.email ?? '').trim(),
        password: String(input.password ?? ''),
        confirmPassword: String(input.confirmPassword ?? ''),
      };
      const validation = validateSignupForm(values);
      if (!validation.valid) {
        return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
      }
      const email = normalizeEmail(values.email);
      if (users.some((u) => normalizeEmail(u.email) === email)) {
        return {
          ok: false,
          error: DUPLICATE_EMAIL_ERROR,
          errors: { email: DUPLICATE_EMAIL_ERROR },
        };
      }
      const credentials = createDemoCredentials(values.password);
      const nowISO = new Date().toISOString();
      const existingIds = users.map((u) => u.id);
      let id = generateId('usr');
      while (existingIds.includes(id)) id = generateId('usr');
      const user = {
        id,
        role: 'customer',
        fullName: values.fullName,
        email,
        phone: '',
        ...credentials,
        address: '',
        city: '',
        postalCode: '',
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      const nextUsers = [...users, user];
      const usersWrite = persistUsers(nextUsers);
      if (!usersWrite.ok) return { ok: false, error: usersWrite.error };

      const nextSession = {
        ...session,
        customerUserId: id,
        updatedAt: nowISO,
      };
      const sessionWrite = persistSession(nextSession);
      if (!sessionWrite.ok) {
        // Roll back the users write so storage and state stay consistent.
        persistUsers(users);
        return { ok: false, error: sessionWrite.error };
      }
      setUsers(nextUsers);
      setSession(nextSession);
      return { ok: true, user: stripCredentials(user) };
    },
    [users, session, persistUsers, persistSession],
  );

  const login = useCallback(
    (input = {}) => {
      const values = {
        email: String(input.email ?? '').trim(),
        password: String(input.password ?? ''),
      };
      const validation = validateLoginForm(values);
      if (!validation.valid) {
        return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
      }
      const email = normalizeEmail(values.email);
      const user = users.find((u) => u.role === 'customer' && normalizeEmail(u.email) === email);
      if (!user || !verifyDemoPassword(values.password, user)) {
        return { ok: false, error: GENERIC_LOGIN_ERROR };
      }
      const nextSession = {
        ...session,
        customerUserId: user.id,
        updatedAt: new Date().toISOString(),
      };
      const sessionWrite = persistSession(nextSession);
      if (!sessionWrite.ok) return { ok: false, error: sessionWrite.error };
      setSession(nextSession);
      return { ok: true, user: stripCredentials(user) };
    },
    [users, session, persistSession],
  );

  const logout = useCallback(() => {
    if (session.customerUserId === null) return { ok: true };
    const nextSession = {
      ...session,
      customerUserId: null,
      updatedAt: new Date().toISOString(),
    };
    const sessionWrite = persistSession(nextSession);
    if (!sessionWrite.ok) return { ok: false, error: sessionWrite.error };
    setSession(nextSession);
    return { ok: true };
  }, [session, persistSession]);

  const adminLogin = useCallback(
    (input = {}) => {
      const values = {
        email: String(input.email ?? '').trim(),
        password: String(input.password ?? ''),
      };
      const validation = validateLoginForm(values);
      if (!validation.valid) {
        return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
      }
      const email = normalizeEmail(values.email);
      const isDemoAdmin =
        email === normalizeEmail(DEMO_CREDENTIALS.admin.email) &&
        values.password === DEMO_CREDENTIALS.admin.password;
      let nextUsers = users;
      let user = users.find((u) => u.role === 'admin' && normalizeEmail(u.email) === email);

      // The demo admin credentials are fixed and documented. Repair a stale/corrupt local
      // admin record or restore a missing one so the documented demo login always works.
      if (isDemoAdmin) {
        if (!user) {
          const seedAdmin = seedUsers.find(
            (u) => u.role === 'admin' && normalizeEmail(u.email) === email,
          );
          if (seedAdmin) {
            user = { ...seedAdmin };
            nextUsers = [...users, user];
          }
        } else if (!verifyDemoPassword(values.password, user)) {
          user = {
            ...user,
            ...createDemoCredentials(DEMO_CREDENTIALS.admin.password),
            updatedAt: new Date().toISOString(),
          };
          nextUsers = users.map((u) => (u.id === user.id ? user : u));
        }
      }

      if (!user || !verifyDemoPassword(values.password, user)) {
        return { ok: false, error: GENERIC_LOGIN_ERROR };
      }

      if (nextUsers !== users) {
        const usersWrite = persistUsers(nextUsers);
        if (!usersWrite.ok) return { ok: false, error: usersWrite.error };
      }

      const nextSession = {
        ...session,
        adminUserId: user.id,
        updatedAt: new Date().toISOString(),
      };
      const sessionWrite = persistSession(nextSession);
      if (!sessionWrite.ok) {
        if (nextUsers !== users) persistUsers(users);
        return { ok: false, error: sessionWrite.error };
      }
      if (nextUsers !== users) setUsers(nextUsers);
      setSession(nextSession);
      return { ok: true, user: stripCredentials(user) };
    },
    [users, session, persistUsers, persistSession],
  );

  const adminLogout = useCallback(() => {
    if (session.adminUserId === null) return { ok: true };
    const nextSession = {
      ...session,
      adminUserId: null,
      updatedAt: new Date().toISOString(),
    };
    const sessionWrite = persistSession(nextSession);
    if (!sessionWrite.ok) return { ok: false, error: sessionWrite.error };
    setSession(nextSession);
    return { ok: true };
  }, [session, persistSession]);

  const updateProfile = useCallback(
    (input = {}) => {
      const me = users.find((u) => u.id === session.customerUserId && u.role === 'customer');
      if (!me) return { ok: false, error: 'Please sign in to update your profile.' };
      const values = {
        fullName: String(input.fullName ?? '').trim(),
        phone: String(input.phone ?? '').trim(),
        address: String(input.address ?? '').trim(),
        city: String(input.city ?? '').trim(),
        postalCode: String(input.postalCode ?? '').trim(),
      };
      const validation = validateProfileForm(values);
      if (!validation.valid) {
        return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
      }
      const updated = { ...me, ...values, updatedAt: new Date().toISOString() };
      const nextUsers = users.map((u) => (u.id === me.id ? updated : u));
      const usersWrite = persistUsers(nextUsers);
      if (!usersWrite.ok) return { ok: false, error: usersWrite.error };
      setUsers(nextUsers);
      return { ok: true, user: stripCredentials(updated) };
    },
    [users, session.customerUserId, persistUsers],
  );

  const changePassword = useCallback(
    (input = {}) => {
      const me = users.find((u) => u.id === session.customerUserId && u.role === 'customer');
      if (!me) return { ok: false, error: 'Please sign in to change your password.' };
      const values = {
        currentPassword: String(input.currentPassword ?? ''),
        newPassword: String(input.newPassword ?? ''),
        confirmPassword: String(input.confirmPassword ?? ''),
      };
      const validation = validatePasswordChangeForm(values);
      if (!validation.valid) {
        return { ok: false, error: 'Please fix the highlighted fields.', errors: validation.errors };
      }
      if (!verifyDemoPassword(values.currentPassword, me)) {
        return {
          ok: false,
          error: 'Current password is incorrect.',
          errors: { currentPassword: 'Current password is incorrect.' },
        };
      }
      const credentials = createDemoCredentials(values.newPassword);
      const updated = { ...me, ...credentials, updatedAt: new Date().toISOString() };
      const nextUsers = users.map((u) => (u.id === me.id ? updated : u));
      const usersWrite = persistUsers(nextUsers);
      if (!usersWrite.ok) return { ok: false, error: usersWrite.error };
      setUsers(nextUsers);
      return { ok: true };
    },
    [users, session.customerUserId, persistUsers],
  );

  const value = useMemo(
    () => ({
      currentUser,
      adminUser,
      customers,
      isCustomerAuthenticated: Boolean(currentUser),
      isAdminAuthenticated: Boolean(adminUser),
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      adminLogin,
      adminLogout,
    }),
    [
      currentUser,
      adminUser,
      customers,
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      adminLogin,
      adminLogout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider.');
  return ctx;
}

export default AuthContext;
