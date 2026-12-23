/**
 * Yankee Furniture — Dining page entry (04 — "The Gathering Table")
 * Journey: Threshold → The Table (extends as you scroll) → The Settings →
 * Courses → Provenance → Enquire → Next Room → Front Door footer.
 * Processional pacing: each beat completes before the next begins.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initDiningTable } from '@components/dining/table.js';
import { initSettings } from '@components/dining/settings.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { mountStoryBeats } from '@components/shared/story-beats.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { mountVideoBand } from '@components/shared/video-band.js';
import { pieceById } from '@data/pieces.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-dining',
  onInit: () => {
    const mainEl = qs('#main-content');
    const heroPiece = pieceById('gathering-table');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold + the extending table
      cleanups.push(initDiningTable(mainEl, heroPiece));

      // S3 — three complete settings
      cleanups.push(initSettings(mainEl));

      // S3.5 — dining room walkthrough film
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'dining-film',
          eyebrow: 'Room Film · The Gathering Table',
          title: 'Walk the length of the room.',
          copy: 'Solid oak grain, generous chair clearances, and low pendant illumination staged for unhurried dinners.',
          src: 'https://videos.pexels.com/video-files/5744424/5744424-hd_1920_1080_30fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1600&q=80',
          duration: '00:18',
          meta: 'Dining · HD',
          variant: 'split',
          theme: 'dark',
          ctaLabel: 'Browse all collections',
          ctaHref: '/collections/',
        })
      );

      // S4 — courses served as courses (hover warms the image)
      cleanups.push(
        mountEditorialRows(mainEl, {
          eyebrow: 'COURSES · THE FACTS, SERVED SLOWLY',
          hover: 'glow',
          label: 'Courses',
          rows: heroPiece.courses.map((course) => ({
            label: course.label,
            title: course.line,
            copy: course.note,
            image: course.image,
            alt: course.alt,
          })),
        })
      );

      // S5 — provenance: forest to table
      cleanups.push(
        mountStoryBeats(mainEl, {
          eyebrow: 'PROVENANCE · FROM FOREST TO TABLE',
          label: 'Provenance',
          beats: [
            { title: 'Chosen', line: 'Timber selected board by board in the workshop.' },
            { title: 'Joined', line: 'Mortise and tenon — no screws where hands can reach.' },
            { title: 'Oiled', line: 'Finished with oil, not lacquer. It will age, not peel.' },
            { title: 'Gathered', line: 'Placed, levelled, and left for the first meal.' },
          ],
        })
      );

      // S6 — enquire
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Set your table.',
          line:
            'Made to order in solid oak — ask about extension options, chair upholstery, ' +
            'and lead times.',
          primary: {
            label: 'Start an enquiry',
            enquiry: { intent: 'piece', about: heroPiece.name, from: 'dining' },
          },
          secondary: { label: 'Or gather in it first', href: '/gallery/showroom/' },
          label: 'Enquire',
        })
      );

      // S7 — the plan continues
      const next = COLLECTION_ROOMS.filter((r) =>
        ['living-room', 'accent-chairs', 'lighting'].includes(r.slug)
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
