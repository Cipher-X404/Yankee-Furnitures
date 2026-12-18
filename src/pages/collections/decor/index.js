/**
 * Yankee Furniture — Decor page entry (07 — "The Vignette Shelf")
 * Journey: Threshold → The Cabinet (Wunderkammer niches) → The Vignettes
 * (shop-the-look hand-off) → Enquire → Next Room → Front Door footer.
 * Precious and close: the camera is at its nearest on this page.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initCabinet } from '@components/decor/cabinet.js';
import { initVignettes } from '@components/decor/vignettes.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { COLLECTION_ROOMS, GALLERY_ROUTES } from '@data/rooms.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-decor',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold + the cabinet
      cleanups.push(initCabinet(mainEl));

      // S3 — the vignettes (hotspot hand-off to the room pages)
      cleanups.push(initVignettes(mainEl));

      // S4 — enquire
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Finish the room.',
          line:
            'Small pieces ship fast — combine them with a room order, or ask us to style a ' +
            'whole corner for you.',
          primary: {
            label: 'Start an enquiry',
            enquiry: { intent: 'piece', about: 'Decor', from: 'decor' },
          },
          secondary: { label: 'Or hold them in your hands', href: '/gallery/showroom/' },
          label: 'Enquire',
        })
      );

      // S5 — the plan continues
      const lighting = COLLECTION_ROOMS.find((r) => r.slug === 'lighting');
      const interior = COLLECTION_ROOMS.find((r) => r.slug === 'interior-design');
      const gallery = GALLERY_ROUTES[0];
      cleanups.push(
        mountNextRooms(mainEl, [
          { index: lighting.index, name: lighting.name, href: lighting.url },
          { index: interior.index, name: interior.name, href: interior.url },
          { index: '04', name: 'Gallery', href: gallery.url },
        ])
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
