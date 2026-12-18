/**
 * Yankee Furniture — About S2–S3 (09-about.md)
 * S2 The Belief: manifesto read aloud on off-white walls (wall 1 is the Home
 * manifesto line exactly — consistency is an acceptance criterion).
 * S3 The Hands: the makers speak (the house's voice motif — role-only labels
 * until real names are confirmed). S4 The Ledger: facts, stamped — no count-ups.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';

const BELIEFS = [
  {
    wall: 'We make furniture with presence — and rooms with warmth.',
    copy:
      'The line the whole house is built on. Presence is proportion and material; warmth is ' +
      'how a room greets you at seven in the morning. We refuse to trade one for the other.',
  },
  {
    wall: 'We don’t sell furniture. We place it.',
    copy:
      'A piece leaves our workshop when we know where it is going and how it will live there. ' +
      'Placement is the service; the invoice is just the paperwork.',
  },
  {
    wall: 'Materials age. Good materials age well.',
    copy:
      'Made here in Owerri, from timber, brass, stone and cloth chosen to improve with years of ' +
      'use — and to be repaired by the same hands that made them.',
  },
];

const MAKERS = [
  {
    role: 'THE FOUNDER',
    voice: 'I started with one room and one stubborn idea: make it properly.',
    line: 'Sets the standard every piece has to answer to.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
    alt: 'The founder in the Yankee workshop',
  },
  {
    role: 'THE CABINETMAKER',
    voice: 'I’ve joined wood for twenty years. Grain tells you the truth.',
    line: 'Cuts, joins and fits every frame and table.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
    alt: 'The cabinetmaker at the bench',
  },
  {
    role: 'THE UPHOLSTERER',
    voice: 'I’ve cut velvet for twelve years. I know it by sound.',
    line: 'Cuts, sews and stretches every seat by hand.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80',
    alt: 'The upholsterer working on a seat',
  },
  {
    role: 'THE FINISHER',
    voice: 'Brass forgives nothing. That’s why I like it.',
    line: 'Brushes, polishes and inspects every metal detail.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
    alt: 'The finisher brushing a brass detail',
  },
];

const LEDGER = [
  ['FOUNDED', '2016'],
  ['PIECES DELIVERED', '400+'],
  ['HANDS', '12'],
  ['MADE IN', 'OWERRI, NG'],
  ['REPAIRABLE', 'ALWAYS'],
  ['TYPICAL LEAD TIME', '6–10 WEEKS'],
];

/**
 * Mounts S2 (belief walls), S3 (the hands), S4 (the ledger).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initBelief(parent) {
  /* ---------- S2 — belief walls ---------- */
  const wallEls = BELIEFS.map((belief) => {
    const wall = createElement('h2', { class: 'yf-belief__wall' }, [belief.wall]);
    return createElement('div', { class: 'yf-belief__block' }, [
      wall,
      createElement('p', { class: 'yf-belief__copy' }, [belief.copy]),
    ]);
  });

  const beliefSection = createElement(
    'section',
    { class: 'yf-room yf-room--light yf-belief', 'aria-label': 'What we believe' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE BELIEF · READ ALOUD']),
        ...wallEls,
      ]),
    ]
  );
  parent.appendChild(beliefSection);

  /* ---------- S3 — the hands ---------- */
  const handPanels = MAKERS.map((maker, index) => {
    const voiceEl = createElement('p', { class: 'yf-cast__voice' }, [`“${maker.voice}”`]);
    return createElement(
      'article',
      { class: `yf-cast__panel${index % 2 === 1 ? ' yf-cast__panel--flip' : ''}` },
      [
        createElement('div', { class: 'yf-cast__media' }, [
          createElement('img', {
            src: maker.image,
            srcset: unsplashSrcset(maker.image),
            sizes: '(min-width: 64rem) 50vw, 100vw',
            alt: maker.alt,
            class: 'yf-cast__img',
            loading: 'lazy',
            decoding: 'async',
          }),
        ]),
        createElement('div', { class: 'yf-cast__text' }, [
          createElement('p', { class: 'yf-eyebrow yf-cast__role' }, [maker.role]),
          voiceEl,
          createElement('p', { class: 'yf-cast__role-line' }, [maker.line]),
        ]),
      ]
    );
  });

  const handsSection = createElement(
    'section',
    { class: 'yf-room yf-hands', 'aria-label': 'The hands — the makers' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE HANDS · THE MAKERS SPEAK']),
        createElement('div', { class: 'yf-cast__list' }, handPanels),
      ]),
    ]
  );
  parent.appendChild(handsSection);

  /* ---------- S4 — the ledger ---------- */
  const ledgerItems = LEDGER.map(([label, value]) =>
    createElement('div', { class: 'yf-ledger__cell' }, [
      createElement('dt', { class: 'yf-ledger__label' }, [label]),
      createElement('dd', { class: 'yf-ledger__value' }, [value]),
    ])
  );

  const ledgerSection = createElement(
    'section',
    { class: 'yf-room yf-ledger', 'aria-label': 'The ledger — facts' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE LEDGER · THE WORKSHOP RECORD']),
        createElement('dl', { class: 'yf-ledger__grid' }, ledgerItems),
        createElement('p', { class: 'yf-ledger__foot' }, ['Numbers updated as the workshop grows.']),
      ]),
    ]
  );
  parent.appendChild(ledgerSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      wallEls.forEach((block) => {
        const wall = block.querySelector('.yf-belief__wall');
        const copy = block.querySelector('.yf-belief__copy');
        const words = splitWordsToMasks(wall);
        gsap.set(words, { yPercent: 110 });
        gsap.set(copy, { autoAlpha: 0, y: 18 });
        gsap
          .timeline({ scrollTrigger: { trigger: block, start: 'top 76%', once: true } })
          .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.12 })
          .to(copy, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5');
      });

      handPanels.forEach((panel) => {
        const media = panel.querySelector('.yf-cast__media');
        const text = panel.querySelector('.yf-cast__text');
        const voice = panel.querySelector('.yf-cast__voice');
        const words = splitWordsToMasks(voice);
        gsap.set(text, { autoAlpha: 0, y: 26 });
        gsap.set(words, { yPercent: 110 });
        gsap
          .timeline({ scrollTrigger: { trigger: panel, start: 'top 70%', once: true } })
          .add(() => media.classList.add('is-alive'))
          .to(text, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, 0.1)
          .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.06 }, 0.25);
      });

      gsap.set(ledgerItems, { autoAlpha: 0, y: 12 });
      gsap.to(ledgerItems, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: ledgerSection, start: 'top 80%', once: true },
      });
    },
    () => {}
  );

  return () => {};
}
