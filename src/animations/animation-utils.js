/**
 * Yankee Furniture — Reusable Animation Utilities
 * Infrastructure helpers for guarded GSAP execution and ScrollTrigger lifecycle.
 */

import { initGSAP, registerAnimationContext, ScrollTrigger } from './gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';

/**
 * Runs an animation setup callback only when reduced motion is not active,
 * otherwise executes an optional immediate fallback.
 * @param {() => void} animateFn
 * @param {() => void} [reducedFallback]
 */
export function withMotionGuard(animateFn, reducedFallback) {
  if (prefersReducedMotion()) {
    if (typeof reducedFallback === 'function') {
      reducedFallback();
    }
    return;
  }

  initGSAP();
  animateFn();
}

/**
 * Creates a scoped GSAP context bound to a DOM container.
 * @param {Element | string} scope
 * @param {() => void} setupFn
 */
export function createScopedAnimation(scope, setupFn) {
  return registerAnimationContext(setupFn, scope);
}

/**
 * Refreshes ScrollTrigger layout measurements after dynamic DOM changes.
 */
export function refreshScrollTriggers() {
  initGSAP();
  ScrollTrigger.refresh();
}
