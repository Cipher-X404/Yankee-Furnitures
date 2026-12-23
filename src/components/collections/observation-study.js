/**
 * Yankee Furniture — Collections S2: Observation Study
 * Brings one construction detail to reading size on warm gallery paper (#f7f3ee),
 * letting visitors inspect seat depth, joinery, and brass hardware directly on the sofa.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { OBSERVATION_STUDIES } from '@data/collections-catalog.js';
import { gsap } from '@animations/gsap-config.js';

const STUDY_IMAGE =
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1800&q=85';

/**
 * Mounts Section 2 (Observation Study).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountObservationStudy(parent) {
  const cleanups = [];
  let activeIdx = 0;

  const imgEl = createElement('img', {
    src: STUDY_IMAGE,
    srcset: unsplashSrcset(STUDY_IMAGE),
    sizes: '(max-width: 767px) 94vw, 78vw',
    alt: 'The Owerri Sofa upholstered in deep velvet with brushed brass details',
    class: 'yfc-study__img',
    loading: 'lazy',
    decoding: 'async',
  });

  const frameEl = createElement('div', { class: 'yfc-study__frame' }, [imgEl]);

  const detailEl = createElement('p', { class: 'yfc-study__detail' }, [
    OBSERVATION_STUDIES[0].detail,
  ]);
  const factEl = createElement('p', { class: 'yfc-study__fact', 'aria-live': 'polite' }, [
    OBSERVATION_STUDIES[0].fact,
  ]);

  const tabBtns = OBSERVATION_STUDIES.map((study, idx) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `yfc-study__tab${idx === 0 ? ' is-active' : ''}`,
        'aria-pressed': String(idx === 0),
        'data-study-index': String(idx),
      },
      [study.tab]
    );
    return btn;
  });

  const controlsEl = createElement('div', { class: 'yfc-study__controls' }, [
    createElement('div', { class: 'yfc-study__tabs', role: 'group', 'aria-label': 'Inspect sofa construction' }, tabBtns),
    createElement(
      'a',
      {
        href: resolveRoute('/collections/living-room/'),
        class: 'yfc-inline-link',
        'data-threshold-link': 'true',
      },
      ['See The Owerri Sofa in Living Room']
    ),
  ]);

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfc-study',
      'aria-label': 'Material and proportion study',
    },
    [
      createElement('div', { class: 'container-shell yfc-study__inner' }, [
        createElement('div', { class: 'yfc-study__header' }, [
          createElement('h2', { class: 'yfc-section-title yfc-section-title--dark' }, [
            'Built to be repaired, not replaced.',
          ]),
          createElement('p', { class: 'yfc-study__intro' }, [
            'Inspect one piece up close before walking the six rooms. Every frame begins with kiln-dried hardwood, hand-stitched seams, and removable cushions.',
          ]),
        ]),
        frameEl,
        controlsEl,
        createElement('div', { class: 'yfc-study__readout' }, [detailEl, factEl]),
      ]),
    ]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  let reduceMotion = false;

  mm.add('(prefers-reduced-motion: reduce)', (context) => {
    reduceMotion = context.matches;
  });

  const selectStudy = (idx) => {
    if (idx === activeIdx || !OBSERVATION_STUDIES[idx]) return;
    activeIdx = idx;
    const item = OBSERVATION_STUDIES[idx];

    tabBtns.forEach((btn, bIdx) => {
      const isCurrent = bIdx === idx;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    detailEl.textContent = item.detail;
    factEl.textContent = item.fact;

    if (reduceMotion) {
      imgEl.style.transformOrigin = item.origin;
      return;
    }

    gsap.to(imgEl, {
      scale: item.scale,
      transformOrigin: item.origin,
      duration: 0.75,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    gsap.fromTo(
      [detailEl, factEl],
      { autoAlpha: 0.35, y: 6 },
      { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out', overwrite: 'auto' }
    );
  };

  tabBtns.forEach((btn, idx) => {
    cleanups.push(on(btn, 'click', () => selectStudy(idx)));
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from(frameEl, {
      clipPath: 'inset(0 0 12% 0)',
      autoAlpha: 0,
      y: 26,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 76%',
        once: true,
      },
    });
  });

  cleanups.push(() => mm.revert());
  return () => cleanups.forEach((fn) => fn());
}
