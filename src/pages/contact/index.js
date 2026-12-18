/**
 * Yankee Furniture — Contact page entry (13 — "The Front Desk")
 * Journey: Threshold + stamp → The Note Card (ruled form, flip-to-RECEIVED) →
 * The Details → The Map Plate → Front Door footer. The front door of the house.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initNoteCard } from '@components/contact/note-card.js';
import { initDetails } from '@components/contact/details.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'contact',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold (stamp) + the note card
      cleanups.push(initNoteCard(mainEl));

      // S3–S4 — the details + the map plate
      cleanups.push(initDetails(mainEl));

      cleanups.push(bindThresholdLinks(mainEl));
    });

    refreshScrollTriggers();
    initSmoothScroll({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    revealFromThreshold();

    return () => {
      cleanups.forEach((fn) => fn());
      pageContext.revert();
    };
  },
});
