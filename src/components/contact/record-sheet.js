/**
 * Yankee Furniture — Contact S3 (13 — "The Switchboard")
 * The record sheet: the desk's details set as an architectural title block, and
 * the showroom redrawn as a site plan — one sheet of paper pinned to the dark
 * wall, closing the page the way the About page opens.
 */

import { createElement, qs, qsa } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { SITE_CONFIG } from '@data/site-config.js';

const SITE_PLAN_SVG = `
  <svg viewBox="0 0 720 440" class="yf-siteplan__svg" role="img" aria-label="Site plan: the showroom on Egbu Road, Owerri">
    <defs>
      <pattern id="yf-siteplan-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#e8a07a" stroke-opacity="0.55" stroke-width="1"/>
      </pattern>
    </defs>

    <rect x="0" y="0" width="720" height="440" fill="#f7f3ee"/>

    <!-- plot boundary -->
    <rect data-draw class="yf-siteplan__plot" x="28" y="28" width="664" height="384"
      fill="none" stroke="#0d0d0f" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="7 7"/>

    <!-- Egbu Road + side street -->
    <path data-draw class="yf-siteplan__road" d="M0 300 L720 262" stroke="#0d0d0f" stroke-opacity="0.34" stroke-width="1.5" fill="none"/>
    <path data-draw class="yf-siteplan__road" d="M0 316 L720 278" stroke="#0d0d0f" stroke-opacity="0.34" stroke-width="1.5" fill="none"/>
    <path data-draw class="yf-siteplan__road" d="M540 28 L512 412" stroke="#0d0d0f" stroke-opacity="0.22" stroke-width="1.5" fill="none"/>
    <path data-draw class="yf-siteplan__road" d="M554 28 L526 412" stroke="#0d0d0f" stroke-opacity="0.22" stroke-width="1.5" fill="none"/>

    <!-- the showroom block -->
    <rect x="160" y="96" width="240" height="150" fill="#e8a07a" fill-opacity="0.1"/>
    <rect x="160" y="96" width="240" height="150" fill="url(#yf-siteplan-hatch)" stroke="#e8a07a" stroke-width="2"/>
    <circle class="yf-siteplan__dot" cx="280" cy="171" r="6" fill="#e8a07a"/>
    <line x1="280" y1="171" x2="280" y2="304" stroke="#e8a07a" stroke-width="1" stroke-opacity="0.55"/>

    <!-- north arrow -->
    <g transform="translate(662,86)">
      <circle r="20" fill="none" stroke="#0d0d0f" stroke-opacity="0.25" stroke-width="1"/>
      <path d="M0 -14 L6 6 L0 2 L-6 6 Z" fill="#0d0d0f" fill-opacity="0.65"/>
      <text x="0" y="35" text-anchor="middle" font-family="Syne, sans-serif" font-size="11" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.6">N</text>
    </g>

    <!-- scale bar -->
    <g transform="translate(48,382)">
      <rect x="0" y="0" width="60" height="6" fill="#0d0d0f" fill-opacity="0.7"/>
      <rect x="60" y="0" width="60" height="6" fill="none" stroke="#0d0d0f" stroke-opacity="0.5" stroke-width="1"/>
      <text x="0" y="23" font-family="Syne, sans-serif" font-size="10" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.55">0</text>
      <text x="120" y="23" text-anchor="end" font-family="Syne, sans-serif" font-size="10" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.55">40 M</text>
    </g>

    <!-- labels -->
    <text x="280" y="80" text-anchor="middle" font-family="Syne, sans-serif" font-size="12" letter-spacing="3" fill="#0d0d0f" fill-opacity="0.7">SHOWROOM</text>
    <text x="280" y="266" text-anchor="middle" font-family="Syne, sans-serif" font-size="11" letter-spacing="3" fill="#e8a07a">YANKEE · PLOT 24</text>
    <text x="366" y="356" font-family="Syne, sans-serif" font-size="12" letter-spacing="4" fill="#0d0d0f" fill-opacity="0.5">EGBU ROAD</text>
    <text x="28" y="48" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1" fill="#0d0d0f" fill-opacity="0.45">5°29'14"N 7°02'03"E</text>
  </svg>`;

/**
 * Mounts S3 — the record sheet (title block + site plan).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initRecordSheet(parent) {
  const { contact } = SITE_CONFIG;

  const cells = [
    { label: 'VISIT', value: contact.addressCopy, href: resolveRoute('/gallery/showroom/') },
    { label: 'EMAIL', value: contact.email, href: `mailto:${contact.email}` },
    { label: 'PHONE', value: contact.phoneDisplay, href: contact.phoneHref },
    {
      label: 'WHATSAPP',
      value: contact.whatsappDisplay,
      href: contact.whatsappHref,
      external: true,
    },
    { label: 'HOURS', value: contact.hours },
    { label: 'REPLY', value: 'Usually within one working day.' },
  ].map((cell) =>
    createElement('div', { class: 'yf-record__cell' }, [
      createElement('dt', { class: 'yf-record__cell-label' }, [cell.label]),
      createElement('dd', { class: 'yf-record__cell-value' }, [
        cell.href
          ? createElement(
              'a',
              {
                class: 'yf-record__link',
                href: cell.href,
                ...(cell.external ? { target: '_blank', rel: 'noopener' } : {}),
              },
              [cell.value]
            )
          : createElement('span', {}, [cell.value]),
      ]),
    ])
  );

  const meta = [
    ['PROJECT', 'YANKEE FURNITURES & DESIGN LTD'],
    ['SHEET', '13 / 13'],
    ['SCALE', '1 : 1'],
    ['ISSUE', String(new Date().getFullYear())],
  ].map(([label, value]) =>
    createElement('div', { class: 'yf-record__meta-item' }, [
      createElement('span', { class: 'yf-record__meta-label' }, [label]),
      createElement('span', { class: 'yf-record__meta-value' }, [value]),
    ])
  );

  const plan = createElement('figure', { class: 'yf-siteplan' }, [
    createElement('div', { class: 'yf-siteplan__plate', innerHTML: SITE_PLAN_SVG }),
    createElement('figcaption', { class: 'yf-siteplan__key' }, [
      'PLOT 24 · EGBU ROAD · OWERRI, IMO STATE · NIGERIA',
    ]),
  ]);

  const sheet = createElement('div', { class: 'yf-record__sheet' }, [
    createElement('header', { class: 'yf-record__head' }, [
      createElement('p', { class: 'yf-eyebrow' }, ['THE RECORD · SHEET 13 OF 13']),
      createElement('h2', { class: 'yf-record__title' }, ['Everything the desk is made of.']),
      createElement('p', { class: 'yf-record__body' }, [
        'The showroom keeps the hours below. Outside them the line still takes a note — ' +
        'it simply waits at the desk until morning.',
      ]),
    ]),
    createElement('div', { class: 'yf-record__block' }, [
      createElement('dl', { class: 'yf-record__cells' }, cells),
      createElement('div', { class: 'yf-record__meta' }, meta),
    ]),
    createElement('div', { class: 'yf-record__plan' }, [
      createElement('p', { class: 'yf-eyebrow' }, ['THE SITE PLAN · WHERE THE HOUSE STANDS']),
      plan,
      createElement(
        'a',
        {
          class: 'yf-siteplan__go',
          href: 'https://www.google.com/maps/search/?api=1&query=Egbu+Road+Owerri',
          target: '_blank',
          rel: 'noopener',
        },
        [
          'Open the plan in maps',
          createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' }),
        ]
      ),
    ]),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-room--light yf-record', 'aria-label': 'The record sheet' },
    [createElement('div', { class: 'container-shell' }, [sheet])]
  );
  parent.appendChild(section);

  withMotionGuard(
    () => {
      const drawn = qsa('[data-draw]', section);
      drawn.forEach((path) => {
        const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 600;
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });

      gsap.set(qs('.yf-record__head', section), { autoAlpha: 0, y: 20 });
      gsap.set(qsa('.yf-record__cell', section), { autoAlpha: 0, y: 18 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 74%',
            toggleActions: 'play none none reset',
          },
        })
        .to(qs('.yf-record__head', section), { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' })
        .to(
          qsa('.yf-record__cell', section),
          { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 },
          '-=0.6'
        )
        .to(
          drawn,
          { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.08 },
          '-=0.5'
        );

      gsap.from(qs('.yf-siteplan__plate', section), {
        autoAlpha: 0,
        y: 24,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: qs('.yf-siteplan', section),
          start: 'top 84%',
          toggleActions: 'play none none reset',
        },
      });
    },
    () => {}
  );

  return () => {};
}
