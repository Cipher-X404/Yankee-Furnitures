/**
 * Yankee Furniture — Interior Design page entry (08 — "The Invitation")
 * Journey: Threshold (the drawing begins) → The Process (five sheets) →
 * The Annotations (living callouts) → The Proof → The Conversation →
 * Enquire → Next Room → Front Door footer. The PLACE pillar's home.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initProcess } from '@components/interior-design/process.js';
import { initAnnotations } from '@components/interior-design/annotations.js';
import { initProof } from '@components/interior-design/proof.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { mountVideoBand } from '@components/shared/video-band.js';
import { GALLERY_ROUTES } from '@data/rooms.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-interior-design',
  onInit: () => {
    const mainEl = qs('#main-content');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold (plan watermark) + the five drawing sheets
      cleanups.push(initProcess(mainEl));

      // S3 — the annotations (the signature: drawings on photographs)
      cleanups.push(initAnnotations(mainEl));

      // S3.5 — room-flow video study
      cleanups.push(
        mountVideoBand(mainEl, {
          id: 'interior-design-film',
          eyebrow: 'Commission Film · Whole Rooms',
          title: 'From floor plan to lived-in calm.',
          copy: 'How sightlines, bespoke upholstery, and warm illumination come together when one studio draws the entire home.',
          src: 'https://videos.pexels.com/video-files/7578550/7578550-hd_1920_1080_30fps.mp4',
          poster:
            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80',
          duration: '00:18',
          meta: 'Full-Service Commission · HD',
          variant: 'split',
          theme: 'light',
          reverse: true,
          ctaLabel: 'See completed homes',
          ctaHref: '/gallery/completed-projects/',
        })
      );

      // S4–S5 — proof excerpts + the conversation
      cleanups.push(initProof(mainEl));

      // S6 — enquire (begin the drawing)
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Begin the drawing.',
          line:
            'A conversation, a visit, a proposal — yours to keep either way. Whole rooms ' +
            'from first sketch to last lamp.',
          primary: {
            label: 'Start the conversation',
            enquiry: { intent: 'room', from: 'interior-design' },
          },
          secondary: {
            label: 'Or walk through finished rooms first',
            href: '/gallery/completed-projects/',
          },
          label: 'Enquire',
        })
      );

      // S7 — the plan continues
      cleanups.push(
        mountNextRooms(mainEl, [
          { index: '07', name: 'Completed Projects', href: GALLERY_ROUTES[1].url },
          { index: '03', name: 'About', href: '/about/' },
          { index: '04', name: 'Gallery', href: GALLERY_ROUTES[0].url },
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
