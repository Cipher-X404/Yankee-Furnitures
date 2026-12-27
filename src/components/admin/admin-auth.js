/**
 * Yankee Furniture — The Desk · Admin Auth (demo, localStorage-backed)
 * A front-end-only credential store so the desk can be signed into without a
 * backend. Passwords are hashed with SHA-256 (crypto.subtle) before storage;
 * this is a demonstration gate, not production security — swap for a real
 * auth API when one exists.
 */

import { resolveRoute } from '@utils/path-resolver.js';

const USERS_KEY = 'yf-admin-users';
const SESSION_KEY = 'yf-admin-session';
const SETTINGS_KEY = 'yf-admin-settings';

export const DEMO_CREDENTIALS = {
  name: 'Desk Keeper',
  email: 'desk@yankeefurnitures.ng',
  password: 'atelier-2026',
  role: 'Owner',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ------------------------------------------------------------------ */
/* Storage helpers                                                     */
/* ------------------------------------------------------------------ */

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — desk runs session-less */
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

/* ------------------------------------------------------------------ */
/* Password hashing                                                    */
/* ------------------------------------------------------------------ */

async function hashPassword(password) {
  const input = `yf-desk::${password}`;
  try {
    if (window.crypto?.subtle) {
      const buffer = await window.crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(input)
      );
      return Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    /* fall through to the simple hash */
  }
  // Fallback for non-secure contexts: FNV-1a style fold (demo only).
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `fnv-${hash.toString(16)}`;
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

function getUsers() {
  const users = readJSON(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

function saveUsers(users) {
  writeJSON(USERS_KEY, users);
}

async function seedDemoUser() {
  const users = getUsers();
  const exists = users.some((user) => user.email === DEMO_CREDENTIALS.email);
  if (exists) return;
  users.push({
    name: DEMO_CREDENTIALS.name,
    email: DEMO_CREDENTIALS.email,
    role: DEMO_CREDENTIALS.role,
    passwordHash: await hashPassword(DEMO_CREDENTIALS.password),
    createdAt: new Date().toISOString(),
  });
  saveUsers(users);
}

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(String(email || '').trim());
}

export async function signup({ name, email, password, role }) {
  await seedDemoUser();
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (cleanName.length < 2) return { ok: false, error: 'Enter your full name.' };
  if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Enter a valid email address.' };
  if (!password || password.length < 8) {
    return { ok: false, error: 'Choose a password of at least 8 characters.' };
  }

  const users = getUsers();
  if (users.some((user) => user.email === cleanEmail)) {
    return { ok: false, error: 'A desk key already exists for this email. Sign in instead.' };
  }

  const user = {
    name: cleanName,
    email: cleanEmail,
    role: role || 'Workshop',
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  startSession(user);
  return { ok: true, user };
}

export async function login({ email, password }) {
  await seedDemoUser();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const user = getUsers().find((entry) => entry.email === cleanEmail);
  if (!user) {
    return { ok: false, error: 'No desk key found for this email.' };
  }
  const candidate = await hashPassword(password || '');
  if (candidate !== user.passwordHash) {
    return { ok: false, error: 'The desk key does not match. Try again.' };
  }
  startSession(user);
  return { ok: true, user };
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

function startSession(user) {
  writeJSON(SESSION_KEY, {
    email: user.email,
    name: user.name,
    role: user.role,
    ts: Date.now(),
  });
}

export function getSession() {
  const session = readJSON(SESSION_KEY, null);
  if (!session || !session.email) return null;
  return session;
}

export function logout() {
  removeKey(SESSION_KEY);
}

/**
 * Guards the desk: redirects to the sign-in page when there is no session.
 * @returns {object | null} the session, or null after redirecting
 */
export function requireSession() {
  const session = getSession();
  if (!session) {
    window.location.replace(resolveRoute('/admin/login/'));
    return null;
  }
  return session;
}

export function goToDesk() {
  window.location.assign(resolveRoute('/admin/'));
}

export function goToLogin() {
  window.location.assign(resolveRoute('/admin/login/'));
}

/* ------------------------------------------------------------------ */
/* Desk settings (persisted)                                           */
/* ------------------------------------------------------------------ */

export const DEFAULT_SETTINGS = {
  deskHours: 'Mon–Sat, 9AM–6PM',
  contactEmail: 'hello@yankeefurnitures.ng',
  contactPhone: '+234 800 000 0000',
  showroomOpen: true,
  autoReply: false,
  lowStockAlerts: true,
};

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...readJSON(SETTINGS_KEY, {}) };
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  writeJSON(SETTINGS_KEY, next);
  return next;
}
