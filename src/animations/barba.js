/**
 * Yankee Furniture — Central Navigation Manager (Barba.js)
 *
 * Barba is the single navigation authority for the MPA. It owns:
 *   - the WebGL liquid distortion transition (cover → molten hold → swap → unwind)
 *   - the mount/cleanup of page-specific content, exactly once per page
 *   - scroll reset on forward navigation, scroll restoration on browser back
 *   - Lenis pause/resume/resize and ScrollTrigger refresh on every navigation
 *
 * Global services (nav, footer, cursor, wishlist counter, preloader) persist
 * across navigations — they live in <body>, outside the Barba container.
 *
 * Lifecycle (per navigation, except the initial load):
 *   click capture → record click origin for liquid wavefront
 *   beforeLeave   → lock scroll, melt outgoing view (menu overlay or active page)
 *                   into living WebGL liquid, THEN tear down outgoing page safely
 *                   underneath full cover (no mid-frame jumps on pinned heroes)
 *   afterEnter    → remove stale containers, mount incoming page, restore/reset
 *                   scroll + resize Lenis, wait 2 rAFs for settled layout,
 *                   capture incoming texture, unwind liquid into live page,
 *                   unlock scroll, refresh ScrollTrigger
 *
 * The initial load has no transition (there is no prior page to melt); the
 * first mount happens via the once-phase of afterEnter, which fires with
 * trigger === 'barba'.
 */

import barba from '@barba/core';

import { initGlobalRuntime } from '@scripts/global.js';
import { teardownPage } from '@scripts/page-initializer.js';
import { initGlobalChrome } from '@components/layout/page-layout.js';
import {
  closeFullscreenNavigation,
  forceCloseNavigationForTransition,
} from '@components/navigation/fullscreen-navigation.js';
import { getPageLoader, DEFAULT_PAGE_NAMESPACE } from '@scripts/pages-registry.js';
import { refreshScrollTriggers } from './animation-utils.js';
import { setSmoothScrollPaused, getLenis } from './scroll-animations.js';
import { lockScroll, unlockScroll, getActiveMain } from '@utils/dom.js';
import {
  playCover,
  playRevealAndEntrance,
  prepareTransition,
  recordTransitionClickOrigin,
  resetWipe,
  shouldSkipTransition,
  warmTransitionEngine,
} from './transitions.js';

let barbaInitialized = false;

/** Map<namespace, { x: number, y: number }> — outgoing page scroll positions. */
const savedScrolls = new Map();

function currentNamespace() {
  const container = document.querySelector('[data-barba="container"]');
  return container?.getAttribute('data-barba-namespace') || DEFAULT_PAGE_NAMESPACE;
}

/**
 * Distinguishes browser-history restores from click navigations.
 * Only back/forward/popstate restore the recorded scroll position.
 */
function isHistoryTrigger(data) {
  const trigger = data?.trigger;
  return typeof trigger === 'string' && ['back', 'forward', 'popstate'].includes(trigger);
}

/**
 * Removes stale (old) containers left in the DOM by Barba's staggered
 * container-swap. The new container is the last one in document order; the
 * rest are removed so page-mount queries (#main-content etc.) resolve to the
 * incoming page.
 */
function removeStaleContainers() {
  const containers = Array.from(document.querySelectorAll('[data-barba="container"]'));
  if (containers.length <= 1) return;
  containers.slice(0, -1).forEach((el) => el.remove());
}

async function mountPage(namespace) {
  const loader = getPageLoader(namespace);
  try {
    await loader();
  } catch (error) {
    // Page-specific mount failure should not strand the visitor — log it and
    // continue so the transition still completes.
    console.error('[barba] page mount failed for', namespace, ':', error);
  }
}

function getSavedScroll(data) {
  if (!isHistoryTrigger(data)) return null;
  try {
    const current = barba?.history?.current;
    const scroll = current?.scroll;
    if (scroll && typeof scroll.y === 'number' && scroll.y > 0) return scroll.y;
  } catch {
    /* history internals — best effort */
  }
  return null;
}

function resetScroll(saved) {
  const top = saved !== null && saved > 0 ? saved : 0;
  window.scrollTo({ top, left: 0, behavior: 'instant' });
  const lenis = getLenis();
  if (lenis) {
    // Lenis stores its own scroll state & cached height — keep both honest.
    lenis.resize?.();
    lenis.scrollTo(top, { immediate: true, duration: 0 });
  }
}

function waitFrames(count = 2) {
  return new Promise((resolve) => {
    const step = (remaining) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(remaining - 1));
    };
    step(count);
  });
}

function refreshAll() {
  try {
    getLenis()?.resize?.();
    refreshScrollTriggers();
  } catch {
    /* best effort */
  }
}

async function runCover(outgoingScope, isHistory) {
  lockScroll();
  setSmoothScrollPaused(true);
  prepareTransition({ isHistory });
  try {
    await playCover(outgoingScope);
  } catch (error) {
    console.error('[barba] cover failed:', error);
    resetWipe();
    unlockScroll();
    setSmoothScrollPaused(false);
  }
}

async function runReveal(scope) {
  if (shouldSkipTransition() || !scope) {
    resetWipe();
    unlockScroll();
    setSmoothScrollPaused(false);
    refreshAll();
    return;
  }
  try {
    await playRevealAndEntrance(scope);
  } finally {
    unlockScroll();
    setSmoothScrollPaused(false);
    refreshAll();
  }
}

/**
 * Creates (and inits) the Barba instance. Idempotent.
 * @returns {typeof barba}
 */
export function initBarba() {
  if (barbaInitialized) return barba;
  barbaInitialized = true;

  const pageId = currentNamespace();

  initGlobalRuntime({ pageId });
  initGlobalChrome({ pageId });

  // Pre-compile WebGL liquid shader on idle so first navigation has zero stutter
  warmTransitionEngine();

  /* ---------- click tracking for liquid wavefront origin & same-URL guard ---------- */
  // Registered in the capture phase so:
  //   1. We capture the exact click position before Barba starts navigating.
  //   2. Same-URL links stay on the current page instead of triggering a hard reload.
  document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('a[href]');
    if (!link || link.hasAttribute('data-barba-prevent')) return;
    if (link.getAttribute('target') === '_blank' || link.hasAttribute('download')) return;
    if (event.defaultPrevented) return;

    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      return;
    }

    let target;
    try {
      target = new URL(rawHref, window.location.href);
    } catch {
      return;
    }
    if (target.origin !== window.location.origin) return;

    // Record exact click coordinates for the WebGL liquid distortion origin
    if (typeof event.clientX === 'number' && typeof event.clientY === 'number') {
      const rect = link.getBoundingClientRect();
      const x = event.clientX || (rect.left + rect.width / 2);
      const y = event.clientY || (rect.top + rect.height / 2);
      recordTransitionClickOrigin(x, y);
    }

    if (target.pathname !== window.location.pathname) return;

    // Same-URL click: keep visitor on current page and scroll to top smoothly.
    event.preventDefault();
    event.stopPropagation();
    if (document.body?.dataset?.navState === 'open') {
      closeFullscreenNavigation();
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 0.9 });
  }, true);

  /* ---------- beforeLeave: melt outgoing view → THEN tear down under cover ---------- */
  barba.hooks.beforeLeave(async (data) => {
    // Record where the visitor left THIS page — browser back/forward must
    // restore that position, not the position the page was first mounted at.
    try {
      savedScrolls.set(currentNamespace(), { x: window.scrollX, y: window.scrollY });
    } catch {
      /* best effort */
    }

    const navWasOpen = document.body?.dataset?.navState === 'open';
    const isHistory = isHistoryTrigger(data);

    // If the fullscreen menu is open, snapshot & melt the menu itself directly
    // into the incoming page so there is zero double-animation or jarring pop.
    const outgoingScope = navWasOpen
      ? document.querySelector('[data-component="fullscreen-navigation"]')
      : getActiveMain();

    await runCover(outgoingScope, isHistory);

    // Now that the molten WebGL surface fully covers the viewport, silently
    // collapse the menu overlay (if open) and tear down outgoing page animations
    // without any visible snap or pinned-section jump.
    if (navWasOpen) {
      forceCloseNavigationForTransition();
    }
    try { sessionStorage.removeItem('yf-nav-collapsed'); } catch { /* unavailable */ }
    teardownPage();
  });

  /* ---------- afterEnter: mount → reset scroll → settle → unwind liquid ---------- */
  barba.hooks.afterEnter(async (data) => {
    // data.next.namespace is the authoritative namespace of the incoming page
    // (it is populated by Barba's page fetch); the DOM may still hold the old
    // container mid-transition, so prefer it for the mount key.
    const isInitial = data?.trigger === 'barba';
    const namespace = isInitial ? currentNamespace() : (data?.next?.namespace || currentNamespace());

    try {
      if (!isInitial) removeStaleContainers();
      await mountPage(namespace);
    } catch (error) {
      console.error('[barba] enter failed:', error);
    }

    if (isInitial) return;

    try {
      // Restore scroll for history navigations only; forward clicks start at top.
      if (isHistoryTrigger(data)) {
        const local = savedScrolls.get(namespace);
        const historySaved = getSavedScroll(data);
        const saved = local !== undefined ? local.y : (historySaved ?? 0);
        resetScroll(saved);
      } else {
        resetScroll(null);
      }

      // Let newly mounted DOM, fonts, and layout paint cleanly underneath the
      // flowing molten liquid before capturing the incoming texture & unwinding.
      refreshAll();
      await waitFrames(2);

      await runReveal(getActiveMain());
    } catch (error) {
      console.error('[barba] enter failed:', error);
      resetWipe();
      unlockScroll();
      setSmoothScrollPaused(false);
    }
  });

  /* ---------- real unload ---------- */
  window.addEventListener('pagehide', () => {
    teardownPage();
    resetWipe();
  }, { once: true });

  barba.init({
    preventRunning: true,
    cacheFirstPage: false,
  });

  return barba;
}

/**
 * Returns the active Barba instance (for tests/tooling).
 * @returns {typeof barba}
 */
export function getBarba() {
  return barba;
}
