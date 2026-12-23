/**
 * Yankee Furniture — Completed Projects S4: Horizontal Process Filmstrip
 * GSAP ScrollTrigger pinned horizontal track on desktop (ease: "none"),
 * falling back to native horizontal swipe on narrow viewports / reduced motion.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { COMMISSION_STEPS } from '@data/projects.js';
import { gsap } from '@animations/gsap-config.js';

const STEP_MEDIA = [
  {
    src: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
    alt: 'Client living space sunlight study before design begins',
    duration: 'Week 01',
  },
  {
    src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
    alt: 'Spatial proportion and lighting elevation planning',
    duration: 'Weeks 02—03',
  },
  {
    src: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
    alt: 'Solid oak joinery and upholstery fabrication in the Owerri workshop',
    duration: 'Weeks 04—09',
  },
  {
    src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
    alt: 'Completed evening installation and final lighting tuning',
    duration: 'Weeks 10—11',
  },
];

/**
 * Mounts Section 4 (Horizontal Process Filmstrip).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountProcessReel(parent) {
  const frames = COMMISSION_STEPS.map((step, idx) => {
    const media = STEP_MEDIA[idx] || STEP_MEDIA[0];
    return createElement('article', { class: 'yfr-strip__card' }, [
      createElement('div', { class: 'yfr-strip__media' }, [
        createElement('img', {
          src: media.src,
          srcset: unsplashSrcset(media.src),
          sizes: '(max-width: 767px) 84vw, 38vw',
          alt: media.alt,
          class: 'yfr-strip__img',
          loading: 'lazy',
          decoding: 'async',
        }),
        createElement('span', { class: 'yfr-strip__badge' }, [media.duration]),
      ]),
      createElement('div', { class: 'yfr-strip__body' }, [
        createElement('div', { class: 'yfr-strip__top' }, [
          createElement('span', { class: 'yfr-strip__num' }, [step.index]),
          createElement('h3', { class: 'yfr-strip__label' }, [step.label]),
        ]),
        createElement('p', { class: 'yfr-strip__copy' }, [step.copy]),
      ]),
    ]);
  });

  const trackEl = createElement('div', { class: 'yfr-strip__track' }, frames);
  const viewportEl = createElement('div', { class: 'yfr-strip__viewport' }, [trackEl]);

  const progressFill = createElement('span', { class: 'yfr-strip__progress-fill' });

  const section = createElement(
    'section',
    {
      class: 'yfr-strip',
      'aria-label': 'Four moves from empty room to finished residence',
    },
    [
      createElement('div', { class: 'container-shell yfr-strip__head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yfr-kicker' }, ['How A Residency Is Built']),
          createElement('h2', { class: 'yfr-heading' }, ['Four moves. Zero guesswork.']),
        ]),
        createElement('div', { class: 'yfr-strip__progress', 'aria-hidden': 'true' }, [
          progressFill,
        ]),
      ]),
      viewportEl,
    ]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  mm.add(
    {
      isDesktop: '(min-width: 1024px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      if (!isDesktop || reduceMotion) return;

      const getDistance = () => Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth + 48);

      gsap.to(trackEl, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(600, getDistance() * 1.15)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressFill.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          },
        },
      });
    }
  );

  return () => mm.revert();
}
