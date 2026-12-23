/**
 * Yankee Furniture — Saved Pieces (Wishlist)
 * Offline-first persistence in localStorage. Cosmetic only — no backend.
 * Each saved descriptor carries everything the corner counter needs to render.
 * Storage failures degrade silently (the page still works for the session).
 */

export const WISHLIST_KEY = 'yankee-wishlist-v1';
export const WISHLIST_EVENT = 'yankee:wishlist-change';

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WISHLIST_EVENT));
  }
}

function readRaw() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item === 'object' && !!item.key);
  } catch {
    return [];
  }
}

function writeRaw(items) {
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable — session still works */
  }
}

/** @returns {Array<{ key: string, name: string, roomLabel?: string, priceNote?: string, price: number|null, image: string, alt: string, url: string }>} */
export function getWishlist() {
  return readRaw();
}

/** @param {string} key */
export function isWishlisted(key) {
  return readRaw().some((item) => item.key === key);
}

/** @param {object} item — must carry a stable item.key */
export function addWishlistItem(item) {
  if (!item || !item.key) return;
  const items = readRaw().filter((i) => i.key !== item.key);
  items.push({
    key: item.key,
    name: item.name || 'Untitled piece',
    roomLabel: item.roomLabel || '',
    priceNote: item.priceNote || '',
    price: typeof item.price === 'number' ? item.price : null,
    image: item.image || '',
    alt: item.alt || item.name || '',
    url: item.url || '/gallery/',
  });
  writeRaw(items);
  emitChange();
}

/** @param {string} key */
export function removeWishlistItem(key) {
  writeRaw(readRaw().filter((i) => i.key !== key));
  emitChange();
}

/**
 * Toggles an item. Returns true when it was added, false when removed.
 * @param {object} item
 */
export function toggleWishlistItem(item) {
  const items = readRaw();
  if (items.some((i) => i.key === item.key)) {
    writeRaw(items.filter((i) => i.key !== item.key));
    emitChange();
    return false;
  }
  addWishlistItem(item);
  return true;
}

export function clearWishlist() {
  writeRaw([]);
  emitChange();
}
