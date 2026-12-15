/**
 * Yankee Furniture — Path & URL Resolution Utilities
 * Guarantees consistent trailing-slash routing and base-aware asset resolution
 * across all nested MPA route depths.
 */

const BASE_URL = import.meta.env.BASE_URL || '/';

/**
 * Normalizes a route path to always begin with "/" and end with "/".
 * Query strings and hashes are preserved if provided.
 * @param {string} route
 * @returns {string}
 */
export function normalizeRoutePath(route = '/') {
  if (!route) return '/';

  const hashIndex = route.indexOf('#');
  const queryIndex = route.indexOf('?');
  const splitIndex =
    hashIndex !== -1 && queryIndex !== -1
      ? Math.min(hashIndex, queryIndex)
      : Math.max(hashIndex, queryIndex);

  const rawPath = splitIndex === -1 ? route : route.slice(0, splitIndex);
  const suffix = splitIndex === -1 ? '' : route.slice(splitIndex);

  let normalized = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  if (normalized !== '/' && !normalized.endsWith('/')) {
    normalized = `${normalized}/`;
  }

  return `${normalized}${suffix}`;
}

/**
 * Resolves an internal page route against the configured Vite BASE_URL.
 * @param {string} route
 * @returns {string}
 */
export function resolveRoute(route = '/') {
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const normalizedRoute = normalizeRoutePath(route).replace(/^\/+/, '');
  return `${normalizedBase}${normalizedRoute}`;
}

/**
 * Resolves a static file inside `/public` regardless of current route depth.
 * @param {string} assetPath - Path relative to `/public` (e.g. "images/hero.jpg")
 * @returns {string}
 */
export function resolvePublicAsset(assetPath = '') {
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const cleanedAsset = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanedAsset}`;
}

/**
 * Returns the normalized current pathname (with trailing slash).
 * @returns {string}
 */
export function getCurrentPath() {
  if (typeof window === 'undefined') return '/';
  return normalizeRoutePath(window.location.pathname);
}

/**
 * Checks whether a target route matches the current page URL.
 * @param {string} targetRoute
 * @param {boolean} [exact=true]
 * @returns {boolean}
 */
export function isActiveRoute(targetRoute, exact = true) {
  const current = getCurrentPath();
  const target = normalizeRoutePath(targetRoute);

  if (exact) {
    return current === target;
  }

  if (target === '/') {
    return current === '/';
  }

  return current === target || current.startsWith(target);
}
