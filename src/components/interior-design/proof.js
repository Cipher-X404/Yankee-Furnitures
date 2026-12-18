/**
 * Yankee Furniture — Interior Design S4–S5 (08-interior-design.md)
 * S4 The Proof: two residency excerpts — client voices (the house speaks)
 * handing off to the Residents page. S5 The Conversation: how it starts.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';

const EXCERPTS = [
  {
    quote: 'We asked for a living room. We got the place everyone now sits.',
    attribution: 'RESIDENCY 02 · THE OKAFORS · OWERRI · 2024',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    alt: 'Finished living room from Residency 02',
  },
  {
    quote: 'They drew the room around our evenings, not a mood board.',
    attribution: 'RESIDENCY 03 · PRIVATE RESIDENCE · OWERRI · 2023',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Finished dining room from Residency 03',
  },
];

const STEPS = [
  { title: 'A call', copy: 'Tell us about the space. No cost, no pressure.' },
  { title: 'A visit', copy: 'We come to you (Owerri and beyond) and measure what’s there.' },
  { title: 'A proposal', copy: 'A drawing, a mood, a number. Yours to keep either way.' },
];

/**
 * Mounts S4 (proof excerpts) and S5 (the conversation).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initProof(parent) {
  /* ---------- S4 — proof ---------- */
  const excerptEls = EXCERPTS.map((excerpt) => {
    const quoteEl = createElement('blockquote', { class: 'yf-proof__quote' }, [
      `“${excerpt.quote}”`,
    ]);
    return createElement('article', { class: 'yf-proof__row' }, [
      createElement('div', { class: 'yf-proof__media' }, [
        createElement('img', {
          src: excerpt.image,
          srcset: unsplashSrcset(excerpt.image),
          sizes: '(min-width: 64rem) 40vw, 100vw',
          alt: excerpt.alt,
          class: 'yf-proof__img',
          loading: 'lazy',
          decoding: 'async',
        }),
      ]),
      createElement('div', { class: 'yf-proof__text' }, [
        quoteEl,
        createElement('p', { class: 'yf-proof__attr yf-eyebrow' }, [excerpt.attribution]),
        createElement(
          'a',
          {
            href: resolveRoute('/gallery/completed-projects/'),
            class: 'yf-ensemble__link',
            'data-threshold-link': 'true',
          },
          ['Read the residency →']
        ),
      ]),
    ]);
  });

  const proofSection = createElement(
    'section',
    { class: 'yf-room yf-proof', 'aria-label': 'The proof — residency excerpts' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE PROOF · FROM THE RESIDENTS']),
        createElement('div', { class: 'yf-proof__list' }, excerptEls),
      ]),
    ]
  );
  parent.appendChild(proofSection);

  /* ---------- S5 — the conversation ---------- */
  const stepEls = STEPS.map((step, index) =>
    createElement('li', { class: 'yf-convo__step' }, [
      createElement('span', { class: 'yf-convo__num' }, [String(index + 1).padStart(2, '0')]),
      createElement('h3', { class: 'yf-convo__title' }, [step.title]),
      createElement('p', { class: 'yf-convo__copy' }, [step.copy]),
    ])
  );

  const convoSection = createElement(
    'section',
    { class: 'yf-room yf-convo', 'aria-label': 'The conversation — how it starts' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE CONVERSATION · HOW IT STARTS']),
        createElement('ol', { class: 'yf-convo__list' }, stepEls),
        createElement('p', { class: 'yf-convo__scope' }, [
          'We work in Owerri and across the South-East and beyond by arrangement. ' +
          'Typical whole-room commissions run 6–14 weeks from first sketch to placement.',
        ]),
      ]),
    ]
  );
  parent.appendChild(convoSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      excerptEls.forEach((row) => {
        const quote = row.querySelector('.yf-proof__quote');
        const words = splitWordsToMasks(quote);
        const media = row.querySelector('.yf-proof__media');
        gsap.set(words, { yPercent: 110 });
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 76%', once: true } })
          .to(media, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out' })
          .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.04 }, '-=0.6');
      });

      gsap.from(stepEls, {
        autoAlpha: 0,
        y: 22,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: convoSection, start: 'top 78%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
