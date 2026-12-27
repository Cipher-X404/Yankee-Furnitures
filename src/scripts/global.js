/**
 * Yankee Furniture — Global Runtime Bootstrap (persistent across navigations)
 *
 * Initializes shared infrastructure exactly once per browser session. Global
 * services survive Barba navigation as long as the document lives: GSAP,
 * Lenis smooth scrolling, the custom cursor, the wishlist counter and the
 * home preloader. Page-specific services are NOT here — they are mounted and
 * torn down per navigation by the page initializer (src/scripts/page-initializer.js).
 */

import '@styles/main.css';
import { initGSAP, cleanupGSAP } from '@animations/gsap-config.js';
import {
  initSmoothScroll,
  destroySmoothScroll,
  initScrollAnimations,
} from '@animations/scroll-animations.js';
import { initPreloader, destroyPreloader } from '@components/shared/preloader.js';
import { initCustomCursor, destroyCustomCursor } from '@components/shared/custom-cursor.js';
import { initWishlistCounter } from '@components/shared/wishlist-counter.js';
import { initPaintingTilt } from '@animations/tilt-cards.js';

let isGlobalInitialized = false;
let stopPaintingTilt = null;

/**
 * Bootstraps global application services idempotently.
 * @param {{ pageId?: string }} [options]
 */
export function initGlobalRuntime({ pageId } = {}) {
  if (isGlobalInitialized) return;

  initGSAP();
  initPreloader(pageId);
  initSmoothScroll();
  initScrollAnimations();
  initCustomCursor();
  initWishlistCounter();
  stopPaintingTilt = initPaintingTilt();

  window.addEventListener('pagehide', cleanupGlobalRuntime, { once: true });
  isGlobalInitialized = true;
}

/**
 * Tears down global instances cleanly on genuine page unload (full reload,
 * external navigation, threshold hand-off). Never called during Barba
 * navigations — Barba replaces page content, not the document.
 */
export function cleanupGlobalRuntime() {
  if (!isGlobalInitialized) return;

  if (stopPaintingTilt) {
    stopPaintingTilt();
    stopPaintingTilt = null;
  }

  destroyPreloader();
  destroyCustomCursor();
  destroySmoothScroll();
  cleanupGSAP();
  isGlobalInitialized = false;
}
