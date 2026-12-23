/**
 * Yankee Furniture — Home S2: Craft Opening & Layered Diptych
 * Asymmetric light-room introduction establishing what Yankee Furniture makes & sells.
 * Animations (ANIMATIONS.md):
 *   - Letter Spacing Animation (§4.5) on eyebrow
 *   - Line-by-Line Reveal (§4.4) on statement
 *   - Masked Text Reveal (§4.2) on body & ledger items
 *   - Clip-Path Image Reveal (§3.1) + Image Layered Reveal (§3.11) on editorial diptych
 */

import { createElement } from '@utils/dom.js';
import { roomImg } from '@components/collection-worlds/shared.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { initMagneticTargets } from '@components/shared/custom-cursor.js';
import { HOME_CRAFT_LEDGER, HOME_OPENING_MEDIA } from '@data/home-store.js';

function createLine(text) {
  return createElement('span', { class: 'yfh-line-mask' }, [
    createElement('span', { class: 'yfh-line' }, [text]),
  ]);
}

export function initCraftOpening(parent) {
  const eyebrowEl = createElement('p', { class: 'yfh-eyebrow' }, [
    '01 / The House · Owerri, Nigeria',
  ]);

  const titleEl = createElement('h2', { class: 'yfh-opening__title' }, [
    createLine('Furniture built to stay.'),
    ' ',
    createLine('Rooms shaped to live in.'),
  ]);

  const bodyEl = createElement('p', { class: 'yfh-opening__body' }, [
    'Yankee Furniture is a furniture workshop and interior studio on Egbu Road in Owerri. We build sofas, tables, lamps and room schemes for daily life, alongside original paintings from The Salon, and place them in your home.',
  ]);

  const ledgerRows = HOME_CRAFT_LEDGER.map((item) =>
    createElement('li', { class: 'yfh-ledger__item' }, [
      createElement(
        'a',
        { href: resolveRoute(item.href), class: 'yfh-ledger__link' },
        [
          createElement('span', { class: 'yfh-ledger__index' }, [item.index]),
          createElement('span', { class: 'yfh-ledger__main' }, [
            createElement('span', { class: 'yfh-ledger__title' }, [item.title]),
            createElement('span', { class: 'yfh-ledger__meta' }, [item.meta]),
          ]),
          createElement('i', { class: 'ri-arrow-right-up-line yfh-ledger__arrow', 'aria-hidden': 'true' }),
        ]
      ),
    ])
  );

  const ledgerEl = createElement('ul', { class: 'yfh-ledger', role: 'list' }, ledgerRows);

  const aboutLink = createElement(
    'a',
    {
      href: resolveRoute('/about/'),
      class: 'yfh-text-link',
      'data-cursor-magnetic': 'true',
      'data-magnetic-strength': '0.2',
    },
    [
      createElement('span', {}, ['Read the house story']),
      createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
    ]
  );

  const leftCol = createElement('div', { class: 'yfh-opening__lead' }, [eyebrowEl, titleEl]);
  const rightCol = createElement('div', { class: 'yfh-opening__aside' }, [
    bodyEl,
    ledgerEl,
    aboutLink,
  ]);

  const platePrimary = createElement('figure', { class: 'yfh-diptych__primary' }, [
    createElement('div', { class: 'yfh-diptych__frame' }, [
      roomImg(HOME_OPENING_MEDIA.primary.url, HOME_OPENING_MEDIA.primary.alt, 'yfh-diptych__img', {
        sizes: '(max-width: 767px) 100vw, 68vw',
      }),
    ]),
    createElement('p', { class: 'yfh-caption' }, [HOME_OPENING_MEDIA.primary.caption]),
  ]);

  const plateSecondary = createElement('figure', { class: 'yfh-diptych__secondary' }, [
    createElement('div', { class: 'yfh-diptych__frame' }, [
      roomImg(HOME_OPENING_MEDIA.secondary.url, HOME_OPENING_MEDIA.secondary.alt, 'yfh-diptych__img', {
        sizes: '(max-width: 767px) 84vw, 34vw',
      }),
    ]),
    createElement('p', { class: 'yfh-caption' }, [HOME_OPENING_MEDIA.secondary.caption]),
  ]);

  const diptychEl = createElement('div', { class: 'yfh-diptych' }, [
    platePrimary,
    plateSecondary,
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-room--light yfh-opening', 'aria-label': 'About Yankee Furniture' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfh-opening__grid' }, [leftCol, rightCol]),
        diptychEl,
      ]),
    ]
  );

  parent.appendChild(section);

  let cleanupMagnetic = () => {};

  withMotionGuard(
    () => {
      gsap.from([bodyEl, aboutLink, ...ledgerRows], {
        y: 14,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: section, start: 'top 92%', once: true },
      });
      gsap.from([platePrimary, plateSecondary], {
        y: 22,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: diptychEl, start: 'top 92%', once: true },
      });
      cleanupMagnetic = initMagneticTargets(section);
    },
    () => {}
  );

  return () => {
    cleanupMagnetic();
  };
}
