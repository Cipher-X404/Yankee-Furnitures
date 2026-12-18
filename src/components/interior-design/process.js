/**
 * Yankee Furniture — Interior Design S1–S2 (08-interior-design.md)
 * S1 Threshold carries a faint plan watermark that draws its first lines on
 * scroll (the drawing begins). S2: five "drawing sheets" — the process, said
 * plainly. Sheets are an ordered list; borders draw in, content follows.
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { mountThreshold } from '@components/shared/threshold.js';

const SHEETS = [
  {
    title: 'Listen',
    copy: 'We visit the space. We measure it. We listen to how you live in it.',
    footnote: 'TYPICAL: ONE VISIT',
    block: 'SHEET 01 · LISTEN · SCALE 1:1',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Consultation in a room being measured',
  },
  {
    title: 'Draw',
    copy: 'Plans, elevations, materials. The room exists on paper before it exists for real.',
    footnote: 'TYPICAL: 2–3 WEEKS',
    block: 'SHEET 02 · DRAW · SCALE —',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    alt: 'Architectural drawings and material samples on a table',
  },
  {
    title: 'Choose',
    copy: 'Every piece chosen or made — with you, from the house you’ve just walked.',
    footnote: 'TYPICAL: 1–2 WEEKS',
    block: 'SHEET 03 · CHOOSE · SCALE —',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    alt: 'Furniture and fabric choices arranged for a scheme',
  },
  {
    title: 'Make',
    copy: 'Our workshop, our hands. You can visit while it’s being made.',
    footnote: 'TYPICAL: 6–10 WEEKS',
    block: 'SHEET 04 · MAKE · SCALE —',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    alt: 'Furniture being made in the Yankee workshop',
  },
  {
    title: 'Place',
    copy: 'We deliver, place, light, and style. We leave when the room feels lived-in.',
    footnote: 'TYPICAL: ONE DAY',
    block: 'SHEET 05 · PLACE · SCALE 1:1',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    alt: 'Finished room styled and lit',
  },
];

/**
 * A faint architectural plan watermark (walls draw themselves on scroll).
 * @returns {HTMLElement}
 */
export function createPlanWatermark() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 300');
  svg.setAttribute('class', 'yf-watermark__svg');
  svg.setAttribute('aria-hidden', 'true');

  const walls = [
    [30, 30, 340, 3],
    [367, 30, 3, 240],
    [30, 267, 340, 3],
    [30, 30, 3, 240],
    [200, 30, 3, 240],
    [200, 150, 170, 3],
    [30, 150, 170, 3],
  ];

  const els = walls.map(([x, y, w, h]) => {
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', String(w));
    rect.setAttribute('height', String(h));
    rect.setAttribute('class', 'yf-watermark__wall');
    svg.appendChild(rect);
    return rect;
  });

  svg._walls = els;
  return svg;
}

/**
 * Mounts S1 (threshold + plan watermark) and S2 (the five drawing sheets).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initProcess(parent) {
  /* ---------- S1 ---------- */
  const watermark = createPlanWatermark();
  const watermarkWrap = createElement('div', { class: 'yf-watermark' }, [watermark]);

  mountThreshold(parent, {
    eyebrow: '03 · INTERIOR DESIGN · THE INVITATION',
    headline: 'Rooms drawn around your life.',
    body:
      'Whole rooms, from the first sketch to the last lamp. We visit, we listen, we draw — ' +
      'then we make and place every piece ourselves. One team, one house, start to finish.',
    extra: watermarkWrap,
    label: 'The Invitation',
  });

  /* ---------- S2 — drawing sheets ---------- */
  const sheets = SHEETS.map((sheet, index) => {
    const border = createElement('span', { class: 'yf-sheet__border', 'aria-hidden': 'true' });
    const media = createElement('div', { class: 'yf-sheet__media' }, [
      createElement('img', {
        src: sheet.image,
        srcset: unsplashSrcset(sheet.image),
        sizes: '(min-width: 64rem) 50vw, 100vw',
        alt: sheet.alt,
        class: 'yf-sheet__img',
        loading: 'lazy',
        decoding: 'async',
      }),
    ]);
    const text = createElement('div', { class: 'yf-sheet__text' }, [
      createElement('p', { class: 'yf-sheet__block yf-eyebrow' }, [sheet.block]),
      createElement('h3', { class: 'yf-sheet__title' }, [sheet.title]),
      createElement('p', { class: 'yf-sheet__copy' }, [sheet.copy]),
      createElement('p', { class: 'yf-sheet__footnote' }, [sheet.footnote]),
    ]);

    return createElement(
      'li',
      { class: `yf-sheet${index % 2 === 1 ? ' yf-sheet--flip' : ''}` },
      [border, media, text]
    );
  });

  const section = createElement(
    'section',
    { class: 'yf-room yf-process', 'aria-label': 'The process — five sheets' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE PROCESS · FIVE SHEETS']),
        createElement('h2', { class: 'yf-ensemble__title' }, ['The room exists on paper first.']),
        createElement('ol', { class: 'yf-process__list' }, sheets),
      ]),
    ]
  );
  parent.appendChild(section);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      // Watermark: walls draw themselves
      const walls = watermark._walls;
      gsap.set(walls, {
        scaleX: (i, el) => (Number(el.getAttribute('width')) >= Number(el.getAttribute('height')) ? 0 : 1),
        scaleY: (i, el) => (Number(el.getAttribute('width')) >= Number(el.getAttribute('height')) ? 1 : 0),
        transformOrigin: 'left top',
      });
      gsap.to(walls, {
        scaleX: 1,
        scaleY: 1,
        duration: 1.2,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: watermarkWrap, start: 'top 85%', once: true },
      });

      // Sheets: borders draw, content follows — sequential
      sheets.forEach((sheet) => {
        const border = sheet.querySelector('.yf-sheet__border');
        const media = sheet.querySelector('.yf-sheet__media');
        const text = sheet.querySelector('.yf-sheet__text');

        gsap.set(border, { scaleX: 0, transformOrigin: 'left center' });
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(text, { autoAlpha: 0, y: 20 });

        gsap
          .timeline({ scrollTrigger: { trigger: sheet, start: 'top 76%', once: true } })
          .to(border, { scaleX: 1, duration: 0.8, ease: 'power3.out' })
          .to(media, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power3.out' }, '-=0.35')
          .to(text, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.55');
      });
    },
    () => {}
  );

  return () => {};
}
