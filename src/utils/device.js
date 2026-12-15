/**
 * Yankee Furniture — Device, Viewport & Motion Preference Utilities
 */

/**
 * Checks whether the user prefers reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Subscribes to changes in the user's reduced-motion preference.
 * @param {(reduced: boolean) => void} callback
 * @returns {() => void}
 */
export function onReducedMotionChange(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listener = (event) => callback(event.matches);

  mediaQuery.addEventListener('change', listener);
  return () => mediaQuery.removeEventListener('change', listener);
}

/**
 * Checks whether the primary input device supports fine pointer / hover (desktop mouse/trackpad).
 * Used to decide whether to enable custom cursor behavior.
 * @returns {boolean}
 */
export function hasFinePointer() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Checks if the viewport is currently scrollable vertically.
 * @returns {boolean}
 */
export function isPageScrollable() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.scrollHeight > window.innerHeight + 2;
}

/**
 * Debounces a callback function.
 * @template {(...args: any[]) => void} T
 * @param {T} fn
 * @param {number} [delay=150]
 * @returns {T}
 */
export function debounce(fn, delay = 150) {
  let timerId = null;
  return /** @type {T} */ ((...args) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => fn(...args), delay);
  });
}
