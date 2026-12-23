/**
 * Yankee Furniture — Central Navigation Manager (Barba.js)
 *
 * Barba is the single navigation authority for the MPA. It owns:
 *   - the signature seven-panel wipe (cover → content swap → reveal)
 *   - the mount/cleanup of page-specific content, exactly once per page
 *   - scroll reset on forward navigation, scroll restoration on browser back
 *   - Lenis pause/resume and ScrollTrigger refresh on every navigation
 *
 * Global services (nav, footer, cursor, wishlist counter, preloader) persist
 * across navigations — they live in <body>, outside the Barba container.
 *
 * Lifecycle (per navigation, except the initial load):
 *   beforeLeave  → tear down outgoing page, lock scroll, play cover
 *   afterLeave   → history snapshot (handled by Barba)
 *   afterEnter   → mount the incoming page, restore/reset scroll, play the
 *                  reveal + entrance, unlock scroll, refresh ScrollTrigger
 *
 * The initial load has no wipe (there is no prior page to cover); the first
 * mount happens via the once-phase of afterEnter, which fires with
 * trigger === 'barba'.
 */

import barba from '@barba/core';

import { initGlobalRuntime } from '@scripts/global.js';
import { teardownPage } from '@scripts/page-initializer.js';
import { initGlobalChrome } from '@components/layout/page-layout.js';
import { closeFullscreenNavigation } from '@components/navigation/fullscreen-navigation.js';
import { getPageLoader, DEFAULT_PAGE_NAMESPACE } from '@scripts/pages-registry.js';
import { refreshScrollTriggers } from './animation-utils.js';
import { setSmoothScrollPaused, getLenis } from './scroll-animations.js';
import { lockScroll, unlockScroll, getActiveMain } from '@utils/dom.js';
import {
  playCover,
  playRevealAndEntrance,
  resetWipe,
  shouldSkipTransition,
} from './transitions.js';

let barbaInitialized = false;

/** Map<namespace, { x: number, y: number }> — outgoing page scroll positions. */
const savedScrolls = new Map();

function currentNamespace() {
  const container = document.querySelector('[data-barba="container"]');
  return container?.getAttribute('data-barba-namespace') || DEFAULT_PAGE_NAMESPACE;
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
  const keep = containers[containers.length - 1];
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

/**
 * Distinguishes browser-history restores from click navigations.
 * Only back/forward/popstate restore the recorded scroll position.
 */
function getSavedScroll(data) {
  if (!data) return null;
  const trigger = data.trigger;
  const isHistory = typeof trigger === 'string' && ['back', 'forward', 'popstate'].includes(trigger);
  if (!isHistory) return null;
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
    // Lenis stores its own scroll state — keep it honest.
    lenis.scrollTo(top, { immediate: true, duration: 0 });
  }
}

function refreshAll() {
  try {
    refreshScrollTriggers();
  } catch {
    /* best effort */
  }
}

async function runCover() {
  lockScroll();
  setSmoothScrollPaused(true);
  try {
    resetWipe();
    await playCover();
  } catch (error) {
    console.error('[barba] cover failed:', error);
    resetWipe();
    unlockScroll();
    setSmoothScrollPaused(false);
  }
}

async function runReveal(scope) {
  if (shouldSkipTransition() || !scope) {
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
 * Barba owns the container swap; the once-phase of the first load fires
 * afterEnter itself, so the initial mount lives there (see below).
 *
 * Creates (and inits) the Barba instance. Idempotent.
 * @returns {typeof barba}
 */
export function initBarba() {
  if (barbaInitialized) return barba;
  barbaInitialized = true;

  const pageId = currentNamespace();

  initGlobalRuntime({ pageId });
  initGlobalChrome({ pageId });

  /* ---------- beforeLeave: kill page, lock, cover ---------- */
  barba.hooks.beforeLeave(async () => {
    // Record where the visitor left THIS page — browser back/forward must
    // restore that position, not the position the page was first mounted at.
    try {
      savedScrolls.set(currentNamespace(), { x: window.scrollX, y: window.scrollY });
    } catch {
      /* best effort */
    }

    // A history navigation (back/forward) never touches the menu, so collapse
    // an open overlay here — otherwise the new page mounts under a menu that
    // is still open. The menu-link path already collapses via its own handler.
    if (document.body?.dataset?.navState === 'open') closeFullscreenNavigation();
    try { sessionStorage.removeItem('yf-nav-collapsed'); } catch { /* unavailable */ }
    teardownPage();
    await runCover();
  });

  /* ---------- afterEnter: mount + restore scroll + reveal ---------- */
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
      // Scroll restore applies to history navigation only (back / forward /
      // popstate). Forward clicks always start at the top of the new page.
      const trigger = data?.trigger;
      const isHistory = typeof trigger === 'string' && ['back', 'forward', 'popstate'].includes(trigger);
      if (isHistory) {
        const local = savedScrolls.get(namespace);
        const historySaved = getSavedScroll(data);
        const saved = local !== undefined ? local.y : (historySaved ?? 0);
        resetScroll(saved);
      } else {
        resetScroll(null);
      }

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

  /* ---------- same-URL anchors ---------- */
  // Barba never intercepts a link whose target is the current page — such a
  // click falls through to the browser's default, which is a full page load
  // (fresh mount, nav overlay re-opening, styles flashing). Keep the visitor
  // on the current page instead. Registered in the capture phase so Barba's
  // document-level click handler never sees these clicks.
  document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('a[href^="/"]');
    if (!link || link.hasAttribute('data-barba-prevent')) return;
    if (event.defaultPrevented) return;

    let target;
    try {
      target = new URL(link.getAttribute('href'), window.location.href);
    } catch {
      return;
    }
    if (target.origin !== window.location.origin) return;
    if (target.pathname !== window.location.pathname) return;

    event.preventDefault();
    event.stopPropagation();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, duration: 0 });
  }, true);

  return barba;
}

/**
 * Returns the active Barba instance (for tests/tooling).
 * @returns {typeof barba}
 */
export function getBarba() {
  return barba;
}
