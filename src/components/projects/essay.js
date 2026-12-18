/**
 * Yankee Furniture — Projects S3–S4 (12-completed-projects.md)
 * S3: one residency told properly (Residency 02) — the brief, plan
 * annotations-lite, a photo essay with light parallax, the pieces' provenance,
 * and the client's full voice. S4: start yours.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { PROJECTS } from '@data/projects.js';
import { hasFinePointer } from '@utils/device.js';

const NOTES = [
  'THE WINDOW STAYS NAKED · THE SOFA FACES IT FIRST',
  'SEAT HEIGHTS MATCHED ACROSS ALL THREE SEATS · 42CM',
  'LAMP AIMED AT PAGES, NOT CEILINGS',
];

/**
 * Mounts S3 (the essay) and S4 (start yours).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initEssay(parent) {
  const project = PROJECTS[0]; // Residency 02 gets the long-form
  const offs = [];

  /* ---------- S3 ---------- */
  const noteEls = NOTES.map(
    (note, index) =>
      createElement('li', { class: 'yf-essay__note' }, [
        createElement('span', { class: 'yf-essay__note-num' }, [String(index + 1)]),
        createElement('span', {}, [note]),
      ])
  );

  const frames = [project.image, ...project.thumbs].slice(0, 3).map((src, index) =>
    createElement('div', { class: `yf-essay__frame yf-essay__frame--${index}` }, [
      createElement('img', {
        src,
        srcset: unsplashSrcset(src),
        sizes: '100vw',
        alt: project.thumbAlts[index] || project.alt,
        class: 'yf-essay__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ])
  );

  const pieceRows = project.pieces.map((piece) =>
    createElement('div', { class: 'yf-essay__piece' }, [
      createElement('span', { class: 'yf-essay__piece-name' }, [piece.name]),
      createElement('span', { class: 'yf-essay__piece-material' }, [piece.material]),
      createElement(
        'a',
        { href: resolveRoute(piece.url), class: 'yf-ensemble__link', 'data-threshold-link': 'true' },
        ['See the room →']
      ),
    ])
  );

  const voiceEl = createElement('blockquote', { class: 'yf-proof__quote yf-essay__voice' }, [
    `“${project.quote}”`,
  ]);

  const essaySection = createElement(
    'section',
    { class: 'yf-room yf-essay', id: 'essay', 'aria-label': 'The essay — Residency 02' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE ESSAY · ONE RESIDENCY, START TO FINISH']),
        createElement('h2', { class: 'yf-ensemble__title' }, [project.title]),
        createElement('p', { class: 'yf-essay__brief' }, [project.brief]),
        createElement('ol', { class: 'yf-essay__notes' }, noteEls),
        createElement('div', { class: 'yf-essay__frames' }, frames),
        createElement('p', { class: 'yf-eyebrow' }, ['THE PIECES · PROVENANCE']),
        createElement('div', { class: 'yf-essay__pieces' }, pieceRows),
        voiceEl,
        createElement('p', { class: 'yf-proof__attr yf-eyebrow' }, [
          `${project.client} · ${project.location} · ${project.year}`,
        ]),
      ]),
    ]
  );
  parent.appendChild(essaySection);

  /* ---------- S4 — start yours ---------- */
  const startTitle = createElement('h2', { class: 'yf-enquire__title' }, [
    'The next residency is yours.',
  ]);
  const startSection = createElement(
    'section',
    { class: 'yf-enquire yf-room', 'aria-label': 'Start a residency' },
    [
      createElement('div', { class: 'yf-enquire__inner container-shell' }, [
        startTitle,
        createElement('p', { class: 'yf-enquire__line' }, [
          'Every room here began as an empty room and a conversation. Bring yours.',
        ]),
        createElement('div', { class: 'yf-enquire__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute('/collections/interior-design/'),
              class: 'yf-enquire__primary',
              'data-threshold-link': 'true',
            },
            ['Start a residency →']
          ),
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=room&from=completed-projects'),
              class: 'yf-enquire__secondary',
            },
            ['Or just say hello']
          ),
        ]),
      ]),
    ]
  );
  parent.appendChild(startSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      const words = splitWordsToMasks(voiceEl);
      gsap.set(words, { yPercent: 110 });
      gsap.set(noteEls, { autoAlpha: 0, x: -14 });
      gsap.set(frames, { clipPath: 'inset(0 0 100% 0)' });
      gsap
        .timeline({ scrollTrigger: { trigger: essaySection, start: 'top 70%', once: true } })
        .to(noteEls, { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out' }, 0)
        .to(frames, { clipPath: 'inset(0 0 0% 0)', duration: 1, stagger: 0.18, ease: 'power3.out' }, 0.15)
        .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.05 }, 0.9);

      if (hasFinePointer()) {
        frames.forEach((frame, index) => {
          const img = frame.querySelector('.yf-essay__img');
          gsap.to(img, {
            yPercent: index % 2 === 0 ? -6 : 6,
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });
      }

      const startWords = splitWordsToMasks(startTitle);
      gsap.set(startWords, { yPercent: 110 });
      gsap.to(startWords, {
        yPercent: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: startSection, start: 'top 78%', once: true },
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
