/**
 * Yankee Furniture — Centralized GSAP & ScrollTrigger Configuration
 * Registers plugins once and provides clean initialization/cleanup hooks.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isConfigured = false;
let activeContexts = new Set();

/**
 * Registers GSAP plugins and configures default motion settings idempotently.
 * @returns {{ gsap: typeof gsap, ScrollTrigger: typeof ScrollTrigger }}
 */
export function initGSAP() {
  if (!isConfigured) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.defaults({
      ease: 'power3.out',
      duration: 0.8,
    });

    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    isConfigured = true;
  }

  return { gsap, ScrollTrigger };
}

/**
 * Tracks a GSAP context so page cleanup can revert animations cleanly without duplicates.
 * @param {() => void} setupFn
 * @param {Element | string} [scope]
 * @returns {gsap.Context}
 */
export function registerAnimationContext(setupFn, scope) {
  initGSAP();
  const ctx = gsap.context(setupFn, scope);
  activeContexts.add(ctx);
  return ctx;
}

/**
 * Reverts all tracked GSAP contexts and clears stale ScrollTrigger instances.
 */
export function cleanupGSAP() {
  activeContexts.forEach((ctx) => ctx.revert());
  activeContexts.clear();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

export { gsap, ScrollTrigger };
