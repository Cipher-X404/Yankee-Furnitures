/**
 * Yankee Furniture — Preloader Infrastructure Hook (Preparation Phase)
 * Guarded by site feature flags and reduced-motion preferences.
 */

import { SITE_CONFIG } from '@data/site-config.js';
import { prefersReducedMotion } from '@utils/device.js';

let initialized = false;

/**
 * Initializes the preloader lifecycle if enabled.
 * Visual design and sequence timing will be added in a subsequent phase.
 */
export function initPreloader() {
  if (initialized) return;
  if (!SITE_CONFIG.features.preloader || prefersReducedMotion()) {
    return;
  }

  initialized = true;
}
