/**
 * Yankee Furniture — Gallery page entry (10 — "The Contact Sheet")
 * Journey: Threshold → The Sheet (frames expose) → By Room (filter-lighting) →
 * Visit/Enquire → Front Door footer. Dense but calm — only light moves.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { initContactSheet } from '@components/gallery/contact-sheet.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { createElement, qs } from '@utils/dom.js';

initPage({
  pageId: 'gallery',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1 — threshold + sheet edge peeking in
      const edge = createElement('div', { class: 'yf-cabinet__edge', 'aria-hidden': 'true' });
      mountThreshold(mainEl, {
        eyebrow: '05 · GALLERY · THE CONTACT SHEET',
        headline: 'Every frame is a room.',
        body:
          'A contact sheet of the house — pieces, rooms, and the light between them. ' +
          'Look closely; the frames develop.',
        extra: edge,
        label: 'The Contact Sheet',
      });

      // S2/S3 — the sheet + filters + print view
      cleanups.push(initContactSheet(mainEl));

      // S4 — the sheet ends in action
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'See them in the light.',
          line:
            'The archive is bigger than the sheet. Visit the showroom to see the pieces at ' +
            'full brightness — or ask about a frame.',
          primary: { label: 'Visit the showroom', href: '/gallery/showroom/' },
          secondary: {
            label: 'Or enquire about a frame',
            href: '/contact/?intent=piece&from=gallery',
          },
          label: 'Visit',
        })
      );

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
