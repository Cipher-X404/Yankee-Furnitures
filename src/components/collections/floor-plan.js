/**
 * Yankee Furniture — Collections Floor Plan system (02-collections.md S1–S3)
 * The diagram and the grid are one system — two views of the same house.
 *   - Living SVG plan with six zones (walls draw themselves on enter)
 *   - Asymmetric 12-col room grid (tiles touch; a plan has no gaps)
 *   - Material wayfinding chips (filter-lighting, aria-live caption)
 * Hovering/focusing either view lights the other. Clicking enters the room
 * via the shared threshold transition ([data-threshold-link]).
 */

import { createElement } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { playThresholdTransition } from '@animations/threshold-transition.js';
import { COLLECTION_ROOMS, MATERIAL_FILTERS } from '@data/rooms.js';

const PIECE_ROOMS = COLLECTION_ROOMS.filter((room) => !room.isPlace);
const PLACE_ROOM = COLLECTION_ROOMS.find((room) => room.isPlace);

/* Zone geometry in SVG viewBox units (400 × 320) */
const ZONE_RECTS = {
  'living-room': { x: 20, y: 20, w: 190, h: 150 },
  dining: { x: 210, y: 20, w: 170, h: 100 },
  'accent-chairs': { x: 210, y: 120, w: 170, h: 110 },
  lighting: { x: 20, y: 170, w: 105, h: 130 },
  decor: { x: 125, y: 170, w: 85, h: 130 },
  'interior-design': { x: 210, y: 230, w: 170, h: 70 },
};

/* Walls: [x, y, w, h] thin rects in viewBox units (outer + inner) */
const WALLS = [
  [20, 20, 360, 2], // top
  [378, 20, 2, 280], // right
  [20, 298, 360, 2], // bottom
  [20, 20, 2, 280], // left
  [208, 20, 2, 280], // vertical spine
  [20, 168, 190, 2], // living/dining-ish split
  [210, 118, 170, 2], // dining/chairs split
  [210, 228, 170, 2], // chairs/design split
  [123, 170, 2, 130], // light/decor split
];

/**
 * Creates the living plan diagram (mounted into the threshold aside).
 * @returns {{ root: HTMLElement, setLit: (slug: string|null) => void, drawIn: () => void }}
 */
export function createPlanDiagram() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 320');
  svg.setAttribute('class', 'yf-plan__svg');
  svg.setAttribute('aria-hidden', 'true');

  const wallEls = WALLS.map(([x, y, w, h]) => {
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', String(w));
    rect.setAttribute('height', String(h));
    rect.setAttribute('class', 'yf-plan__wall');
    svg.appendChild(rect);
    return rect;
  });

  const zoneEls = {};
  PIECE_ROOMS.concat([PLACE_ROOM]).forEach((room) => {
    const zone = ZONE_RECTS[room.slug];
    if (!zone) return;
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(zone.x));
    rect.setAttribute('y', String(zone.y));
    rect.setAttribute('width', String(zone.w));
    rect.setAttribute('height', String(zone.h));
    rect.setAttribute('class', 'yf-plan__zone');
    svg.appendChild(rect);
    zoneEls[room.slug] = rect;
  });

  const strip = createElement(
    'div',
    { class: 'yf-plan__strip' },
    COLLECTION_ROOMS.map((room) =>
      createElement(
        'button',
        {
          type: 'button',
          class: 'yf-plan__zone-btn',
          'data-zone': room.slug,
          'aria-label': `${room.name} — enter the room`,
        },
        [`${room.index} ${room.zone}`]
      )
    )
  );

  const root = createElement('div', { class: 'yf-plan' }, [svg, strip]);

  const setLit = (slug) => {
    Object.entries(zoneEls).forEach(([key, el]) => {
      el.classList.toggle('is-lit', key === slug);
    });
    strip.querySelectorAll('.yf-plan__zone-btn').forEach((btn) => {
      btn.classList.toggle('is-lit', btn.getAttribute('data-zone') === slug);
    });
  };

  const drawIn = () => {
    withMotionGuard(
      () => {
        gsap.set(wallEls, {
          scaleX: (i, el) => (el.getAttribute('width') >= el.getAttribute('height') ? 0 : 1),
          scaleY: (i, el) => (el.getAttribute('width') >= el.getAttribute('height') ? 1 : 0),
          transformOrigin: 'left top',
        });
        gsap.set(strip.children, { autoAlpha: 0, y: 10 });
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: 'top 85%', once: true } })
          .to(wallEls, {
            scaleX: 1,
            scaleY: 1,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.06,
          })
          .to(
            strip.children,
            { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 },
            '-=0.5'
          );
      },
      () => {}
    );
  };

  return { root, setLit, drawIn, zoneEls };
}

function createTile(room) {
  return createElement(
    'a',
    {
      href: resolveRoute(room.url),
      class: `yf-tile yf-tile--${room.slug}`,
      'data-threshold-link': 'true',
      'data-room': room.slug,
      'aria-label': `${room.name} — ${room.pieceCount ? `${room.pieceCount} pieces` : 'commission service'}`,
    },
    [
      createElement('img', {
        src: room.image,
        srcset: unsplashSrcset(room.image),
        sizes: '100vw',
        alt: room.imageAlt,
        class: 'yf-tile__img',
        loading: 'lazy',
        decoding: 'async',
      }),
      createElement('div', { class: 'yf-tile__scrim', 'aria-hidden': 'true' }),
      createElement('div', { class: 'yf-tile__body' }, [
        createElement('p', { class: 'yf-tile__label' }, [
          `ROOM ${room.index} · ${room.zone}${room.pieceCount ? ` · ${room.pieceCount} PIECES` : ''}`,
        ]),
        createElement('h3', { class: 'yf-tile__name' }, [room.name]),
        createElement('p', { class: 'yf-tile__line' }, [room.tileLine]),
      ]),
      createElement('span', { class: 'yf-tile__arrow', 'aria-hidden': 'true' }, ['↗']),
    ]
  );
}

function createPlaceBand(room) {
  return createElement(
    'a',
    {
      href: resolveRoute(room.url),
      class: 'yf-place-band',
      'data-threshold-link': 'true',
      'data-room': room.slug,
      'aria-label': `${room.name} — commission a whole room`,
    },
    [
      createElement('img', {
        src: room.image,
        srcset: unsplashSrcset(room.image),
        sizes: '100vw',
        alt: room.imageAlt,
        class: 'yf-place-band__img',
        loading: 'lazy',
        decoding: 'async',
      }),
      createElement('div', { class: 'yf-place-band__scrim', 'aria-hidden': 'true' }),
      createElement('div', { class: 'yf-place-band__body' }, [
        createElement('p', { class: 'yf-place-band__label' }, ['THE PLACE DOOR · COMMISSION']),
        createElement('h3', { class: 'yf-place-band__title' }, ['The Room.']),
        createElement('p', { class: 'yf-place-band__line' }, [room.tileLine]),
        createElement('span', { class: 'yf-place-band__link' }, ['Commission the room →']),
      ]),
    ]
  );
}

/**
 * Mounts the Materials band + the room plan grid + PLACE band.
 * Wires cross-lighting with the diagram, filter-lighting, and threshold links.
 * @param {HTMLElement} parent
 * @param {ReturnType<typeof createPlanDiagram>} diagram
 * @returns {() => void} Cleanup callback
 */
export function mountPlanGrid(parent, diagram) {
  /* ---- S3 materials (placed directly above the grid so the effect is visible) ---- */
  const caption = createElement('p', {
    class: 'yf-materials__caption',
    'aria-live': 'polite',
  }, ['Choose a material to see where it lives.']);

  let activeMaterial = null;

  const tiles = PIECE_ROOMS.map(createTile);
  const placeBand = createPlaceBand(PLACE_ROOM);
  const tileBySlug = Object.fromEntries(tiles.map((tile) => [tile.getAttribute('data-room'), tile]));

  const chipEls = MATERIAL_FILTERS.map((material) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: 'yf-chip yf-materials__chip',
        'aria-pressed': 'false',
        'data-material': material.id,
      },
      [material.label]
    );

    btn.addEventListener('click', () => {
      const next = activeMaterial === material.id ? null : material.id;
      activeMaterial = next;

      document.querySelectorAll('.yf-materials__chip').forEach((chip) => {
        chip.setAttribute(
          'aria-pressed',
          String(chip.getAttribute('data-material') === activeMaterial)
        );
      });

      tiles.forEach((tile) => {
        const room = PIECE_ROOMS.find((r) => r.slug === tile.getAttribute('data-room'));
        const matches = !activeMaterial || room.materials.includes(activeMaterial);
        tile.classList.toggle('is-dimmed', Boolean(activeMaterial) && !matches);
        tile.classList.toggle('is-lit-filter', Boolean(activeMaterial) && matches);
      });
      placeBand.classList.toggle('is-lit-filter', Boolean(activeMaterial));

      if (!activeMaterial) {
        caption.textContent = 'Choose a material to see where it lives.';
        diagram.setLit(null);
        return;
      }

      const rooms = PIECE_ROOMS.filter((r) => r.materials.includes(activeMaterial));
      const materialLabel = MATERIAL_FILTERS.find((m) => m.id === activeMaterial).label;
      caption.textContent = rooms.length
        ? `${materialLabel} lives in ${rooms.map((r) => r.name).join(' and ')}.`
        : `${materialLabel} is not on display right now.`;
    });

    return btn;
  });

  const materialsBand = createElement(
    'section',
    { class: 'yf-materials', 'aria-label': 'Walk by material' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['WALK BY MATERIAL']),
        createElement('div', { class: 'yf-chips' }, chipEls),
        caption,
      ]),
    ]
  );

  /* ---- S2 the plan grid ---- */
  const grid = createElement('div', { class: 'yf-plan-grid' }, [...tiles, placeBand]);

  const gridSection = createElement(
    'section',
    { class: 'yf-room yf-plan-section', id: 'the-plan', 'aria-label': 'The plan — six rooms' },
    [createElement('div', { class: 'container-shell' }, [grid])]
  );

  parent.appendChild(materialsBand);
  parent.appendChild(gridSection);

  /* ---- Cross-lighting: tiles ↔ diagram zones ---- */
  const lightRoom = (slug) => diagram.setLit(slug);
  const offs = [];
  tiles.concat([placeBand]).forEach((tile) => {
    const slug = tile.getAttribute('data-room');
    offs.push(() => {});
    tile.addEventListener('mouseenter', () => lightRoom(slug));
    tile.addEventListener('mouseleave', () => lightRoom(null));
    tile.addEventListener('focus', () => lightRoom(slug));
    tile.addEventListener('blur', () => lightRoom(null));
  });

  /* Zone buttons + SVG zone rects enter the room / light the tile */
  diagram.root.querySelectorAll('.yf-plan__zone-btn').forEach((btn) => {
    const slug = btn.getAttribute('data-zone');
    const room = COLLECTION_ROOMS.find((r) => r.slug === slug);
    btn.addEventListener('mouseenter', () => {
      lightRoom(slug);
      tileBySlug[slug]?.classList.add('is-lit-filter');
    });
    btn.addEventListener('mouseleave', () => {
      lightRoom(null);
      tileBySlug[slug]?.classList.remove('is-lit-filter');
    });
    btn.addEventListener('focus', () => lightRoom(slug));
    btn.addEventListener('blur', () => lightRoom(null));
    btn.addEventListener('click', () => {
      playThresholdTransition(resolveRoute(room.url));
    });
  });

  /* ---- Reveal choreography ---- */
  withMotionGuard(
    () => {
      gsap.set(tiles, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(placeBand, { clipPath: 'inset(0 0 100% 0)' });
      gsap
        .timeline({ scrollTrigger: { trigger: gridSection, start: 'top 72%', once: true } })
        .to(tiles, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
        })
        .to(
          placeBand,
          { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power3.out' },
          '-=0.5'
        );

      gsap.set(chipEls, { autoAlpha: 0, y: 14 });
      gsap.to(chipEls, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.05,
        scrollTrigger: { trigger: materialsBand, start: 'top 85%', once: true },
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
