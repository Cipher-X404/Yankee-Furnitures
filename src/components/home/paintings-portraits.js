/**
 * Homepage — The Salon Feature Band ("Paintings & Portraits")
 * Mounted between Signature Editions and the Room Directory in src/pages/home/home.js.
 * Originals are pulled from @data/artworks.js and rendered in CSS mouldings at
 * natural aspect ratio (height:auto) — no grayscale filter, no crop, no pin trap.
 */

import { createElement } from '@utils/dom.js';
import { formatNaira } from '@utils/format.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { prefersReducedMotion } from '@utils/device.js';
import { gsap } from '@animations/gsap-config.js';
import { ARTWORKS } from '@data/artworks.js';
import {
  localImg,
  framedArt,
  routeLink,
  enquiryLink,
} from '../collection-worlds/shared.js';

export function initHomePaintings(parent) {
  const featureIds = ['portrait-regal', 'painting-terra-echoes', 'portrait-mother-child'];
  const pieces = featureIds
    .map((id) => ARTWORKS.find((a) => a.id === id))
    .filter(Boolean);
  const workList = pieces.length ? pieces : ARTWORKS.slice(0, 3);

  const section = createElement('section', {
    class: 'yhp',
    id: 'home-salon',
    'aria-label': 'The Salon — paintings and portraits by Yankee Furnitures',
  });

  const wallRow = createElement(
    'div',
    { class: 'yhp__wall' },
    workList.map((art) =>
      createElement('figure', { class: 'yhp__piece' }, [
        createElement(
          'a',
          {
            href: resolveRoute(`/collections/paintings/#${art.id}`),
            class: 'yhp__frame-link',
            'aria-label': `View ${art.title} on the Paintings & Portraits page`,
          },
          [framedArt(art)]
        ),
        createElement('p', { class: 'yhp__caption' }, [
          createElement('div', { class: 'yhp__cap-top' }, [
            createElement('span', { class: 'yhp__tag' }, [art.tagLabel]),
            createElement('span', { class: 'yhp__dims' }, [art.dimensions]),
          ]),
          createElement('p', { class: 'yhp__work-title' }, [
            createElement(
              'a',
              { href: resolveRoute(`/collections/paintings/#${art.id}`) },
              [art.title]
            ),
          ]),
          createElement('div', { class: 'yhp__cap-bottom' }, [
            createElement('span', { class: 'yhp__price' }, [
              `${art.priceNote} · ${formatNaira(art.price)}`,
            ]),
          ]),
        ]),
      ])
    )
  );

  section.appendChild(
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yhp__head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['The Salon · Paintings and portraits']),
          createElement('h2', { class: 'yhp__title' }, ['A room remembers a painting.']),
        ]),
        createElement('div', { class: 'yhp__head-side' }, [
          createElement('p', { class: 'yhp__intro' }, [
            'Our seventh collection. Original oil paintings for walls that need one true focal point — ' +
              'and portraits painted to order from your family’s photographs.',
          ]),
          routeLink('/collections/paintings/', `See all ${ARTWORKS.length} works in The Salon`, 'yw-btn yw-btn--cream'),
        ]),
      ]),
      wallRow,
      createElement('div', { class: 'yhp-commission' }, [
        createElement('div', { class: 'yhp-commission__media' }, [
          localImg(
            '/images/rooms/artist-brush.webp',
            'Close detail of oil paint being applied to canvas with a brush',
            'yhp-commission__img'
          ),
          createElement('span', { class: 'yhp-commission__badge' }, ['Studio brushwork']),
        ]),
        createElement('div', { class: 'yhp-commission__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Portrait commissions · Painted from your photos']),
          createElement('h3', { class: 'yhp-commission__title' }, ['Turn a family photograph into an oil original.']),
          createElement('p', { class: 'yhp-commission__text' }, [
            'Weddings, parents, grandparents or children — painted by hand on canvas in warm colour you choose. ' +
              'You approve a drawn sketch before oil painting begins.',
          ]),
          createElement('ul', { class: 'yhp-commission__steps' }, [
            createElement('li', {}, ['01 · Send photographs']),
            createElement('li', {}, ['02 · Approve sketch']),
            createElement('li', {}, ['03 · Framed in 6–10 weeks']),
          ]),
          createElement('div', { class: 'yhp-commission__ctas' }, [
            routeLink('/collections/paintings/#commission', 'See Portrait Commissions', 'yw-btn yw-btn--amber'),
            enquiryLink(
              { intent: 'piece', about: 'a portrait painted from our photographs', from: 'home-salon' },
              'Enquire about a portrait',
              'yw-btn yw-btn--ghost-light'
            ),
          ]),
        ]),
      ]),
    ])
  );

  parent.appendChild(section);

  if (!prefersReducedMotion()) {
    gsap.from(workList.length ? wallRow.querySelectorAll('.yhp__piece') : [], {
      y: 30,
      autoAlpha: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: section,
        start: 'top 82%',
        once: true,
      },
    });
  }

  return () => {};
}
