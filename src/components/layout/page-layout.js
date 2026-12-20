/**
 * Yankee Furniture — Shared Page Layout Orchestrator
 * Currently mounts ONLY the fullscreen navigation overlay and collapsed slim top bar.
 */

import { initFullscreenNavigation } from '@components/navigation/fullscreen-navigation.js';
import { initFooter } from '@components/layout/footer.js';
import { getPageMetadata } from '@components/navigation/navigation-data.js';
import { SITE_CONFIG } from '@data/site-config.js';

/**
 * Initializes navigation shell and document metadata conventions.
 * @param {{ pageId?: string }} [options={}]
 */
export function initPageLayout(options = {}) {
  const pageMeta = getPageMetadata(options.pageId);

  if (document.documentElement) {
    document.documentElement.lang = SITE_CONFIG.lang;
  }

  if (document.body && pageMeta?.id) {
    document.body.dataset.page = pageMeta.id;
    document.body.dataset.group = pageMeta.groupId;
  }

  initFullscreenNavigation({
    startOpen: pageMeta?.id !== 'home' && pageMeta?.id !== 'gallery',
  });

  // The Front Door — shared footer on all pages (01-home-index.md S6)
  initFooter();

  return pageMeta;
}
