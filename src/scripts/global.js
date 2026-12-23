/**
 * Yankee Furniture — Global Runtime Bootstrap
 * Initializes shared styles, motion infrastructure, smooth scrolling, and global helpers.
 */

import '@styles/main.css';
import { initGSAP, cleanupGSAP } from '@animations/gsap-config.js';
import {
  initSmoothScroll,
  destroySmoothScroll,
  initScrollAnimations,
} from '@animations/scroll-animations.js';
import { initPageTransitions, cleanupPageTransitions } from '@animations/page-transitions.js';
import { initPreloader, destroyPreloader } from '@components/shared/preloader.js';
import { initCustomCursor, destroyCustomCursor } from '@components/shared/custom-cursor.js';

let isGlobalInitialized = false;

/**
 * Bootstraps global application services idempotently.
 */
export function initGlobalRuntime({ pageId } = {}) {
  if (isGlobalInitialized) return;

  initGSAP();
  initPreloader(pageId);
  initPageTransitions();
  initSmoothScroll();
  initScrollAnimations();
  initCustomCursor();

  window.addEventListener('pagehide', cleanupGlobalRuntime, { once: true });
  isGlobalInitialized = true;
}

/**
 * Tears down global instances cleanly on page unload.
 */
export function cleanupGlobalRuntime() {
  if (!isGlobalInitialized) return;

  destroyPreloader();
  destroyCustomCursor();
  destroySmoothScroll();
  cleanupPageTransitions();
  cleanupGSAP();
  isGlobalInitialized = false;
}
