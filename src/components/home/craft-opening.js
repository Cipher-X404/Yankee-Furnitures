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
import { unsplashSrcset } from '@utils/image.js';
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
    createLine('Rooms shaped to live in.'),
  ]);

  const bodyEl = createElement('p', { class: 'yfh-opening__body' }, [
    'Yankee Furniture is a working furniture house and interior design studio on Egbu Road. Every sofa, solid timber table, brass lamp, and room scheme is made or curated to hold up to daily life—never showroom ornaments that feel untouchable.',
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
      createElement('img', {
        src: HOME_OPENING_MEDIA.primary.url,
        srcset: unsplashSrcset(HOME_OPENING_MEDIA.primary.url),
        sizes: '(max-width: 767px) 100vw, 68vw',
        alt: HOME_OPENING_MEDIA.primary.alt,
        class: 'yfh-diptych__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]),
    createElement('figcaption', { class: 'yfh-caption' }, [HOME_OPENING_MEDIA.primary.caption]),
  ]);

  const plateSecondary = createElement('figure', { class: 'yfh-diptych__secondary' }, [
    createElement('div', { class: 'yfh-diptych__frame' }, [
      createElement('img', {
        src: HOME_OPENING_MEDIA.secondary.url,
        srcset: unsplashSrcset(HOME_OPENING_MEDIA.secondary.url),
        sizes: '(max-width: 767px) 84vw, 34vw',
        alt: HOME_OPENING_MEDIA.secondary.alt,
        class: 'yfh-diptych__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]),
    createElement('figcaption', { class: 'yfh-caption' }, [HOME_OPENING_MEDIA.secondary.caption]),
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

  withMotionGuard(() => {
    const lines = titleEl.querySelectorAll('.yfh-line');
    const primaryFrame = platePrimary.querySelector('.yfh-diptych__frame');
    const secondaryFrame = plateSecondary.querySelector('.yfh-diptych__frame');
    const primaryImg = platePrimary.querySelector('.yfh-diptych__img');
    const secondaryImg = plateSecondary.querySelector('.yfh-diptych__img');

    gsap.set(eyebrowEl, { opacity: 0, letterSpacing: '0.28em' });
    gsap.set(lines, { yPercent: 112 });
    gsap.set([bodyEl, aboutLink], { autoAlpha: 0, y: 20 });
    gsap.set(ledgerRows, { autoAlpha: 0, y: 18 });
    gsap.set([primaryFrame, secondaryFrame], { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set([primaryImg, secondaryImg], { scale: 1.08 });

    // Typography reveal (replays every time you scroll back into view)
    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          toggleActions: 'play none none reset',
        },
      })
      .to(eyebrowEl, { opacity: 1, letterSpacing: '0.16em', duration: 0.75, ease: 'power3.out' }, 0)
      .to(lines, { yPercent: 0, duration: 0.85, stagger: 0.11, ease: 'power3.out' }, 0.08)
      .to(bodyEl, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }, 0.22)
      .to(ledgerRows, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power3.out' }, 0.3)
      .to(aboutLink, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.55);

    // Image Layered Reveal (§3.11) + Clip-Path Image Reveal (§3.1) (replays on scroll)
    gsap
      .timeline({
        scrollTrigger: {
          trigger: diptychEl,
          start: 'top 90%',
          toggleActions: 'play none none reset',
        },
      })
      .to(primaryFrame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: 'power3.out' }, 0)
      .to(primaryImg, { scale: 1, duration: 1.25, ease: 'power3.out' }, 0)
      .to(secondaryFrame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power3.out' }, 0.2)
      .to(secondaryImg, { scale: 1, duration: 1.2, ease: 'power3.out' }, 0.2);

    // Subtle scrubbed layered offset as you pass the diptych
    gsap.to(plateSecondary, {
      yPercent: -10,
      ease: 'none',
      scrollTrigger: {
        trigger: diptychEl,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });

    cleanupMagnetic = initMagneticTargets(section);
  });

  return () => {
    cleanupMagnetic();
  };
}
