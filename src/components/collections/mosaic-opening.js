/**
 * Yankee Furniture — Collections S1: The Mosaic Opening
 * Follows the mosaic opening composition: two opposing architectural plates
 * continuing a diagonal contour across the headline break, a quick room jump
 * menu in the quiet corner, and immediate plain-language orientation.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { gsap } from '@animations/gsap-config.js';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

const PRIMARY_WORK = {
  image:
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85',
  alt: 'The Living Alcove featuring a low-profile velvet sofa and brushed brass details in warm light',
  label: 'The Living Alcove · Owerri Showroom',
  href: '/collections/living-room/',
};

const SECONDARY_WORK = {
  image:
    'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1600&q=85',
  alt: 'The Gathering Table in solid oiled oak arranged for family dining',
  label: 'The Gathering Table · Solid Oiled Oak',
  href: '/collections/dining/',
};

/**
 * Mounts Section 1 (Mosaic Opening) and wires entrance + parallax GSAP motion.
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountMosaicOpening(parent) {
  const cleanups = [];

  const menuLinks = COLLECTION_ROOMS.map((room) =>
    createElement(
      'a',
      {
        href: resolveRoute(room.url),
        class: 'yfc-mosaic__menu-link',
        'data-threshold-link': 'true',
      },
      [room.name]
    )
  );

  const menuNav = createElement(
    'nav',
    { class: 'yfc-mosaic__menu', 'aria-label': 'Rooms in the collection' },
    [
      createElement('span', { class: 'yfc-mosaic__menu-label' }, ['Six rooms in Owerri']),
      createElement('div', { class: 'yfc-mosaic__menu-links' }, menuLinks),
    ]
  );

  const workImg = createElement('img', {
    src: PRIMARY_WORK.image,
    srcset: unsplashSrcset(PRIMARY_WORK.image),
    sizes: '(max-width: 767px) 86vw, 64vw',
    alt: PRIMARY_WORK.alt,
    class: 'yfc-mosaic__img',
    loading: 'eager',
    decoding: 'async',
  });

  const workBox = createElement(
    'a',
    {
      href: resolveRoute(PRIMARY_WORK.href),
      class: 'yfc-mosaic__work',
      'data-threshold-link': 'true',
      'data-cursor-text': 'VIEW',
      'aria-label': `${PRIMARY_WORK.label} — enter Living Room`,
    },
    [
      workImg,
      createElement('span', { class: 'yfc-mosaic__plate-caption' }, [PRIMARY_WORK.label]),
    ]
  );

  const titleEl = createElement('h1', { class: 'yfc-mosaic__title' }, [
    'Six rooms. One house.',
  ]);

  const browseBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfc-btn yfc-btn--primary',
      'data-scroll-target': '#catalog',
    },
    ['Browse 26 pieces']
  );

  const planBtn = createElement(
    'button',
    {
      type: 'button',
      class: 'yfc-btn yfc-btn--ghost',
      'data-scroll-target': '#floor-plan',
    },
    ['Walk the floor plan']
  );

  const contextBox = createElement('div', { class: 'yfc-mosaic__context' }, [
    createElement('p', { class: 'yfc-mosaic__lead' }, [
      'Every Yankee piece is built in Owerri for a specific room. Enter by atmosphere, compare editions by material, or commission the whole house.',
    ]),
    createElement('div', { class: 'yfc-mosaic__actions' }, [browseBtn, planBtn]),
  ]);

  const otherImg = createElement('img', {
    src: SECONDARY_WORK.image,
    srcset: unsplashSrcset(SECONDARY_WORK.image),
    sizes: '(max-width: 767px) 80vw, 58vw',
    alt: SECONDARY_WORK.alt,
    class: 'yfc-mosaic__img',
    loading: 'eager',
    decoding: 'async',
  });

  const otherBox = createElement(
    'a',
    {
      href: resolveRoute(SECONDARY_WORK.href),
      class: 'yfc-mosaic__other',
      'data-threshold-link': 'true',
      'data-cursor-text': 'VIEW',
      'aria-label': `${SECONDARY_WORK.label} — enter Dining`,
    },
    [
      otherImg,
      createElement('span', { class: 'yfc-mosaic__plate-caption' }, [SECONDARY_WORK.label]),
    ]
  );

  const section = createElement(
    'section',
    { class: 'yfc-mosaic', 'aria-label': 'Collections overview' },
    [workBox, menuNav, titleEl, contextBox, otherBox]
  );

  parent.appendChild(section);

  const bindJump = (btn) =>
    on(btn, 'click', () => {
      const target = btn.getAttribute('data-scroll-target');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!target) return;
      if (reduced) {
        document.querySelector(target)?.scrollIntoView();
        return;
      }
      gsap.to(window, {
        duration: 1.05,
        ease: 'power3.inOut',
        scrollTo: { y: target, offsetY: 72 },
      });
    });

  cleanups.push(bindJump(browseBtn), bindJump(planBtn));

  const mm = gsap.matchMedia();
  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      const wordEls = splitWordsToMasks(titleEl);

      if (reduceMotion) {
        gsap.set([workBox, otherBox, contextBox, menuNav], { clearProps: 'all' });
        gsap.set(wordEls, { yPercent: 0 });
        return;
      }

      gsap.set(wordEls, { yPercent: 112 });
      gsap.set(workBox, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(otherBox, { clipPath: 'inset(100% 0 0 0)' });
      gsap.set([contextBox, menuNav], { autoAlpha: 0, y: 18 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(workBox, { clipPath: 'inset(0 0 0% 0)', duration: 1.05 }, 0.08)
        .to(otherBox, { clipPath: 'inset(0% 0 0 0)', duration: 1.05 }, 0.18)
        .to(wordEls, { yPercent: 0, duration: 0.95, stagger: 0.08 }, 0.24)
        .to([menuNav, contextBox], { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.08 }, 0.42);

      if (isDesktop) {
        gsap.to(workImg, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
        gsap.to(otherImg, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    }
  );

  cleanups.push(() => mm.revert());
  return () => cleanups.forEach((fn) => fn());
}
