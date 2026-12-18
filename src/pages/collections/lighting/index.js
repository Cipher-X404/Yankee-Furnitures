/**
 * Yankee Furniture — Lighting page entry (06 — "The Light Rooms")
 * Journey: Threshold (the lamp is lit) → The Dark Room (ignition wall) →
 * The Dimmer (scroll = light switch) → The Fixtures → Provenance → Enquire →
 * Next Room → Front Door footer. Everything emerges from darkness.
 */

import { initPage } from '@scripts/main.js';
import { createScopedAnimation, refreshScrollTriggers } from '@animations/animation-utils.js';
import { initSmoothScroll } from '@animations/scroll-animations.js';
import { revealFromThreshold, bindThresholdLinks } from '@animations/threshold-transition.js';
import { initDarkRoom } from '@components/lighting/dark-room.js';
import { initDimmer } from '@components/lighting/dimmer.js';
import { destroyLampReveal } from '@components/lighting/lamp.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { mountStoryBeats } from '@components/shared/story-beats.js';
import { mountEnquireBand } from '@components/shared/enquire-band.js';
import { mountNextRooms } from '@components/shared/next-room.js';
import { piecesByRoom } from '@data/pieces.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { qs } from '@utils/dom.js';

initPage({
  pageId: 'collections-lighting',
  onInit: () => {
    const mainEl = qs('#main-content');
    const fixtures = piecesByRoom('lighting');
    const cleanups = [];

    const pageContext = createScopedAnimation(mainEl, () => {
      // S1–S2 — threshold + the dark room (ignition wall)
      cleanups.push(initDarkRoom(mainEl));

      // S3 — the dimmer (one room, three lights)
      cleanups.push(initDimmer(mainEl));

      // S4 — the fixtures, specs as glow (rows emerge from darkness)
      cleanups.push(
        mountEditorialRows(mainEl, {
          eyebrow: 'THE FIXTURES · THE RANGE',
          hover: 'glow',
          reveal: 'emerge',
          label: 'The fixtures',
          rows: fixtures.slice(0, 4).map((fixture) => ({
            label: `THE ${fixture.type.toUpperCase()}`,
            title: fixture.name,
            meta: fixture.kelvin,
            copy: fixture.story,
            image: fixture.image,
            alt: fixture.imageAlt,
          })),
        })
      );

      // S5 — provenance: blown · turned · wired · lit
      cleanups.push(
        mountStoryBeats(mainEl, {
          eyebrow: 'PROVENANCE · LIGHT IS MADE BY HAND',
          label: 'Provenance',
          beats: [
            { title: 'Blown', line: 'Glass blown by hand — no two orbs identical.' },
            { title: 'Turned', line: 'Brass turned and brushed until it glows without light.' },
            { title: 'Wired', line: 'Wired safe, dimmable, built for decades of evenings.' },
            {
              title: 'Lit',
              line: 'Switched on in the workshop before it ships. It has already been someone’s evening.',
            },
          ],
        })
      );

      // S6 — enquire (the lights come on)
      cleanups.push(
        mountEnquireBand(mainEl, {
          title: 'Light your rooms.',
          line:
            'Made to order, dimmer-compatible, delivered across Owerri and beyond — ask about ' +
            'an electrician referral.',
          primary: {
            label: 'Start an enquiry',
            enquiry: { intent: 'piece', about: 'Lighting', from: 'lighting' },
          },
          secondary: { label: 'Or see them glow in person', href: '/gallery/showroom/' },
          label: 'Enquire',
        })
      );

      // S7 — the plan continues
      const next = COLLECTION_ROOMS.filter((r) =>
        ['decor', 'living-room', 'dining'].includes(r.slug)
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
      destroyLampReveal();
    };
  },
});
