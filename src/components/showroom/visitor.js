/**
 * Yankee Furniture — Showroom S2–S5 (11-showroom.md)
 * The showroom page is an invitation to visit, not a digital showroom.
 * S2: three arrival rows (Arrive / Sit / Talk) — shared rows, scale hover.
 * S3: what's on display (room links + notes). S4: the visitor card (lifts,
 * copies the address, copper foil edge breathes). S5: the booking band.
 */

import { createElement, on } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { announce } from '@utils/accessibility.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { roomPriceHint } from '@utils/price-hints.js';

const ARRIVAL_ROWS = [
  {
    label: 'Arrive',
    title: 'Arrive',
    copy:
      'The showroom is on the ground floor of the workshop — past the timber racks, ' +
      'through the double doors.',
    image:
      '/images/rooms/dining-everyday.webp', alt: 'Solid light oak dining table with wooden benches and chairs in daylight',
  },
  {
    label: 'Sit',
    title: 'Sit',
    copy:
      'Sit in everything. Nothing here is precious — everything is made to be used.',
    image:
      '/images/rooms/living-boucle.webp', alt: 'Curved cream bouclé seating arranged in a calm minimalist room',
  },
  {
    label: 'Talk',
    title: 'Talk',
    copy:
      'A designer will walk you through — materials, dimensions, delivery — or leave you ' +
      'to wander.',
    image:
      '/images/rooms/living-alcove-portrait.webp', alt: 'Velvet sofa in a warm living room alcove with arched plaster niches',
  },
];

const ON_DISPLAY = [
  { slug: 'living-room', note: 'THE OWERRI SOFA · VELVET, STONE & TIMBER' },
  { slug: 'dining', note: 'THE GATHERING TABLE · EXTENDS FROM 240 TO 360CM' },
  { slug: 'accent-chairs', note: 'FOUR SOLOISTS · LEATHER, BOUCLÉ, RATTAN & VELVET' },
  { slug: 'lighting', note: 'FIVE FIXTURES · BRASS, OPAL GLASS & LINEN' },
  { slug: 'decor', note: 'THE OBJECT LIBRARY · STONE, BRASS & STONEWARE' },
  { slug: 'paintings', note: 'OIL ORIGINALS & COMMISSIONED PORTRAITS' },
  { slug: 'interior-design', note: 'BY CONSULTATION · PLANS, MILLWORK & FULL ROOMS' },
];

/**
 * Mounts S2–S5 of the showroom page.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initShowroom(parent) {
  const cleanups = [];

  /* ---------- S2 — the arrival rows ---------- */
  cleanups.push(
    mountEditorialRows(parent, {
      eyebrow: 'THE ARRIVAL · WHAT HAPPENS WHEN YOU COME',
      hover: 'scale',
      label: 'The arrival',
      rows: ARRIVAL_ROWS,
    })
  );

  /* ---------- S3 — on display ---------- */
  const displayLinks = ON_DISPLAY.map((item) => {
    const room = COLLECTION_ROOMS.find((r) => r.slug === item.slug);
    return createElement(
      'a',
      { href: resolveRoute(room.url), class: 'yf-display__row' },
      [
        createElement('span', { class: 'yf-display__name' }, [room.name.toUpperCase()]),
        createElement('span', { class: 'yf-display__note' }, [item.note]),
        createElement('span', { class: 'yf-display__price' }, [roomPriceHint(item.slug)]),
        createElement('span', { class: 'yf-display__go', 'aria-hidden': 'true' }, ['→']),
      ]
    );
  });

  const displaySection = createElement(
    'section',
    { class: 'yf-room yf-display', 'aria-label': 'What is on display' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['On display · This month in the rooms']),
        createElement('h2', { class: 'yf-ensemble__title' }, ['What’s on display.']),
        createElement('nav', { class: 'yf-display__list', 'aria-label': 'Rooms on display' }, displayLinks),
      ]),
    ]
  );
  parent.appendChild(displaySection);

  /* ---------- S4 — the visitor card ---------- */
  const { contact } = SITE_CONFIG;
  const copyStatus = createElement('span', { class: 'yf-visitor__status', 'aria-live': 'polite' }, []);
  const copyBtn = createElement(
    'button',
    { type: 'button', class: 'yf-visitor__copy' },
    ['COPY ADDRESS']
  );
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contact.addressCopy);
      copyStatus.textContent = 'Address copied.';
      announce('Address copied to clipboard.');
    } catch {
      copyStatus.textContent = contact.addressCopy;
    }
  });

  const detailRows = [
    ['ADDRESS', contact.addressLines.join(' · ')],
    ['HOURS', contact.hours],
    ['PHONE', contact.phoneDisplay],
    ['EMAIL', contact.email],
    ['WHATSAPP', contact.whatsappDisplay],
  ].map(([label, value]) =>
    createElement('div', { class: 'yf-visitor__row' }, [
      createElement('dt', { class: 'yf-visitor__label' }, [label]),
      createElement('dd', { class: 'yf-visitor__value' }, [value]),
    ])
  );

  const visitorCard = createElement('div', { class: 'yf-visitor' }, [
    createElement('span', { class: 'yf-visitor__foil', 'aria-hidden': 'true' }),
    createElement('div', { class: 'yf-visitor__inner' }, [
      createElement('p', { class: 'yf-eyebrow' }, ['THE VISITOR CARD · TAKE IT WITH YOU']),
      createElement('dl', { class: 'yf-visitor__grid' }, detailRows),
      createElement('div', { class: 'yf-visitor__actions' }, [
        copyBtn,
        copyStatus,
        createElement(
          'a',
          { href: resolveRoute('/contact/?intent=visit&from=showroom'), class: 'yf-visitor__copy' },
          ['BOOK A VISIT']
        ),
      ]),
    ]),
  ]);

  const cardSection = createElement(
    'section',
    { class: 'yf-room yf-cardsection', 'aria-label': 'The visitor card' },
    [createElement('div', { class: 'container-shell' }, [visitorCard])]
  );
  parent.appendChild(cardSection);

  /* ---------- S5 — the booking band ---------- */
  const bookTitle = createElement('h2', { class: 'yf-enquire__title' }, ['Sit in it before you bring it home.']);
  const bookSection = createElement(
    'section',
    { class: 'yf-enquire yf-room', 'aria-label': 'Book a visit' },
    [
      createElement('div', { class: 'yf-enquire__inner container-shell' }, [
        bookTitle,
        createElement('p', { class: 'yf-enquire__line' }, [
          'Walk in, or let us know you’re coming and we’ll put the kettle on — and pull ' +
          'together anything you want to see.',
        ]),
        createElement('div', { class: 'yf-enquire__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute('/contact/?intent=visit&from=showroom'),
              class: 'yf-enquire__primary',
            },
            ['Book a visit']
          ),
          createElement(
            'a',
            { href: resolveRoute('/gallery/completed-projects/'), class: 'yf-enquire__secondary' },
            ['Or see finished rooms first']
          ),
        ]),
      ]),
    ]
  );
  parent.appendChild(bookSection);

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.from(displaySection.querySelector('.yf-display__list'), {
        y: 18,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: displaySection, start: 'top 86%', once: true },
      });

      gsap.from(visitorCard, {
        y: 20,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: cardSection, start: 'top 86%', once: true },
      });
    },
    () => {}
  );

  return () => cleanups.forEach((fn) => fn());
}
