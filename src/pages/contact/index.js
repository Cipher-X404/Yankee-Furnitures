/**
 * Yankee Furniture — Contact page entry (13 — "The Switchboard")
 * Journey: The Threshold (dial) → The Exchange (four lines) →
 * The Console (one card, revealed in stages) → The Record Sheet (title block
 * + site plan). Four lines into the house, and a note the desk can read.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initSwitchboard } from '@components/contact/switchboard.js';
import { initConsole } from '@components/contact/console.js';
import { initRecordSheet } from '@components/contact/record-sheet.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'contact',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S0–S1 — the threshold (dial) + the exchange (four lines, live state)
      cleanups.push(initSwitchboard(mainEl));

      // S2 — the console (one card, revealed in stages)
      cleanups.push(initConsole(mainEl));

      // S3 — the record sheet (title block + site plan)
      cleanups.push(initRecordSheet(mainEl));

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
