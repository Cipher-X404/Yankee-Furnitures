/**
 * Yankee Furniture — collections-accent-chairs entry
 * Rebuilt collection world. Uses shared global runtime from @scripts/main.js
 * (GSAP, smooth scroll, preloader, slim top bar + front door footer).
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initChairsWorld } from '@components/collection-worlds/chairs-world.js';
import { getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
  pageId: 'collections-accent-chairs',
  onInit: () => {
    const mainEl = getActiveMain();
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      cleanups.push(initChairsWorld(mainEl));
    });

    refreshScrollTriggers();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
}

