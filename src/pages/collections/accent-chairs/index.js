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
import { mountVideoBand } from '@components/shared/video-band.js';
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

      // S2.5 — accent chair silhouette film study
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'accent-chairs-film',
          eyebrow: 'Silhouette Film · The Soloists',
          title: 'One seat, shaped for side light.',
          copy: 'Every curve and armrest pitch filmed in quiet daylight so you can study proportion from across the room.',
          src: 'https://videos.pexels.com/video-files/3769951/3769951-hd_1920_1080_25fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=1400&q=80',
          duration: '00:12',
          meta: 'Accent Chairs · HD',
          variant: 'split',
          theme: 'light',
          reverse: true,
          ctaLabel: 'Explore the showroom',
          ctaHref: '/gallery/showroom/',
        })
      );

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
