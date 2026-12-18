/**
 * Yankee Furniture — Home S2: Belief (Manifesto)
 * One breath. The house states what it believes. No images, no cards, no stats.
 * Motion: masked word reveal + paragraph fade-up. Restraint is the point.
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';

const STATEMENT = 'We make furniture with presence — and rooms with warmth.';
const BODY =
  'Slow mornings. Unhurried evenings. Heirloom-grade craft, made in Owerri for the way you actually live — cut, joined and finished by hands that know the material.';

/**
 * Mounts the Manifesto room into the parent and wires its masked reveal.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initManifesto(parent) {
  const statementEl = createElement(
    'h2',
    { class: 'yf-manifesto__statement' },
    [STATEMENT]
  );
  const bodyEl = createElement('p', { class: 'yf-manifesto__body' }, [BODY]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-room--light yf-manifesto', 'aria-label': 'What we believe' },
    [
      createElement('div', { class: 'yf-manifesto__inner container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['OWERRI · 5.4833° N, 7.0333° E']),
        statementEl,
        bodyEl,
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const wordEls = splitWordsToMasks(statementEl);

      gsap.set(wordEls, { yPercent: 110 });
      gsap.set(bodyEl, { autoAlpha: 0, y: 20 });

      gsap
        .timeline({
          scrollTrigger: { trigger: section, start: 'top 72%', once: true },
        })
        .to(wordEls, {
          yPercent: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
        })
        .to(
          bodyEl,
          { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          '-=0.45'
        );
    },
    () => {
      // Reduced motion: content is already visible by default — nothing to do.
    }
  );

  return () => {};
}
