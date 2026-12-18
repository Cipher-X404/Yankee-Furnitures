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
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { announce } from '@utils/accessibility.js';
import { mountEditorialRows } from '@components/shared/editorial-rows.js';
import { COLLECTION_ROOMS } from '@data/rooms.js';
import { SITE_CONFIG } from '@data/site-config.js';

const ARRIVAL_ROWS = [
  {
    label: 'ARRIVE',
    title: 'Arrive',
    copy:
      'The showroom is on the ground floor of the workshop — past the timber racks, ' +
      'through the double doors.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1400&q=80',
    alt: 'The showroom entrance on Egbu Road',
  },
  {
    label: 'SIT',
    title: 'Sit',
    copy:
      'Sit in everything. Nothing here is precious — everything is made to be used.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80',
    alt: 'The showroom lounge with sofas and chairs to sit in',
  },
  {
    label: 'TALK',
    title: 'Talk',
    copy:
      'A designer will walk you through — materials, dimensions, delivery — or leave you ' +
      'to wander.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=80',
    alt: 'A designer and a visitor talking in the showroom',
  },
];

const ON_DISPLAY = [
  { slug: 'living-room', note: 'THE OWERRI SOFA · IN CLAY AND FOREST' },
  { slug: 'dining', note: 'THE GATHERING TABLE · EXTENDED TO 360CM' },
  { slug: 'accent-chairs', note: 'THE SOLOISTS · ALL THREE VOICES' },
  { slug: 'lighting', note: 'THE FIXTURES · LIT FROM DUSK' },
  { slug: 'decor', note: 'THE VIGNETTE SHELF · STYLED WEEKLY' },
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
      { href: resolveRoute(room.url), class: 'yf-display__row', 'data-threshold-link': 'true' },
      [
        createElement('span', { class: 'yf-display__name' }, [room.name.toUpperCase()]),
        createElement('span', { class: 'yf-display__note' }, [item.note]),
        createElement('span', { class: 'yf-display__go' }, ['→']),
      ]
    );
  });

  const displaySection = createElement(
    'section',
    { class: 'yf-room yf-display', 'aria-label': 'What is on display' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['ON DISPLAY · THIS MONTH IN THE ROOMS']),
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
          { href: '/contact/?intent=visit&from=showroom', class: 'yf-visitor__copy' },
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
  const bookTitle = createElement('h2', { class: 'yf-enquire__title' }, ['The door is open.']);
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
              href: '/contact/?intent=visit&from=showroom',
              class: 'yf-enquire__primary',
            },
            ['Book a visit →']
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
        autoAlpha: 0,
        y: 22,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: displaySection, start: 'top 80%', once: true },
      });

      gsap.from(visitorCard, {
        autoAlpha: 0,
        y: 28,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: cardSection, start: 'top 80%', once: true },
      });

      const words = splitWordsToMasks(bookTitle);
      gsap.set(words, { yPercent: 110 });
      gsap.to(words, {
        yPercent: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: bookSection, start: 'top 78%', once: true },
      });
    },
    () => {}
  );

  return () => cleanups.forEach((fn) => fn());
}
