/**
 * Yankee Furniture — Shared Page Layout Orchestrator
 *
 * Persistent chrome (fullscreen navigation, shared footer) is mounted once per
 * session and lives in <body>, outside the Barba container, so it survives
 * navigation untouched. Page-shell concerns (body dataset, lang, aria-current)
 * are applied per navigation.
 */

import { initFullscreenNavigation } from '@components/navigation/fullscreen-navigation.js';
import { initFooter } from '@components/layout/footer.js';
import { getPageMetadata } from '@components/navigation/navigation-data.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { normalizeRoutePath } from '@utils/path-resolver.js';

let chromeMounted = false;
let chromePageId = null;

/**
 * Applies the page shell (document metadata + body dataset + aria-current)
 * for the incoming page. Cheap, idempotent, and safe on every navigation.
 * @param {{ pageId?: string }} [options={}]
 * @returns {object} the page metadata
 */
export function applyPageShell({ pageId } = {}) {
  const pageMeta = getPageMetadata(pageId);

  if (document.documentElement) {
    document.documentElement.lang = SITE_CONFIG.lang;
  }

  if (document.body && pageMeta?.id) {
    document.body.dataset.page = pageMeta.id;
    document.body.dataset.group = pageMeta.groupId;
    document.body.dataset.pageId = pageId || pageMeta.id;
  }

  syncAriaCurrent(pageMeta);

  return pageMeta;
}

/** Marks the active nav link via aria-current so the new page's top bar stays truthful. */
function syncAriaCurrent(pageMeta) {
  if (!pageMeta?.url || !document.body) return;
  const target = normalizeRoutePath(pageMeta.url);
  document.body.querySelectorAll('nav a, .yf-nav-overlay a').forEach((link) => {
    const href = normalizeRoutePath(link.getAttribute('href') || '');
    if (href && href === target) {
      link.setAttribute('aria-current', 'page');
    } else if (link.hasAttribute('aria-current')) {
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Mounts persistent chrome once per browser session. The initial page's nav is
 * allowed to start open — on home/gallery it stays collapsed instead.
 * @param {{ pageId?: string }} [options={}]
 */
export function initGlobalChrome({ pageId } = {}) {
  if (chromeMounted) return;
  chromeMounted = true;
  chromePageId = pageId || null;

  const pageMeta = getPageMetadata(pageId);
  initFullscreenNavigation({
    startOpen: pageMeta?.id !== 'home' && pageMeta?.id !== 'gallery',
  });
  initFooter();
}

/**
 * Convenience wrapper for tools that want chrome + shell in one call.
 * @param {{ pageId?: string }} [options={}]
 */
export function initPageLayout(options = {}) {
  initGlobalChrome(options);
  return applyPageShell(options);
}
