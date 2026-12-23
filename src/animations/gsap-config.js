/**
 * Yankee Furniture — Centralized GSAP & ScrollTrigger Configuration
 * Registers plugins once and provides lifecycle-tagged context tracking so
 * page-specific animation state can be torn down per navigation without
 * killing persistent global animations (footer, navigation, cursor, wipe).
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isConfigured = false;
let activeContexts = new Map(); // id -> { ctx, lifecycle }

function nextContextId() {
  return `ctx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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
 *
 * @param {() => void} setupFn
 * @param {Element | string} [scope]
 * @param {{ lifecycle?: 'page' | 'global' }} [options={}]
 * @returns {gsap.Context}
 */
export function registerAnimationContext(setupFn, scope, options = {}) {
  initGSAP();
  const lifecycle = options.lifecycle === 'global' ? 'global' : 'page';
  const id = nextContextId();
  const ctx = gsap.context(setupFn, scope);
  activeContexts.set(id, { ctx, lifecycle });
  // Let an explicit ctx.revert() from a page teardown forget the tracked
  // lifecycle entry too, so cleanupPageContexts never double-reverts.
  const origRevert = ctx.revert.bind(ctx);
  ctx.revert = (revertScope) => {
    activeContexts.delete(id);
    try {
      return origRevert(revertScope);
    } catch {
      /* already reverted by the page itself */
      return undefined;
    }
  };
  return ctx;
}

/**
 * Reverts and destroys every tracked page-lifecycle context.
 * Persistent global contexts (footer, navigation, etc.) are left untouched.
 */
export function cleanupPageContexts() {
  const stale = [];
  activeContexts.forEach((entry, id) => {
    if (entry.lifecycle === 'page') {
      try {
        entry.ctx.revert();
      } catch {
        /* already reverted */
      }
      stale.push(id);
    }
  });
  stale.forEach((id) => activeContexts.delete(id));
}

/**
 * Reverts all tracked GSAP contexts and clears stale ScrollTrigger instances.
 * Reserved for genuine page unload — never called during intra-site navigation.
 */
export function cleanupGSAP() {
  activeContexts.forEach((entry) => {
    try {
      entry.ctx.revert();
    } catch {
      /* already reverted */
    }
  });
  activeContexts.clear();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

export { gsap, ScrollTrigger };
