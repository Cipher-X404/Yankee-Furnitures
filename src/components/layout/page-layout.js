/**
 * Yankee Furniture — Shared Page Layout Orchestrator
 * Currently mounts ONLY the fullscreen navigation overlay and collapsed slim top bar.
 */

import { initFullscreenNavigation } from '@components/navigation/fullscreen-navigation.js';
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
    startOpen: pageMeta?.id !== 'home',
  });

  return pageMeta;
}
