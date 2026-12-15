/**
 * Yankee Furniture — Page Transition System Hooks (Preparation Phase)
 * Provides a centralized MPA transition lifecycle ready for future implementation.
 */

import { initGSAP } from './gsap-config.js';

let initialized = false;

/**
 * Initializes global page transition listeners once per page load.
 */
export function initPageTransitions() {
  if (initialized) return;
  initGSAP();
  initialized = true;
}

/**
 * Cleans up page transition state.
 */
export function cleanupPageTransitions() {
  initialized = false;
}
