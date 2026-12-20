/**
 * Yankee Furniture — Page Initializer
 * Provides a uniform initialization lifecycle across all 15 MPA entry points.
 */

import { initGlobalRuntime, cleanupGlobalRuntime } from './global.js';
import { initPageLayout } from '@components/layout/page-layout.js';
import { destroyFullscreenNavigation } from '@components/navigation/fullscreen-navigation.js';

/**
 * Initializes a website page after DOM readiness.
 * @param {{ pageId: string, onInit?: (context: { pageMeta: any }) => (() => void) | void }} config
 */
export function initPage(config) {
  const start = () => {
    initGlobalRuntime({ pageId: config.pageId });
    const pageMeta = initPageLayout({ pageId: config.pageId });

    let pageCleanup = null;
    if (typeof config.onInit === 'function') {
      pageCleanup = config.onInit({ pageMeta }) || null;
    }

    window.addEventListener(
      'pagehide',
      () => {
        if (typeof pageCleanup === 'function') {
          pageCleanup();
        }
        destroyFullscreenNavigation();
        cleanupGlobalRuntime();
      },
      { once: true }
    );
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
}
