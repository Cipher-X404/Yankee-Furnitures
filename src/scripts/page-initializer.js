/**
 * Yankee Furniture — Page Initializer
 *
 * Centralized per-navigation initialization for the Barba-managed MPA. Each
 * page entry module (imported lazily via the central registry) invokes
 * initPage(), which:
 *   1. applies the page shell (body dataset, lang, aria-current)
 *   2. launches the page-specific content via the page's onInit
 *   3. records the page's teardown so the navigation hook can kill it on
 *      beforeLeave — GSAP contexts, ScrollTriggers, listeners and timers
 *
 * Persistent global services are NOT created here — those are mounted once in
 * initBarba() (initGlobalRuntime + initGlobalChrome).
 *
 * Returns the teardown function so the caller (Barba hook) can hold onto it.
 */

import { initGlobalRuntime } from './global.js';
import { applyPageShell } from '@components/layout/page-layout.js';
import { cleanupPageContexts } from '@animations/gsap-config.js';
import { initScrollReveals } from '@animations/scroll-reveal.js';
import { getActiveMain } from '@utils/dom.js';

let pageTeardown = null;

/**
 * Initializes a website page after DOM readiness.
 * @param {{ pageId: string, onInit?: (context: { pageMeta: any }) => (() => void) | void }} config
 * @returns {(() => void) | null} the page teardown function
 */
export function initPage(config) {
  const pageMeta = applyPageShell({ pageId: config.pageId });

  let teardown = null;
  if (typeof config.onInit === 'function') {
    try {
      const cleanup = config.onInit({ pageMeta });
      teardown = typeof cleanup === 'function' ? cleanup : null;
    } catch (error) {
      console.error(`[page-initializer] page init failed for ${config.pageId}:`, error);
      teardown = null;
    }
  }

  pageTeardown = teardown;
  return teardown;
}

/**
 * Tears down the currently mounted page (called by Barba's beforeLeave hook,
 * and by real page unload). Reverts page-scoped GSAP contexts too, so no
 * page-specific timeline or ScrollTrigger survives a navigation.
 */
export function teardownPage() {
  const teardown = pageTeardown;
  pageTeardown = null;
  if (teardown) {
    try {
      teardown();
    } catch (error) {
      console.error('[page-initializer] page teardown failed:', error);
    }
  }
  try {
    cleanupPageContexts();
  } catch (error) {
    console.error('[page-initializer] page context cleanup failed:', error);
  }
}

/** Current page teardown (for diagnostics/tests). */
export function getPageTeardown() {
  return pageTeardown;
}
