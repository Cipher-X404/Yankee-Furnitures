/**
 * Yankee Furniture — Collections Hub entry (/collections/)
 * Clean rebuild: Hero directory of 7 offerings → Salon Spotlight →
 * Material-filtered 6 room worlds + Interior Design studio-service band → Front Door.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initCollectionsHub } from '@components/collections/hub.js';
import { getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'collections',
  onInit: () => {
    const mainEl = getActiveMain();
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(initCollectionsHub(mainEl));
    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

