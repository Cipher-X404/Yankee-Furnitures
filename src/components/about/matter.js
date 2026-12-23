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
import { withMotionGuard } from '@animations/animation-utils.js';
import { initGSAP, gsap, ScrollTrigger } from '@animations/gsap-config.js';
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

/** The drawing sheet's title block — plain facts about the house and this sheet. */
const TITLE_BLOCK = [
  ['PROJECT', 'Yankee Furnitures & Design Ltd'],
  ['SHEET', 'Room plan in the house'],
  ['STUDIO', 'Yankee furniture & Salon'],
  ['ORIGIN', '24 Egbu Road, Owerri'],
  ['METHOD', 'Measured, drawn, made'],
  ['EDITION', 'Owerri studio sheet'],
];

/**
 * A metric furniture-and-art layout drawn on one common scale (64 SVG units = 1 m).
 * Footprints use real Yankee dimensions: Owerri Sofa 280 × 104 cm, Orbit Coffee Table
 * Ø 115 cm, Gathering Table 240 × 105 cm and accent chairs 74 × 82 cm. Copper bars
 * along the lower wall mark where paintings from The Salon hang.
 * @returns {SVGElement}
 */
function buildFloorPlan() {
  const ox = 64;
  const oy = 64;
  const ow = 512; // 8.0 m wide
  const oh = 336; // 5.25 m deep
  const x1 = ox + ow;
  const y1 = oy + oh;

  const defs = svgEl('defs', {}, [
    svgEl(
      'pattern',
      { id: 'yfa-draft-grid', width: 32, height: 32, patternUnits: 'userSpaceOnUse' },
      [svgEl('path', { d: 'M32 0 L0 0 0 32', class: 'yfa-draft__grid-line' })]
    ),
  ]);

  const grid = svgEl('rect', {
    x: 0, y: 0, width: 640, height: 480,
    class: 'yfa-draft__grid', fill: 'url(#yfa-draft-grid)',
  });

  // Outer walls (door opening on lower wall between x=350 and x=410; window bay on top wall)
  const outer = [
    svgEl('path', { class: 'yfa-draft__wall yfa-draft__wall--outer', d: `M${ox} ${oy} H300 M420 ${oy} H${x1}`, 'data-draw': 'outer' }),
    svgEl('path', { class: 'yfa-draft__wall yfa-draft__wall--outer', d: `M${x1} ${oy} V${y1} M${x1} ${y1} H410 M350 ${y1} H${ox} V${oy}`, 'data-draw': 'outer' }),
    // Inner wall faces (double wall line detail)
    svgEl('path', { class: 'yfa-draft__wall yfa-draft__wall--inner', d: `M${ox + 8} ${oy + 8} H${x1 - 8} V${y1 - 8} H${x1 - 8}`, 'data-draw': 'inner' }),
  ];

  // Zone floor boundary line (living / dining) — thin dash line across open floor
  const inner = [
    svgEl('path', { class: 'yfa-draft__dim yfa-draft__zone-line', d: 'M344 84 V312', 'data-draw': 'inner' }),
  ];

  // Windows on top wall (x=300..420) and doors with swing arcs
  const windows = [
    svgEl('path', { class: 'yfa-draft__window', d: 'M300 62 H420 M300 66 H420 M300 64 V68 M420 64 V68 M340 62 V68 M380 62 V68' }),
  ];
  const doors = [
    // Main room doorway on lower wall
    svgEl('path', { class: 'yfa-draft__door', d: 'M350 400 V340 M410 400 A60 60 0 0 0 350 340', 'data-draw': 'door' }),
  ];

  // Rug under living grouping
  const rug = svgEl('rect', {
    x: 84, y: 72, width: 212, height: 262, rx: 2,
    class: 'yfa-draft__rug',
  });

  // Living furniture footprints (metric scale: 64 units = 1 m)
  const furniture = svgEl('g', { class: 'yfa-draft__furn-group' }, [
    rug,
    // Owerri Sofa 280 × 104 cm -> 179 × 67 units
    svgEl('rect', { x: 96, y: 78, width: 178, height: 66, rx: 4, class: 'yfa-draft__furn', 'data-draw': 'furn' }),
    svgEl('rect', { x: 100, y: 80, width: 170, height: 13, class: 'yfa-draft__furn-thin' }),
    svgEl('path', { class: 'yfa-draft__furn-thin', d: 'M110 95 V142 M153 95 V142 M196 95 V142 M239 95 V142 M110 142 H239' }),
    // Orbit Coffee Table Ø 115 cm -> Ø 74 units (r=37)
    svgEl('circle', { cx: 185, cy: 204, r: 37, class: 'yfa-draft__furn', 'data-draw': 'furn' }),
    svgEl('circle', { cx: 185, cy: 204, r: 31, class: 'yfa-draft__furn-thin' }),
    // Two accent chairs 74 × 82 cm -> 47 × 52 units
    svgEl('rect', { x: 102, y: 262, width: 46, height: 50, rx: 5, class: 'yfa-draft__furn' }),
    svgEl('line', { x1: 106, y1: 309, x2: 144, y2: 309, class: 'yfa-draft__furn' }),
    svgEl('rect', { x: 168, y: 262, width: 46, height: 50, rx: 5, class: 'yfa-draft__furn' }),
    svgEl('line', { x1: 172, y1: 309, x2: 210, y2: 309, class: 'yfa-draft__furn' }),
    // Gathering Table 240 × 105 cm -> 154 × 67 units
    svgEl('rect', { x: 380, y: 188, width: 154, height: 67, class: 'yfa-draft__furn', 'data-draw': 'furn' }),
    // Pendant symbol over table centre
    svgEl('circle', { cx: 457, cy: 221, r: 22, class: 'yfa-draft__furn-light' }),
  ]);

  // Six dining chairs around the 240 cm table (3 above, 3 below)
  const chairs = svgEl('g', {}, [362, 410, 458].flatMap((cx) => [
    svgEl('rect', { x: cx, y: 134, width: 42, height: 42, rx: 4, class: 'yfa-draft__furn' }),
    svgEl('line', { x1: cx + 2, y1: 139, x2: cx + 40, y2: 139, class: 'yfa-draft__furn-thin' }),
    svgEl('rect', { x: cx, y: 267, width: 42, height: 42, rx: 4, class: 'yfa-draft__furn' }),
    svgEl('line', { x1: cx + 2, y1: 304, x2: cx + 40, y2: 304, class: 'yfa-draft__furn-thin' }),
  ]));

  // Sideboard 200 × 45 cm along bottom right (below chairs, clear of door swing)
  const sideboard = svgEl('rect', {
    x: 420, y: 364, width: 124, height: 28, class: 'yfa-draft__furn',
  });

  // Salon painting positions on lower wall (copper bars on inner wall face) and right wall
  const artMarks = svgEl('g', { class: 'yfa-draft__artmarks' }, [
    svgEl('rect', { x: 98, y: 389, width: 46, height: 5, rx: 1, class: 'yfa-draft__art' }),
    svgEl('rect', { x: 158, y: 389, width: 46, height: 5, rx: 1, class: 'yfa-draft__art' }),
    svgEl('rect', { x: 218, y: 389, width: 46, height: 5, rx: 1, class: 'yfa-draft__art' }),
  ]);

  // Dimension lines and scale bar (1 m = 64 units)
  const dims = [
    svgEl('path', { class: 'yfa-draft__dim', d: 'M64 30 H576 M64 23 V66 M576 23 V66 M60 34 L68 26 M572 34 L580 26', 'data-draw': 'dim' }),
    svgEl('path', { class: 'yfa-draft__dim', d: 'M30 64 V400 M23 64 H66 M23 400 H66 M26 68 L34 60 M26 404 L34 396', 'data-draw': 'dim' }),
  ];
  const scaleBar = svgEl('g', { class: 'yfa-draft__scalebar' }, [
    svgEl('path', { d: 'M436 450 H564 M436 444 V456 M500 444 V456 M564 444 V456', class: 'yfa-draft__scalebar-line' }),
    svgEl('rect', { x: 436, y: 448, width: 64, height: 4, class: 'yfa-draft__scalebar-fill' }),
  ]);

  const labels = [
    svgText(320, 22, '8.0 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' }),
    svgText(18, 232, '5.25 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true', transform: 'rotate(-90 18 232)' }),
    svgText(178, 352, 'LIVING', { class: 'yfa-draft__label', 'data-plan-label': 'true' }),
    svgText(456, 338, 'DINING', { class: 'yfa-draft__label', 'data-plan-label': 'true' }),
    svgText(444, 102, 'WINDOW', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' }),
    svgText(468, 428, '1 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' }),
    svgText(564, 428, '2 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' }),
    svgText(416, 440, '0', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true', style: 'text-anchor:end' }),
  ];
  // Adjust scale bar tick labels to exact 0 / 1 m / 2 m positions (436 / 500 / 564)
  labels[5] = svgText(500, 440, '1 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' });
  labels[6] = svgText(564, 440, '2 m', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' });
  labels[7] = svgText(436, 440, '0', { class: 'yfa-draft__label yfa-draft__label--dim', 'data-plan-label': 'true' });

  return svgEl(
    'svg',
    {
      class: 'yfa-draft__svg',
      viewBox: '0 0 640 480',
      preserveAspectRatio: 'xMidYMid meet',
      role: 'img',
      'aria-label': 'Scale architectural plan of the Yankee Furnitures Owerri workshop — living zone with sofa, rug and coffee table, dining zone with table and chairs, sideboard and wall-art faces',
      'data-diagram': 'floor-plan',
      focusable: 'false',
    },
    [
      svgEl('title', {}, [document.createTextNode('Scale plan of the workshop floor — living and dining zones')]),
      svgEl('desc', {}, [document.createTextNode('Diagram of the Owerri workshop at 64 units per metre: lounge grouping on the left, dining table with six chairs on the right, sideboard along the bottom wall and wall-art positions.')]),
      defs, grid, ...outer, ...inner, ...windows, ...doors, furniture, chairs, sideboard, artMarks, ...dims, scaleBar, ...labels,
    ]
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
    'About · Workshop sheet',
  ]);

  const headline = createElement('h1', { class: 'yfa-cover__headline' }, [
    'A house, drawn to scale.',
  ]);

  const body = createElement('p', { class: 'yfa-cover__body' }, [
    'Yankee Furnitures & Design Ltd works from Owerri with one conviction: a room is composed, ' +
      'not simply filled. We build furniture from solid timber and cloth, frame original oil ' +
      'paintings in The Salon, and draw whole interiors around how people live. This sheet ' +
      'sets out how we work, the materials we use, and where each offering belongs.',
  ]);

  /* ---------- the plan — a measured floor-plan drawing ---------- */
  const planSheet = createElement('div', { class: 'yfa-draft__sheet' }, [buildFloorPlan()]);

  const plan = createElement('figure', { class: 'yfa-draft' }, [
    createElement('p', { class: 'yfa-draft__key' }, [
      'Typical living and dining layout · scale bar in metres',
    ]),
    planSheet,
    createElement('p', { class: 'yfa-draft__caption' }, [
      'Drawn with footprints of our 280 cm Owerri Sofa, Ø 115 cm Orbit table, 240 cm Gathering ' +
        'Table and 74 cm chairs on one scale. Copper bars mark where Salon paintings hang.',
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

  withMotionGuard(
    () => {
      const drawnPaths = qsa('[data-draw]', section).filter(
        (p) => typeof p.getTotalLength === 'function'
      );
      drawnPaths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });
      const planGrid = qsa('.yfa-draft__grid', section);
      gsap.set(planGrid, { autoAlpha: 0 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            once: true,
          },
        })
        .to(planGrid, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0)
        .to(qsa('[data-draw="outer"]', section), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.05)
        .to(qsa('[data-draw="inner"]', section), { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, 0.45)
        .to(qsa('[data-draw="door"]', section), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 0.7)
        .to(qsa('[data-draw="dim"]', section), { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, 0.8)
        .to(qsa('[data-draw="furn"]', section), { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, 0.6);
    },
    () => {
      qsa('[data-draw]', section).forEach((path) => {
        if (typeof path.getTotalLength === 'function') {
          path.style.strokeDasharray = 'none';
          path.style.strokeDashoffset = '0';
        }
      });
      section.querySelectorAll('.yfa-draft__grid').forEach((g) => {
        g.style.opacity = '1';
        g.style.visibility = 'visible';
      });
    }
  );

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
