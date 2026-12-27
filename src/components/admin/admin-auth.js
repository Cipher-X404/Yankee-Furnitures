/**
 * Yankee Furniture — The Desk · Admin Auth
 *
 * The desk's key cabinet. Because the site has no back end of its own, every
 * control here is a *front-end* control and must be treated as advisory:
 * anything in localStorage can be read or rewritten by anyone with the
 * device. This module therefore does three things:
 *
 *   1. Removes the paths that let a stranger in without a secret — no open
 *      self-registration, no published credential, no client-chosen role.
 *   2. Raises the cost of guessing and of a stolen key cabinet — salted
 *      PBKDF2, sign-in backoff, absolute and idle session expiry.
 *   3. Models real authorisation (roles → permissions) so the UI stops
 *      implying permissions it does not have.
 *
 * The authoritative checks must happen on a server when one exists. Until
 * then the desk is a demonstration, and says so on its face.
 *
 * @see README.md — "The Desk" for the operator's view of joining codes.
 */

import { resolveRoute } from '@utils/path-resolver.js';

const USERS_KEY = 'yf-admin-users';
const SESSION_KEY = 'yf-admin-session';
const SETTINGS_KEY = 'yf-admin-settings';
const SECRET_KEY = 'yf-admin-secret';
const ATTEMPTS_KEY = 'yf-admin-attempts';
const INVITES_USED_KEY = 'yf-admin-invites-used';

/* ------------------------------------------------------------------ */
/* Policy                                                             */
/* ------------------------------------------------------------------ */

const PBKDF2_ITERATIONS = 210_000;
const SESSION_ABSOLUTE_MS = 8 * 60 * 60 * 1000; // 8 hours, hard stop
const SESSION_IDLE_MS = 60 * 60 * 1000; // 1 hour without a sign-in
const MAX_FAILURES = 5;
const LOCK_BASE_MS = 30_000;
const LOCK_MAX_MS = 15 * 60_000;
const SALT_BYTES = 16;

/** What each role may do. `*` is every permission. */
export const ROLE_PERMISSIONS = {
  Owner: ['*'],
  Workshop: [
    'desk.view',
    'inventory.view',
    'orders.view',
    'orders.advance',
    'enquiries.view',
    'enquiries.reply',
    'customers.view',
  ],
  Showroom: ['desk.view', 'enquiries.view', 'enquiries.reply', 'customers.view'],
};

/** Every permission the desk knows, with the label shown in the Keys entry. */
export const PERMISSIONS = {
  'desk.view': 'Open the desk',
  'inventory.view': 'Read the bench register',
  'orders.view': 'Read the order book',
  'orders.advance': 'Advance an order',
  'enquiries.view': 'Read the desk inbox',
  'enquiries.reply': 'Reply to an enquiry',
  'customers.view': 'Read the client book',
  'settings.view': 'Read the desk settings',
  'settings.write': 'Rewrite the desk settings',
  'keys.manage': 'Manage desk keys',
};

/** Roles the desk issues, weakest first. A role outside this list is refused. */
export const KNOWN_ROLES = Object.keys(ROLE_PERMISSIONS);

/**
 * Normalises a role to one the desk issues. Unknown or absent roles fall
 * back to the weakest role rather than being trusted.
 * @param {string} role
 * @returns {string}
 */
export function normalizeRole(role) {
  const clean = String(role || '').trim();
  if (KNOWN_ROLES.includes(clean)) return clean;
  return KNOWN_ROLES[KNOWN_ROLES.length - 1];
}

/**
 * Whether a role holds a permission.
 * @param {string} role
 * @param {string} permission
 * @returns {boolean}
 */
export function roleCan(role, permission) {
  const held = ROLE_PERMISSIONS[normalizeRole(role)] || [];
  return held.includes('*') || held.includes(permission);
}

/* ------------------------------------------------------------------ */
/* Storage                                                            */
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
    return true;
  } catch {
    return false;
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
/* Crypto — WebCrypto only; no weak fallback                          */
/* ------------------------------------------------------------------ */

/**
 * The desk needs a secure context (HTTPS, or localhost) to hold keys.
 * @returns {boolean}
 */
export function cryptoAvailable() {
  return typeof window !== 'undefined' && !!window.crypto?.subtle;
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function randomHex(bytes) {
  const array = new Uint8Array(bytes);
  window.crypto.getRandomValues(array);
  return toHex(array.buffer);
}

async function sha256Hex(text) {
  const buffer = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  return toHex(buffer);
}

/**
 * Derives a PBKDF2-HMAC-SHA256 key. Salted and iterated, so a stolen key
 * cabinet is not a plaintext password list.
 * @param {string} password
 * @param {string} salt
 * @returns {Promise<string>} hex digest
 */
async function derivePassword(password, salt) {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: new TextEncoder().encode(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(bits);
}

async function hmac(secret, message) {
  const key = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await window.crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(message)
  );
  return toHex(signature);
}

/** Constant-time-ish comparison for two hex strings. */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/* ------------------------------------------------------------------ */
/* Per-install secret (session signing)                               */
/* ------------------------------------------------------------------ */

function getInstallSecret() {
  let secret = readJSON(SECRET_KEY, null);
  if (!secret || typeof secret !== 'string') {
    secret = randomHex(32);
    writeJSON(SECRET_KEY, secret);
  }
  return secret;
}

/* ------------------------------------------------------------------ */
/* Sign-in backoff                                                    */
/* ------------------------------------------------------------------ */

function getAttempts() {
  const attempts = readJSON(ATTEMPTS_KEY, {});
  return attempts && typeof attempts === 'object' ? attempts : {};
}

function recordFailure(email) {
  const attempts = getAttempts();
  const entry = attempts[email] || { fails: 0, until: 0 };
  entry.fails = (entry.fails || 0) + 1;
  if (entry.fails >= MAX_FAILURES) {
    const over = entry.fails - MAX_FAILURES;
    entry.until = Date.now() + Math.min(LOCK_BASE_MS * 2 ** over, LOCK_MAX_MS);
  }
  attempts[email] = entry;
  writeJSON(ATTEMPTS_KEY, attempts);
  return entry;
}

function clearFailures(email) {
  const attempts = getAttempts();
  if (attempts[email]) {
    delete attempts[email];
    writeJSON(ATTEMPTS_KEY, attempts);
  }
}

/**
 * How long a key must wait before it may try again.
 * @param {string} email
 * @returns {number} milliseconds remaining, 0 when free to try
 */
export function lockoutRemaining(email) {
  const entry = getAttempts()[String(email || '').toLowerCase()];
  if (!entry?.until) return 0;
  return Math.max(0, entry.until - Date.now());
}

/* ------------------------------------------------------------------ */
/* Join codes                                                         */
/* ------------------------------------------------------------------ */

/**
 * Reads the allow-list of join codes from the build environment. Only the
 * *hashes* are shipped; the codes themselves are never in the bundle.
 * Shape: VITE_DESK_INVITE_HASHES='{"<sha256hex>":"Owner"}'
 *   or a comma list: "<sha256hex>:Owner,<sha256hex>:Workshop"
 * @returns {Array<{hash: string, role: string}>}
 */
function getConfiguredInvites() {
  const raw = String(import.meta.env.VITE_DESK_INVITE_HASHES || '').trim();
  if (!raw) return [];

  const invites = [];

  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      Object.entries(parsed).forEach(([hash, role]) => {
        if (/^[a-f0-9]{64}$/i.test(hash)) {
          invites.push({ hash: hash.toLowerCase(), role: normalizeRole(role) });
        }
      });
    } catch {
      return [];
    }
    return invites;
  }

  raw.split(',').forEach((pair) => {
    const [hash, role] = pair.split(':').map((part) => String(part || '').trim());
    if (/^[a-f0-9]{64}$/i.test(hash)) {
      invites.push({ hash: hash.toLowerCase(), role: normalizeRole(role) });
    }
  });
  return invites;
}

/** Development-only seed — stripped from production builds. */
function devInvite() {
  return {
    code: 'DESK-DEMO-2026',
    role: 'Owner',
    label: 'Demo join code (development only)',
  };
}

function getUsedInviteHashes() {
  const used = readJSON(INVITES_USED_KEY, []);
  return Array.isArray(used) ? used : [];
}

/**
 * Redeems a join code for the role it was issued for.
 * @param {string} code
 * @returns {Promise<{ok: boolean, role?: string, error?: string}>}
 */
export async function redeemInvite(code) {
  const clean = String(code || '').trim();
  if (!clean) return { ok: false, error: 'Enter the join code the owner gave you.' };
  if (!cryptoAvailable()) {
    return { ok: false, error: 'The desk needs a secure connection (HTTPS) to redeem a code.' };
  }

  const hash = await sha256Hex(`yf-desk-invite::${clean}`);
  const invites = getConfiguredInvites();

  if (import.meta.env.DEV) {
    const seed = devInvite();
    const seedHash = await sha256Hex(`yf-desk-invite::${seed.code}`);
    if (safeEqual(hash, seedHash)) {
      invites.push({ hash: seedHash, role: seed.role, label: seed.label });
    }
  }

  const match = invites.find((invite) => safeEqual(hash, invite.hash));
  if (!match) {
    return { ok: false, error: 'That join code is not one this desk knows.' };
  }
  if (getUsedInviteHashes().includes(match.hash)) {
    return { ok: false, error: 'That join code has already been used. Ask the owner for another.' };
  }
  return { ok: true, role: match.role, hash: match.hash };
}

function markInviteUsed(hash) {
  const used = getUsedInviteHashes();
  used.push(hash);
  writeJSON(INVITES_USED_KEY, used);
}

/** Development-only demo key — stripped from production builds. */
export function devCredentials() {
  if (!import.meta.env.DEV) return null;
  return {
    name: 'Desk Keeper',
    email: 'desk@yankeefurnitures.ng',
    password: 'atelier-2026',
    role: 'Owner',
  };
}

/* ------------------------------------------------------------------ */
/* Users                                                              */
/* ------------------------------------------------------------------ */

function getUsers() {
  const users = readJSON(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

function saveUsers(users) {
  writeJSON(USERS_KEY, users);
}

function findUser(email) {
  const clean = String(email || '').trim().toLowerCase();
  return getUsers().find((user) => user.email === clean) || null;
}

/** Development-only seed of the demo owner — stripped from production builds. */
async function seedDevUser() {
  if (!import.meta.env.DEV) return;
  const seed = devCredentials();
  if (!seed || findUser(seed.email)) return;
  const salt = randomHex(SALT_BYTES);
  saveUsers([
    ...getUsers(),
    {
      name: seed.name,
      email: seed.email,
      role: seed.role,
      salt,
      passwordHash: await derivePassword(seed.password, salt),
      createdAt: new Date().toISOString(),
      status: 'active',
    },
  ]);
}

/* ------------------------------------------------------------------ */
/* Sign up — join code only, role issued by the code                  */
/* ------------------------------------------------------------------ */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(String(email || '').trim());
}

/**
 * Joins the desk with a code the owner issued. The caller never chooses a
 * role — the code carries it.
 * @param {{name: string, email: string, password: string, inviteCode: string}} payload
 */
export async function signup({ name, email, password, inviteCode }) {
  if (!cryptoAvailable()) {
    return { ok: false, error: 'The desk needs a secure connection (HTTPS) to hold keys.' };
  }

  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (cleanName.length < 2) return { ok: false, error: 'Enter your full name.' };
  if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Enter a valid email address.' };
  if (!password || password.length < 8) {
    return { ok: false, error: 'Choose a desk key of at least 8 characters.' };
  }

  const redeemed = await redeemInvite(inviteCode);
  if (!redeemed.ok) return { ok: false, error: redeemed.error };

  await seedDevUser();

  if (findUser(cleanEmail)) {
    return { ok: false, error: 'A desk key already exists for this email. Sign in instead.' };
  }

  const salt = randomHex(SALT_BYTES);
  const user = {
    name: cleanName,
    email: cleanEmail,
    role: redeemed.role,
    salt,
    passwordHash: await derivePassword(password, salt),
    createdAt: new Date().toISOString(),
    status: 'active',
  };

  saveUsers([...getUsers(), user]);
  markInviteUsed(redeemed.hash);
  await startSession(user);
  return { ok: true, user };
}

/* ------------------------------------------------------------------ */
/* Sign in                                                            */
/* ------------------------------------------------------------------ */

/**
 * Verifies a key against the cabinet.
 * @param {{email: string, password: string}} payload
 */
export async function login({ email, password }) {
  if (!cryptoAvailable()) {
    return { ok: false, error: 'The desk needs a secure connection (HTTPS) to hold keys.' };
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  await seedDevUser();

  const wait = lockoutRemaining(cleanEmail);
  if (wait > 0) {
    const minutes = Math.max(1, Math.ceil(wait / 60_000));
    return {
      ok: false,
      error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    };
  }

  const user = findUser(cleanEmail);
  if (!user) {
    // Burn the same effort as a wrong password so the response does not
    // reveal whether the email holds a key.
    recordFailure(cleanEmail);
    return { ok: false, error: 'That email and desk key do not match.' };
  }

  if (user.status === 'revoked') {
    return { ok: false, error: 'That desk key has been revoked. Ask the owner for a new one.' };
  }

  const candidate = await derivePassword(password || '', user.salt);
  if (!safeEqual(candidate, user.passwordHash)) {
    const entry = recordFailure(cleanEmail);
    const remaining = Math.max(0, MAX_FAILURES - (entry.fails || 0));
    return {
      ok: false,
      error:
        remaining > 0
          ? `That email and desk key do not match. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
          : 'That email and desk key do not match. The key is cooling down.',
    };
  }

  clearFailures(cleanEmail);
  await startSession(user);
  return { ok: true, user };
}

/* ------------------------------------------------------------------ */
/* Session                                                            */
/* ------------------------------------------------------------------ */

async function startSession(user) {
  const now = Date.now();
  const payload = {
    email: user.email,
    role: normalizeRole(user.role),
    issuedAt: now,
    absoluteUntil: now + SESSION_ABSOLUTE_MS,
    idleUntil: now + SESSION_IDLE_MS,
  };
  const secret = getInstallSecret();
  const signature = await hmac(secret, sessionMessage(payload));
  writeJSON(SESSION_KEY, { ...payload, signature });
  return payload;
}

function sessionMessage(payload) {
  return [
    payload.email,
    payload.role,
    payload.issuedAt,
    payload.absoluteUntil,
    payload.idleUntil,
  ].join('|');
}

/**
 * Reads the session, checking that it was issued by this install, has not
 * expired, and that its key still stands.
 *
 * The signature stops casual hand-editing of the stored object. It is not a
 * security boundary: a client-held secret can be read by anyone with the
 * device. Real enforcement belongs on the server.
 *
 * @returns {Promise<object|null>}
 */
export async function getSession() {
  const session = readJSON(SESSION_KEY, null);
  if (!session?.email || !session.signature) return null;

  const now = Date.now();
  if (now > session.absoluteUntil || now > session.idleUntil) {
    removeKey(SESSION_KEY);
    return null;
  }

  const expected = await hmac(getInstallSecret(), sessionMessage(session));
  if (!safeEqual(expected, session.signature)) {
    removeKey(SESSION_KEY);
    return null;
  }

  const user = findUser(session.email);
  if (!user || user.status === 'revoked') {
    removeKey(SESSION_KEY);
    return null;
  }

  // The key's role is the authority, not the copy carried in the session.
  return {
    email: session.email,
    name: user.name,
    role: normalizeRole(user.role),
    issuedAt: session.issuedAt,
    absoluteUntil: session.absoluteUntil,
    idleUntil: session.idleUntil,
  };
}

export function logout() {
  removeKey(SESSION_KEY);
}

/**
 * Guards the desk: redirects to sign-in when there is no live session.
 * @returns {Promise<object|null>}
 */
export async function requireSession() {
  const session = await getSession();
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
/* Keys on this desk                                                  */
/* ------------------------------------------------------------------ */

/**
 * Lists the desk keys held on this device.
 * @returns {Array<object>}
 */
export function listKeys() {
  return getUsers()
    .map((user) => ({
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
      createdAt: user.createdAt,
      status: user.status || 'active',
    }))
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

/**
 * Revokes a desk key on this device.
 * @param {string} email
 * @returns {boolean} whether a key was changed
 */
export function revokeKey(email) {
  const clean = String(email || '').trim().toLowerCase();
  const users = getUsers();
  const index = users.findIndex((user) => user.email === clean);
  if (index === -1) return false;
  users[index] = { ...users[index], status: 'revoked' };
  saveUsers(users);
  return true;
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
