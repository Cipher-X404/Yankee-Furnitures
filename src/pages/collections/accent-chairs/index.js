/**
 * Yankee Furniture — Accent Chairs page entry (05 — "The Soloists")
 * Journey: Threshold + cast list → The Cast (chairs speak) → The Pairings →
 * Enquire → Next Room → Front Door footer. One chair at a time. Zero pins.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initCast } from '@components/accent-chairs/cast.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { piecesByRoom } from '@data/pieces.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { createElement } from '@utils/dom.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-accent-chairs',
  onInit: () => {
    const mainEl = qs('#main-content');
    const chairs = piecesByRoom('accent-chairs');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold + the cast
      cleanups.push(initCast(mainEl));

      // S3 — the pairings: each soloist in its natural setting
      cleanups.push(
        mountEditorialRows(mainEl, {
          eyebrow: 'THE PAIRINGS · WHERE THEY BELONG',
          hover: 'scale',
          label: 'The pairings',
          rows: chairs.map((chair) => ({
            label: `${chair.name.replace('The ', '').toUpperCase()} · ${chair.role.replace('.', '').toUpperCase()}`,
            title: chair.setting.line,
            copy: chair.role,
            image: chair.setting.image,
            alt: chair.setting.alt,
            link: createElement(
              'a',
              { href: `#soloist-${chair.id}`, class: 'yf-ensemble__link' },
              ['Back to the cast ↑']
            ),
          })),
        })
      );

      // S4 — enquire (the casting decision)
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Choose your soloist.',
          line:
            'Made to order with fabric and timber options — tell us which chair, and which corner.',
          primary: {
            label: 'Start an enquiry',
            enquiry: { intent: 'piece', about: 'Accent Chairs', from: 'accent-chairs' },
          },
          secondary: { label: 'Or meet the cast in person', href: '/gallery/showroom/' },
          label: 'Enquire',
        })
      );

      // S5 — the plan continues
      const next = COLLECTION_ROOMS.filter((r) =>
        ['living-room', 'dining', 'lighting'].includes(r.slug)
      ).map((r) => ({ index: r.index, name: r.name, href: r.url }));
      cleanups.push(mountNextRooms(mainEl, next));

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
