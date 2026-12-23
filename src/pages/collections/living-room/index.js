/**
 * Yankee Furniture — Living Room page entry (03 — "The Living Alcove")
 * Journey: Threshold → The Protagonist → The Ensemble → Comfort → Provenance →
 * Enquire → Next Room → Front Door footer. The slowest, warmest page in the house.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initProtagonist } from '@components/living-room/protagonist.js';
import { initEnsemble } from '@components/living-room/ensemble.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { mountStoryBeats } from '@components/shared/story-beats.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { mountVideoBand } from '@components/shared/video-band.js';
import { pieceById } from '@data/pieces.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-living-room',
  onInit: () => {
    const mainEl = qs('#main-content');
    const heroPiece = pieceById('owerri-sofa');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold + vignette + the protagonist (pinned zoom / strip)
      cleanups.push(initProtagonist(mainEl, heroPiece));

      // S3 — the ensemble (horizontal walk desktop, stack mobile)
      cleanups.push(initEnsemble(mainEl));

      // S3.5 — living alcove film study
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'living-room-film',
          eyebrow: 'Room Film · The Living Alcove',
          title: 'Daylight across deep seating.',
          copy: 'See the proportions, aisle widths, and quiet warmth of a tailored Yankee living room in motion.',
          src: 'https://videos.pexels.com/video-files/7578546/7578546-hd_1920_1080_30fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
          duration: '00:24',
          meta: 'Living Room · HD',
          variant: 'cinema',
          theme: 'light',
          ctaLabel: 'Browse all collections',
          ctaHref: '/collections/',
        })
      );

      // S4 — comfort as tactile rows (macro hover gesture, fine-pointer only)
      cleanups.push(
        mountEditorialRows(mainEl, {
          eyebrow: 'COMFORT · HOW IT FEELS',
          hover: 'scale',
          label: 'Comfort',
          rows: heroPiece.comfort.map((item) => ({
            label: item.label,
            title: item.line,
            copy: item.note,
            image: item.image,
            alt: item.alt,
          })),
        })
      );

      // S5 — provenance: Cut · Joined · Finished · Delivered
      cleanups.push(
        mountStoryBeats(mainEl, {
          eyebrow: 'PROVENANCE · FROM THE WORKSHOP',
          label: 'Provenance',
          beats: [
            { title: 'Cut', line: 'Velvet cut by hand in the Owerri workshop.' },
            { title: 'Joined', line: 'Frame joined, not glued — built to be repaired, not replaced.' },
            { title: 'Finished', line: 'Brass brushed, stitched, and inspected under lamplight.' },
            { title: 'Delivered', line: 'Placed in your room, and left to grow richer with the years.' },
          ],
        })
      );

      // S6 — enquire (one warm CTA)
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Bring this room home.',
          line:
            'Made to order in our Owerri workshop — ask about fabric options, lead times, ' +
            'and delivery beyond Owerri.',
          primary: {
            label: 'Start an enquiry',
            enquiry: { intent: 'piece', about: heroPiece.name, from: 'living-room' },
          },
          secondary: { label: 'Or sit in it first', href: '/gallery/showroom/' },
          label: 'Enquire',
        })
      );

      // S7 — the plan continues
      const next = COLLECTION_ROOMS.filter((r) =>
        ['dining', 'accent-chairs', 'lighting'].includes(r.slug)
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
