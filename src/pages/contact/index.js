/**
 * Yankee Furniture — Contact page entry (13 — "The House Book")
 * Journey: The Threshold (direct lines + live desk) → The Book (reason index
 * + ruled entry page) → The Week & Sightline (desk ledger + site plan) →
 * After You Sign → Walk In. Scroll choreography is the site-wide Measured
 * Reveal, mounted by the page initializer.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initHouseBook } from '@components/contact/house-book.js';
import { getActiveMain } from '@utils/dom.js';

export function mount() {
  initPage({
    pageId: 'contact',
    onInit: () => {
      const mainEl = getActiveMain();
      const cleanups = [];

      const pageContext = createScopedAnimation(mainEl, () => {
        cleanups.push(initHouseBook(mainEl));
      });

      refreshScrollTriggers();

      return () => {
        cleanups.forEach((fn) => fn());
        pageContext.revert();
      };
    },
  });
}
