/**
 * Yankee Furniture — Contact S3–S4 (13-contact.md)
 * The details grid (strict two columns, dl semantics) and the greyscale
 * map plate — the place is part of the brand.
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { SITE_CONFIG } from '@data/site-config.js';

/**
 * Mounts S3 (details) and S4 (map plate).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initDetails(parent) {
  const { contact } = SITE_CONFIG;

  const rows = [
    ['VISIT', contact.addressLines.join(' · '), '/gallery/showroom/'],
    ['EMAIL', contact.email, `mailto:${contact.email}`],
    ['PHONE', contact.phoneDisplay, contact.phoneHref],
    ['WHATSAPP', contact.whatsappDisplay, contact.whatsappHref],
    ['HOURS', contact.hours, null],
    ['RESPONSE', 'Usually within one working day.', null],
  ].map(([label, value, href]) =>
    createElement('div', { class: 'yf-visitor__row' }, [
      createElement('dt', { class: 'yf-visitor__label' }, [label]),
      createElement('dd', { class: 'yf-visitor__value' }, [
        href
          ? createElement('a', { href, class: 'yf-details__link' }, [value])
          : createElement('span', {}, [value]),
      ]),
    ])
  );

  const detailsSection = createElement(
    'section',
    { class: 'yf-room yf-details', 'aria-label': 'The details' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE DETAILS · THE FRONT DESK RECORD']),
        createElement('dl', { class: 'yf-details__grid' }, rows),
      ]),
    ]
  );
  parent.appendChild(detailsSection);

  /* ---------- S4 — the map plate ---------- */
  const mapSvg = `
    <svg viewBox="0 0 640 360" class="yf-map__svg" role="img" aria-label="Street plate: the showroom on Egbu Road, Owerri">
      <rect x="0" y="0" width="640" height="360" fill="#141417"/>
      <g stroke="#2A2A32" stroke-width="10" fill="none">
        <path d="M0 210 L640 175"/>
        <path d="M180 0 L230 360"/>
        <path d="M430 0 L395 360"/>
        <path d="M0 60 L640 40"/>
      </g>
      <g stroke="#2A2A32" stroke-width="4" fill="none">
        <path d="M0 300 L640 280"/>
        <path d="M560 0 L545 360"/>
      </g>
      <rect x="250" y="140" width="120" height="70" fill="#E8A07A" opacity="0.16"/>
      <rect x="250" y="140" width="120" height="70" fill="none" stroke="#E8A07A" stroke-width="2"/>
      <circle cx="310" cy="175" r="7" fill="#E8A07A"/>
      <text x="310" y="122" text-anchor="middle" font-family="Syne, sans-serif" font-size="15" letter-spacing="3" fill="#E8A07A">YANKEE · EGBU ROAD</text>
      <text x="30" y="345" font-family="Syne, sans-serif" font-size="12" letter-spacing="3" fill="#B9B9C4">OWERRI · IMO STATE · NG</text>
    </svg>`;

  const mapPlate = createElement('div', { class: 'yf-map' }, [
    createElement('div', { class: 'yf-map__inner', innerHTML: mapSvg }),
    createElement(
      'a',
      {
        href: 'https://www.google.com/maps/search/?api=1&query=Egbu+Road+Owerri',
        class: 'yf-enquire__primary yf-map__go',
        target: '_blank',
        rel: 'noopener',
      },
      ['Get directions →']
    ),
  ]);

  const mapSection = createElement(
    'section',
    { class: 'yf-room yf-mapsection', 'aria-label': 'The map plate' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['THE MAP · THE PLACE IS PART OF THE BRAND']),
        mapPlate,
      ]),
    ]
  );
  parent.appendChild(mapSection);

  withMotionGuard(
    () => {
      [detailsSection, mapSection].forEach((section) => {
        gsap.from(section.querySelector('.container-shell'), {
          autoAlpha: 0,
          y: 22,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 82%', once: true },
        });
      });
    },
    () => {}
  );

  return () => {};
}
