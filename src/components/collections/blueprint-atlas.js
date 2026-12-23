/**
 * Yankee Furniture — Collections S3: Synchronized Blueprint & Room Atlas
 * Left: sticky architectural SVG floor plan of the six Yankee rooms.
 * Right: six generous walkable room plates synchronized bidirectionally with
 * ScrollTrigger and ScrollToPlugin.
 */

import { createElement, on } from '@utils/dom.js';
import { unsplashSrcset } from '@utils/image.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { gsap, ScrollTrigger } from '@animations/gsap-config.js';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

/* Architectural geometry in 420 × 340 blueprint space */
const ZONE_GEOMETRY = {
  'living-room': { x: 20, y: 20, w: 206, h: 164, labelX: 34, labelY: 50, title: 'Living' },
  dining: { x: 226, y: 20, w: 174, h: 108, labelX: 240, labelY: 50, title: 'Dining' },
  'accent-chairs': { x: 226, y: 128, w: 174, h: 112, labelX: 240, labelY: 158, title: 'Chairs' },
  lighting: { x: 20, y: 184, w: 110, h: 136, labelX: 34, labelY: 214, title: 'Light' },
  decor: { x: 130, y: 184, w: 96, h: 136, labelX: 142, labelY: 214, title: 'Decor' },
  'interior-design': { x: 226, y: 240, w: 174, h: 80, labelX: 240, labelY: 270, title: 'Design' },
};

const WALLS = [
  [20, 20, 380, 1.5],
  [398.5, 20, 1.5, 300],
  [20, 318.5, 380, 1.5],
  [20, 20, 1.5, 300],
  [225, 20, 1.5, 300],
  [20, 183, 206, 1.5],
  [226, 127, 174, 1.5],
  [226, 239, 174, 1.5],
  [129, 184, 1.5, 136],
];

/**
 * Mounts Section 3 (Synchronized Blueprint & Room Atlas).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountBlueprintAtlas(parent) {
  const cleanups = [];
  const svgNS = 'http://www.w3.org/2000/svg';

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 340');
  svg.setAttribute('class', 'yfc-blueprint__svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Interactive architectural floor plan of six Yankee rooms');

  const zoneEls = {};
  COLLECTION_ROOMS.forEach((room) => {
    const z = ZONE_GEOMETRY[room.slug];
    if (!z) return;

    const group = document.createElementNS(svgNS, 'g');
    group.setAttribute('class', 'yfc-blueprint__zone-group');
    group.setAttribute('data-zone', room.slug);

    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(z.x));
    rect.setAttribute('y', String(z.y));
    rect.setAttribute('width', String(z.w));
    rect.setAttribute('height', String(z.h));
    rect.setAttribute('class', 'yfc-blueprint__zone');

    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', String(z.labelX));
    text.setAttribute('y', String(z.labelY));
    text.setAttribute('class', 'yfc-blueprint__zone-label');
    text.textContent = z.title;

    group.appendChild(rect);
    group.appendChild(text);
    svg.appendChild(group);
    zoneEls[room.slug] = group;
  });

  const wallEls = WALLS.map(([x, y, w, h]) => {
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', String(w));
    rect.setAttribute('height', String(h));
    rect.setAttribute('class', 'yfc-blueprint__wall');
    svg.appendChild(rect);
    return rect;
  });

  const activeNameEl = createElement('p', { class: 'yfc-blueprint__active-name' }, [
    COLLECTION_ROOMS[0].name,
  ]);
  const activeMetaEl = createElement('p', { class: 'yfc-blueprint__active-meta' }, [
    `${COLLECTION_ROOMS[0].pieceCount} pieces · ${COLLECTION_ROOMS[0].materials.join(', ')}`,
  ]);

  const zoneBtns = COLLECTION_ROOMS.map((room, idx) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfc-blueprint__btn${idx === 0 ? ' is-lit' : ''}`,
        'data-zone': room.slug,
      },
      [room.name]
    )
  );

  const stickyAside = createElement('aside', { class: 'yfc-blueprint__aside' }, [
    createElement('div', { class: 'yfc-blueprint__sticky' }, [
      createElement('h2', { class: 'yfc-section-title' }, ['Walk the floor plan.']),
      createElement('p', { class: 'yfc-blueprint__sub' }, [
        'Select any zone on the blueprint to jump straight to that room, or scroll through all six spaces.',
      ]),
      svg,
      createElement('div', { class: 'yfc-blueprint__readout' }, [activeNameEl, activeMetaEl]),
      createElement('div', { class: 'yfc-blueprint__strip' }, zoneBtns),
    ]),
  ]);

  const roomPlates = COLLECTION_ROOMS.map((room) => {
    const metaText = room.pieceCount
      ? `${room.pieceCount} pieces · ${room.materials.slice(0, 3).join(' / ')}`
      : 'Full-room architecture & installation';

    const imgEl = createElement('img', {
      src: room.image,
      srcset: unsplashSrcset(room.image),
      sizes: '(max-width: 1023px) 92vw, 48vw',
      alt: room.imageAlt,
      class: 'yfc-room-plate__img',
      loading: 'lazy',
      decoding: 'async',
    });

    const link = createElement(
      'a',
      {
        href: resolveRoute(room.url),
        class: 'yfc-room-plate',
        id: `room-${room.slug}`,
        'data-room': room.slug,
        'data-threshold-link': 'true',
        'data-cursor-text': 'ENTER',
      },
      [
        createElement('div', { class: 'yfc-room-plate__media' }, [imgEl]),
        createElement('div', { class: 'yfc-room-plate__info' }, [
          createElement('div', { class: 'yfc-room-plate__head' }, [
            createElement('h3', { class: 'yfc-room-plate__name' }, [room.name]),
            createElement('span', { class: 'yfc-room-plate__count' }, [metaText]),
          ]),
          createElement('p', { class: 'yfc-room-plate__concept' }, [room.concept]),
          createElement('span', { class: 'yfc-room-plate__cta' }, [
            room.isPlace ? 'Commission the whole house →' : `Enter ${room.name} →`,
          ]),
        ]),
      ]
    );

    return link;
  });

  const platesCol = createElement('div', { class: 'yfc-blueprint__plates' }, roomPlates);

  const section = createElement(
    'section',
    {
      class: 'yf-room yfc-blueprint',
      id: 'floor-plan',
      'aria-label': 'Interactive architectural floor plan and six rooms',
    },
    [
      createElement('div', { class: 'container-shell yfc-blueprint__grid' }, [
        stickyAside,
        platesCol,
      ]),
    ]
  );

  parent.appendChild(section);

  const setActiveRoom = (slug) => {
    const room = COLLECTION_ROOMS.find((r) => r.slug === slug);
    if (!room) return;

    Object.entries(zoneEls).forEach(([key, group]) => {
      group.classList.toggle('is-lit', key === slug);
    });
    zoneBtns.forEach((btn) => {
      btn.classList.toggle('is-lit', btn.getAttribute('data-zone') === slug);
    });
    roomPlates.forEach((plate) => {
      plate.classList.toggle('is-active', plate.getAttribute('data-room') === slug);
    });

    activeNameEl.textContent = room.name;
    activeMetaEl.textContent = room.pieceCount
      ? `${room.pieceCount} pieces · ${room.materials.join(', ')}`
      : 'Bespoke floor plan, lighting, custom millwork & FF&E';
  };

  setActiveRoom(COLLECTION_ROOMS[0].slug);

  let reduceMotion = false;
  const scrollToRoom = (slug) => {
    const target = document.getElementById(`room-${slug}`);
    if (!target) return;
    setActiveRoom(slug);
    if (reduceMotion) {
      target.scrollIntoView({ block: 'center' });
      return;
    }
    gsap.to(window, {
      duration: 0.9,
      ease: 'power3.inOut',
      scrollTo: { y: target, offsetY: 110 },
    });
  };

  zoneBtns.forEach((btn) => {
    const slug = btn.getAttribute('data-zone');
    cleanups.push(
      on(btn, 'mouseenter', () => setActiveRoom(slug)),
      on(btn, 'click', () => scrollToRoom(slug))
    );
  });

  Object.entries(zoneEls).forEach(([slug, group]) => {
    cleanups.push(
      on(group, 'mouseenter', () => setActiveRoom(slug)),
      on(group, 'click', () => scrollToRoom(slug))
    );
  });

  roomPlates.forEach((plate) => {
    const slug = plate.getAttribute('data-room');
    cleanups.push(
      on(plate, 'mouseenter', () => setActiveRoom(slug)),
      on(plate, 'focus', () => setActiveRoom(slug))
    );
  });

  const mm = gsap.matchMedia();
  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      allowMotion: '(prefers-reduced-motion: no-preference)',
    },
    (context) => {
      reduceMotion = context.conditions.reduceMotion;

      roomPlates.forEach((plate) => {
        const slug = plate.getAttribute('data-room');
        ScrollTrigger.create({
          trigger: plate,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveRoom(slug),
          onEnterBack: () => setActiveRoom(slug),
        });
      });

      if (reduceMotion) return;

      gsap.set(wallEls, {
        scaleX: (_, el) => (Number(el.getAttribute('width')) >= Number(el.getAttribute('height')) ? 0 : 1),
        scaleY: (_, el) => (Number(el.getAttribute('width')) >= Number(el.getAttribute('height')) ? 1 : 0),
        transformOrigin: 'left top',
      });

      gsap.to(wallEls, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.05,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });
    }
  );

  cleanups.push(() => mm.revert());
  return () => cleanups.forEach((fn) => fn());
}
