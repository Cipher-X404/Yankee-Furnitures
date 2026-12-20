/**
 * Yankee Furniture — About S0 · "The Blueprint"
 *
 * The About sheet opens as a working drawing on off-white paper. The title is
 * set as an architectural drawing title; beside it the workshop floor plan
 * draws itself in hairline strokes, and the photograph of the finishing room is
 * unmasked only once that room has been drawn.
 *
 * Animations (ANIMATIONS.md):
 *   - §4.2 Masked Text Reveal — the drawing title rises from behind its masks
 *   - §4.5 Letter Spacing — the sheet designation settles from expanded tracking
 *   - §3.1 Clip-Path Image Reveal + §3.10 Grayscale-to-Color — the plan plate
 *   - §1  Magnetic Cursor — the contents rail
 */

import { createElement, on, qsa } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { initGSAP, gsap, ScrollTrigger } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { getLenis } from '@animations/scroll-animations.js';
import { prefersReducedMotion } from '@utils/device.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Creates an SVG element with attributes and children.
 * @param {string} tag
 * @param {Record<string, string | number>} [attrs={}]
 * @param {Node[]} [children=[]]
 * @returns {SVGElement}
 */
function svgEl(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === false || value === null || value === undefined) return;
    el.setAttribute(key, String(value));
  });
  children.forEach((child) => el.appendChild(child));
  return el;
}

const svgText = (x, y, text, attrs = {}) =>
  svgEl('text', { x, y, ...attrs }, [document.createTextNode(text)]);

/** The measured index of the About drawing set (00–06). */
export const ABOUT_SECTIONS = [
  { key: 'cover', id: 'yfa-cover', code: '00', nav: 'FRONT MATTER' },
  { key: 'making', id: 'yfa-making', code: '01', nav: 'MAKING' },
  { key: 'belief', id: 'yfa-belief', code: '02', nav: 'BELIEF' },
  { key: 'hands', id: 'yfa-hands', code: '03', nav: 'THE HANDS' },
  { key: 'specimen', id: 'yfa-specimen', code: '04', nav: 'SPECIMEN' },
  { key: 'plan', id: 'yfa-plan', code: '05', nav: 'THE PLAN' },
  { key: 'colophon', id: 'yfa-colophon', code: '06', nav: 'COLOPHON' },
];

/** Looks up one entry of the drawing-set index. */
export const aboutSection = (key) => ABOUT_SECTIONS.find((entry) => entry.key === key);

const COVER_IMAGE =
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1800&q=80';

/** The geometry of the workshop floor plan, drawn on a 640 × 480 sheet. */
const PLAN = {
  w: 640,
  h: 480,
  x0: 60,
  y0: 60,
  x1: 580,
  y1: 420,
  spineX: 320,
  leftY: 260,
  rightY: 200,
  entry: { from: 250, to: 330 },
  spineDoor: { from: 300, to: 360 },
  leftDoor: { from: 150, to: 210 },
  /** The finishing room — the one room that holds the photograph. */
  photo: { x: 320, y: 200, w: 260, h: 220 },
};

const TITLE_BLOCK = [
  ['PROJECT', 'Yankee Furnitures & Design Ltd'],
  ['SHEET', 'The Workshop — in person'],
  ['DRAWN BY', 'Twelve pairs of hands'],
  ['SCALE', '1 : 1 · life size'],
  ['ORIGIN', '24 Egbu Road, Owerri, NG'],
  ['REVISION', '2016 — present'],
];

/**
 * Builds the workshop floor plan as a hairline SVG that can be drawn on scroll.
 * @returns {SVGElement}
 */
function buildFloorPlan() {
  const { w, h, x0, y0, x1, y1, spineX, leftY, rightY, entry, spineDoor, leftDoor } = PLAN;

  const outer = [
    `M${x0} ${y0} H${x1}`,
    `M${x1} ${y0} V${y1}`,
    `M${x1} ${y1} H${entry.to}`,
    `M${entry.from} ${y1} H${x0}`,
    `M${x0} ${y1} V${y0}`,
  ];

  const inner = [
    `M${spineX} ${y0} V${spineDoor.from}`,
    `M${spineX} ${spineDoor.to} V${y1}`,
    `M${x0} ${leftY} H${leftDoor.from}`,
    `M${leftDoor.to} ${leftY} H${spineX}`,
    `M${spineX} ${rightY} H${x1}`,
  ];

  const doors = [
    `M${entry.to} ${y1} V${y1 - 80}`,
    `M${entry.to} ${y1 - 80} A80 80 0 0 0 ${entry.from} ${y1}`,
    `M${spineX} ${spineDoor.from} H${spineX + 60}`,
    `M${spineX + 60} ${spineDoor.from} A60 60 0 0 1 ${spineX} ${spineDoor.to}`,
    `M${leftDoor.to} ${leftY} V${leftY - 60}`,
    `M${leftDoor.to} ${leftY - 60} A60 60 0 0 0 ${leftDoor.from} ${leftY}`,
  ];

  const dimensions = [
    `M${x0} 22 H${x1}`,
    `M${x0} 16 V28`,
    `M${x1} 16 V28`,
    `M22 ${y0} V${y1}`,
    `M16 ${y0} H28`,
    `M16 ${y1} H28`,
  ];

  const defs = svgEl('defs', {}, [
    svgEl(
      'pattern',
      {
        id: 'yfa-draft-grid',
        width: 8,
        height: 8,
        patternUnits: 'userSpaceOnUse',
      },
      [svgEl('path', { d: 'M8 0 L0 0 0 8', class: 'yfa-draft__grid-line' })]
    ),
  ]);

  const grid = svgEl('rect', {
    x: 0,
    y: 0,
    width: w,
    height: h,
    class: 'yfa-draft__grid',
    fill: 'url(#yfa-draft-grid)',
  });

  const drawn = [
    ...outer.map((d) => svgEl('path', { class: 'yfa-draft__wall', d, 'data-draw': 'outer' })),
    ...inner.map((d) => svgEl('path', { class: 'yfa-draft__wall yfa-draft__wall--inner', d, 'data-draw': 'inner' })),
    ...doors.map((d) => svgEl('path', { class: 'yfa-draft__door', d, 'data-draw': 'door' })),
    ...dimensions.map((d) => svgEl('path', { class: 'yfa-draft__dim', d, 'data-draw': 'dim' })),
  ];

  const labels = [
    svgText(190, 152, 'BENCH HALL', { class: 'yfa-draft__label', 'data-plan-label': 'true' }),
    svgText(190, 352, 'OFFICE', { class: 'yfa-draft__label', 'data-plan-label': 'true' }),
    svgText(450, 118, 'STORES', { class: 'yfa-draft__label', 'data-plan-label': 'true' }),
    svgText((x0 + x1) / 2, 12, '18 400', {
      class: 'yfa-draft__label yfa-draft__label--dim',
      'data-plan-label': 'true',
    }),
  ];

  return svgEl(
    'svg',
    {
      class: 'yfa-draft__svg',
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: 'xMidYMid meet',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [defs, grid, ...drawn, ...labels]
  );
}

/**
 * Mounts the drawing sheet — title, floor plan, contents rail and title block.
 * @param {HTMLElement} parent
 */
export function mountMatter(parent) {
  const meta = aboutSection('cover');

  const indexLinks = ABOUT_SECTIONS.map((entry) =>
    createElement(
      'button',
      {
        type: 'button',
        class: 'yfa-index__link',
        'data-index-target': entry.id,
        'data-cursor-magnetic': 'true',
        'data-magnetic-strength': '0.16',
      },
      [
        createElement('span', { class: 'yfa-index__code' }, [entry.code]),
        createElement('span', { class: 'yfa-index__label' }, [entry.nav]),
      ]
    )
  );

  const indexRail = createElement(
    'nav',
    { class: 'yfa-index', 'aria-label': 'Sections of this sheet' },
    [
      createElement('p', { class: 'yfa-index__title' }, ['CONTENTS']),
      createElement('div', { class: 'yfa-index__links' }, indexLinks),
    ]
  );

  const designation = createElement('p', { class: 'yf-eyebrow yfa-cover__designation' }, [
    '09 · ABOUT · SHEET 01 / 01',
  ]);

  const headline = createElement('h1', { class: 'yfa-cover__headline' }, [
    'A house, drawn to scale.',
  ]);

  const body = createElement('p', { class: 'yfa-cover__body' }, [
    'Yankee Furnitures & Design Ltd began in Owerri in 2016 with a stubborn conviction: ' +
      'a room is not furnished, it is composed — by hands that know the material, for lives ' +
      'that will use it every day. What follows is the drawing set: how we make, what we ' +
      'believe, and who does the work.',
  ]);

  /* ---------- the plan — a drawing that draws itself ---------- */
  const planImg = createElement('img', {
    class: 'yfa-draft__img',
    src: COVER_IMAGE,
    srcset: unsplashSrcset(COVER_IMAGE),
    sizes: '(min-width: 64rem) 46vw, 92vw',
    alt: 'A cabinetmaker reading the grain of a board at the Yankee bench in Owerri',
    decoding: 'async',
  });

  const planPhoto = createElement('figure', { class: 'yfa-draft__photo' }, [planImg]);
  const { photo, w: planW, h: planH } = PLAN;
  planPhoto.style.left = `${((photo.x / planW) * 100).toFixed(4)}%`;
  planPhoto.style.top = `${((photo.y / planH) * 100).toFixed(4)}%`;
  planPhoto.style.width = `${((photo.w / planW) * 100).toFixed(4)}%`;
  planPhoto.style.height = `${((photo.h / planH) * 100).toFixed(4)}%`;

  const planSheet = createElement('div', { class: 'yfa-draft__sheet' }, [
    planPhoto,
    buildFloorPlan(),
  ]);

  const plan = createElement('figure', { class: 'yfa-draft' }, [
    createElement('figcaption', { class: 'yfa-draft__key' }, [
      'FIG. 00 · WORKSHOP FLOOR PLAN · SCALE 1 : 50',
    ]),
    planSheet,
    createElement('p', { class: 'yfa-draft__caption' }, [
      'PLATE 00 · THE FINISHING ROOM, OWERRI, NG',
    ]),
  ]);

  const titleCells = TITLE_BLOCK.map(([key, value]) =>
    createElement('div', { class: 'yfa-titleblock__cell' }, [
      createElement('dt', { class: 'yfa-titleblock__key' }, [key]),
      createElement('dd', { class: 'yfa-titleblock__val' }, [value]),
    ])
  );
  const titleBlock = createElement('dl', { class: 'yfa-titleblock' }, titleCells);

  const ticks = ['tl', 'tr', 'bl', 'br'].map((corner) =>
    createElement('span', { class: `yfa-tick yfa-tick--${corner}`, 'aria-hidden': 'true' })
  );

  const sheet = createElement('div', { class: 'container-shell yfa-cover__sheet' }, [
    ...ticks,
    createElement('header', { class: 'yfa-cover__head' }, [designation, headline, body]),
    plan,
    indexRail,
    titleBlock,
  ]);

  const section = createElement(
    'section',
    {
      id: meta.id,
      'data-about-section': meta.key,
      class: 'yf-room yf-room--light yfa-cover',
      'aria-label': 'Front matter',
    },
    [sheet]
  );
  parent.appendChild(section);

  withMotionGuard(() => {
    const words = splitWordsToMasks(headline);

    const drawnPaths = qsa('[data-draw]', section);
    drawnPaths.forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });

    const outerWalls = qsa('[data-draw="outer"]', section);
    const innerWalls = qsa('[data-draw="inner"]', section);
    const doors = qsa('[data-draw="door"]', section);
    const dims = qsa('[data-draw="dim"]', section);
    const planLabels = qsa('[data-plan-label]', section);
    const planGrid = qsa('.yfa-draft__grid', section);

    gsap.set(words, { yPercent: 112 });
    gsap.set([designation, body], { autoAlpha: 0 });
    gsap.set(body, { y: 18 });
    gsap.set(planLabels, { autoAlpha: 0 });
    gsap.set(planPhoto, { clipPath: 'inset(0 0 100% 0)' });
    gsap.set(planImg, { filter: 'grayscale(1)', scale: 1.06 });
    gsap.set([...titleCells, ...indexLinks, ...ticks], { autoAlpha: 0, y: 14 });
    gsap.set(planGrid, { autoAlpha: 0 });

    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          toggleActions: 'play none none reset',
        },
      })
      .from(designation, { letterSpacing: '0.9em', duration: 1.1, ease: 'power3.out' }, 0)
      .to(designation, { autoAlpha: 1, duration: 0.4 }, 0.05)
      .to(planGrid, { autoAlpha: 1, duration: 0.8, ease: 'power2.out' }, 0.1)
      .to(outerWalls, { strokeDashoffset: 0, duration: 0.9, ease: 'none', stagger: 0.1 }, 0.15)
      .to(innerWalls, { strokeDashoffset: 0, duration: 0.8, ease: 'none', stagger: 0.1 }, 0.6)
      .to(doors, { strokeDashoffset: 0, duration: 0.5, ease: 'none', stagger: 0.07 }, 1.05)
      .to(dims, { strokeDashoffset: 0, duration: 0.6, ease: 'none', stagger: 0.06 }, 1.15)
      .to(planLabels, { autoAlpha: 1, duration: 0.6, stagger: 0.07 }, 1.3)
      .to(words, { yPercent: 0, duration: 1.05, ease: 'power3.out', stagger: 0.08 }, 0.3)
      .to(body, { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out' }, 0.8)
      .to(planPhoto, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut' }, 0.9)
      .to(planImg, { filter: 'grayscale(0)', scale: 1, duration: 1.4, ease: 'power2.out' }, 1.05)
      .to(ticks, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, 1.2)
      .to(indexLinks, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05 }, 1.35)
      .to(titleCells, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, 1.45);
  });
}

/**
 * Wires the contents rail: smooth-scrolls to a section, and scroll-spies the
 * active section. Runs only once every About section has been mounted.
 * @returns {() => void} Cleanup callback
 */
export function initMatterIndex() {
  const rail = document.querySelector('.yfa-index');
  if (!rail) return () => {};

  const links = qsa('.yfa-index__link', rail);
  const cleanups = [];

  const setActive = (id) => {
    links.forEach((link) =>
      link.classList.toggle('is-active', link.dataset.indexTarget === id)
    );
  };

  links.forEach((link) => {
    cleanups.push(
      on(link, 'click', () => {
        const target = document.getElementById(link.dataset.indexTarget);
        if (!target) return;
        const lenis = getLenis();
        if (lenis && !prefersReducedMotion()) {
          lenis.scrollTo(target, { duration: 1.5 });
        } else {
          target.scrollIntoView();
        }
      })
    );
  });

  if (prefersReducedMotion()) {
    setActive(ABOUT_SECTIONS[0].id);
    return () => cleanups.forEach((fn) => fn());
  }

  initGSAP();

  const triggers = ABOUT_SECTIONS.map((entry) => {
    const el = document.getElementById(entry.id);
    if (!el) return null;
    return ScrollTrigger.create({
      trigger: el,
      start: 'top 52%',
      end: 'bottom 52%',
      onToggle: (self) => {
        if (self.isActive) setActive(entry.id);
      },
    });
  }).filter(Boolean);

  cleanups.push(() => triggers.forEach((trigger) => trigger.kill()));

  return () => cleanups.forEach((fn) => fn());
}
