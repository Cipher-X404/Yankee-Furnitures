/**
 * Yankee Furniture — Contact (13 — "The House Book")
 *
 * The closing sheet of the house: a visitor's ledger at 24 Egbu Road.
 * Every other page is drawn as a sheet — the About cover sheet, the
 * Gallery contact sheet, the Projects register — so Contact is the book
 * those sheets belong to. The visitor signs it.
 *
 *   S0 Threshold — title over two overlapping plates (showroom + a Salon
 *      painting), the live Owerri desk line, and the three direct lines
 *      (call / WhatsApp / email) set as register entries at the choice.
 *   S1 The Book — one paper page: choose the reason as a ledger index,
 *      then write the entry on ruled lines. The ?intent&about&from
 *      prefill, silver validation and the mailto/WhatsApp handoff from
 *      the old console are preserved; the stamp now reads ENTERED.
 *   S2 The Week & The Sightline — the desk week as a ledger (today's row
 *      marked in Owerri time) beside the site plan of Plot 24.
 *   S3 After You Sign — what happens to an entry, in unequal rows.
 *   S4 Walk In — the closing plate: or simply come to Egbu Road.
 *
 * Scroll choreography is the site-wide Measured Reveal (data-reveal
 * attributes in S0/S4, auto grammar elsewhere) — this component only
 * animates the clock, the plan drawing and the stamp.
 */

import { createElement, on, qs, qsa } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { announce } from '@utils/accessibility.js';
import { parseEnquiryContext } from '@utils/enquiry-context.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { ARTWORKS } from '@data/artworks.js';
import { roomImg, framedArt } from '@components/collection-worlds/shared.js';

const OWERRI_TZ = 'Africa/Lagos';
const OPEN_HOUR = 9;
const CLOSE_HOUR = 18;

const REASONS = [
  {
    id: 'piece',
    intent: 'piece',
    label: 'A piece of furniture',
    hint: 'Sofas, tables, editions',
    prompt: 'About a piece, then.',
    placeholder: 'Which piece has caught your eye — or the room it should live in…',
  },
  {
    id: 'portrait',
    intent: 'piece',
    label: 'A painting or portrait',
    hint: 'Salon works & commissions',
    prompt: 'A painting or portrait, painted from your photographs.',
    placeholder: 'Whose portrait, and which photographs would paint it from…',
  },
  {
    id: 'room',
    intent: 'room',
    label: 'A room',
    hint: 'Interior design studio',
    prompt: 'A room, then — tell us about the space.',
    placeholder: 'The room, its size, and how you live in it now…',
  },
  {
    id: 'visit',
    intent: 'visit',
    label: 'A visit',
    hint: '24 Egbu Road, Owerri',
    prompt: 'A visit to the showroom.',
    placeholder: 'When suits you — and what would you like to see while you are here…',
  },
  {
    id: 'else',
    intent: 'else',
    label: 'Something else',
    hint: 'Whatever is on your mind',
    prompt: 'Whatever it is, the desk is listening.',
    placeholder: 'Write it the way you would say it at the desk…',
  },
];

const WEEK = [
  { day: 'Monday', short: 'Mon', hours: '09:00 – 18:00' },
  { day: 'Tuesday', short: 'Tue', hours: '09:00 – 18:00' },
  { day: 'Wednesday', short: 'Wed', hours: '09:00 – 18:00' },
  { day: 'Thursday', short: 'Thu', hours: '09:00 – 18:00' },
  { day: 'Friday', short: 'Fri', hours: '09:00 – 18:00' },
  { day: 'Saturday', short: 'Sat', hours: '09:00 – 18:00' },
  { day: 'Sunday', short: 'Sun', hours: 'Closed — the desk rests' },
];

/** Reads the Owerri wall clock (Africa/Lagos, WAT UTC+1). */
function owerriNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: OWERRI_TZ,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const read = (type) => parts.find((part) => part.type === type)?.value ?? '';
  return {
    weekday: read('weekday'),
    hour: Number(read('hour')) % 24,
    minute: read('minute'),
    second: read('second'),
  };
}

function deskIsOpen() {
  const now = owerriNow();
  return now.weekday !== 'Sun' && now.hour >= OPEN_HOUR && now.hour < CLOSE_HOUR;
}

const SITE_PLAN_SVG = `
  <svg viewBox="0 0 720 440" class="hb-plan__svg" role="img" aria-label="Site plan: the showroom on Egbu Road, Owerri">
    <defs>
      <pattern id="hb-siteplan-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#b4552d" stroke-opacity="0.55" stroke-width="1"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="720" height="440" fill="#f7f3ee"/>
    <rect data-draw class="hb-plan__plot" x="28" y="28" width="664" height="384"
      fill="none" stroke="#0d0d0f" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="7 7"/>
    <path data-draw class="hb-plan__road" d="M0 300 L720 262" stroke="#0d0d0f" stroke-opacity="0.34" stroke-width="1.5" fill="none"/>
    <path data-draw class="hb-plan__road" d="M0 316 L720 278" stroke="#0d0d0f" stroke-opacity="0.34" stroke-width="1.5" fill="none"/>
    <path data-draw class="hb-plan__road" d="M540 28 L512 412" stroke="#0d0d0f" stroke-opacity="0.22" stroke-width="1.5" fill="none"/>
    <path data-draw class="hb-plan__road" d="M554 28 L526 412" stroke="#0d0d0f" stroke-opacity="0.22" stroke-width="1.5" fill="none"/>
    <rect x="160" y="96" width="240" height="150" fill="#b4552d" fill-opacity="0.1"/>
    <rect x="160" y="96" width="240" height="150" fill="url(#hb-siteplan-hatch)" stroke="#b4552d" stroke-width="2"/>
    <circle class="hb-plan__dot" cx="280" cy="171" r="6" fill="#b4552d"/>
    <line x1="280" y1="171" x2="280" y2="304" stroke="#b4552d" stroke-width="1" stroke-opacity="0.55"/>
    <g transform="translate(662,86)">
      <circle r="20" fill="none" stroke="#0d0d0f" stroke-opacity="0.25" stroke-width="1"/>
      <path d="M0 -14 L6 6 L0 2 L-6 6 Z" fill="#0d0d0f" fill-opacity="0.65"/>
      <text x="0" y="35" text-anchor="middle" font-family="Syne, sans-serif" font-size="11" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.6">N</text>
    </g>
    <g transform="translate(48,382)">
      <rect x="0" y="0" width="60" height="6" fill="#0d0d0f" fill-opacity="0.7"/>
      <rect x="60" y="0" width="60" height="6" fill="none" stroke="#0d0d0f" stroke-opacity="0.5" stroke-width="1"/>
      <text x="0" y="23" font-family="Syne, sans-serif" font-size="10" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.55">0</text>
      <text x="120" y="23" text-anchor="end" font-family="Syne, sans-serif" font-size="10" letter-spacing="2" fill="#0d0d0f" fill-opacity="0.55">40 M</text>
    </g>
    <text x="280" y="80" text-anchor="middle" font-family="Syne, sans-serif" font-size="12" letter-spacing="3" fill="#0d0d0f" fill-opacity="0.7">SHOWROOM</text>
    <text x="280" y="266" text-anchor="middle" font-family="Syne, sans-serif" font-size="11" letter-spacing="3" fill="#b4552d">YANKEE · PLOT 24</text>
    <text x="366" y="356" font-family="Syne, sans-serif" font-size="12" letter-spacing="4" fill="#0d0d0f" fill-opacity="0.5">EGBU ROAD</text>
    <text x="28" y="48" font-family="ui-monospace, monospace" font-size="10" letter-spacing="1" fill="#0d0d0f" fill-opacity="0.45">5°29'14"N 7°02'03"E</text>
  </svg>`;

/**
 * Mounts the whole House Book page.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initHouseBook(parent) {
  const { contact } = SITE_CONFIG;
  const context = parseEnquiryContext(window.location.search);
  const offs = [];
  const timers = [];

  /* ================= S0 · The Threshold ================= */

  const clockTime = createElement('time', { class: 'hb-desk__time' }, ['--:--:--']);
  const clockState = createElement('span', { class: 'hb-desk__state' }, ['—']);
  const deskChip = createElement('div', { class: 'hb-desk', 'data-state': 'closed' }, [
    createElement('span', { class: 'hb-desk__dot', 'aria-hidden': 'true' }),
    clockState,
    createElement('span', { class: 'hb-desk__sep', 'aria-hidden': 'true' }, ['·']),
    clockTime,
    createElement('span', { class: 'hb-desk__hours' }, ['OWERRI · MON–SAT 09:00–18:00']),
  ]);

  const directLines = [
    {
      name: 'Call the desk',
      value: contact.phoneDisplay,
      sub: 'A person answers in the hours above',
      href: contact.phoneHref,
      icon: 'ri-phone-line',
    },
    {
      name: 'WhatsApp the desk',
      value: contact.whatsappDisplay,
      sub: 'Reference photographs & room sizes welcome',
      href: contact.whatsappHref,
      icon: 'ri-whatsapp-line',
      external: true,
    },
    {
      name: 'Write to the desk',
      value: contact.email,
      sub: 'Answered within one working day',
      href: `mailto:${contact.email}`,
      icon: 'ri-mail-line',
    },
  ].map((line, index) =>
    createElement(
      'a',
      {
        class: 'hb-line',
        href: line.href,
        ...(line.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        'aria-label': `${line.name}: ${line.value}`,
      },
      [
        createElement('span', { class: 'hb-line__idx', 'aria-hidden': 'true' }, [String(index + 1).padStart(2, '0')]),
        createElement('span', { class: 'hb-line__body' }, [
          createElement('span', { class: 'hb-line__name' }, [line.name]),
          createElement('span', { class: 'hb-line__sub' }, [line.sub]),
        ]),
        createElement('span', { class: 'hb-line__value' }, [line.value]),
        createElement('i', { class: `${line.icon} hb-line__icon`, 'aria-hidden': 'true' }),
      ]
    )
  );

  const regalArt = ARTWORKS.find((a) => a.id === 'portrait-regal');

  const threshold = createElement(
    'section',
    { class: 'hb-threshold', 'aria-label': 'Contact — sign the house book' },
    [
      createElement('div', { class: 'container-shell hb-threshold__grid' }, [
        createElement('div', { class: 'hb-threshold__copy' }, [
          createElement('p', { class: 'hb-eyebrow', 'data-reveal': 'rise' }, [
            'Sheet 13 · The House Book · 24 Egbu Road, Owerri',
          ]),
          createElement('h1', { class: 'hb-title', 'data-reveal': 'masked' }, [
            'Come in. ',
            createElement('em', { class: 'hb-title__accent' }, ['Sign the book.']),
          ]),
          createElement('p', { class: 'hb-lede', 'data-reveal': 'rise' }, [
            'Every piece, painting, portrait and room in this house began as an entry on this page. ' +
              'Choose a line below, or take a direct line to the desk — a real person reads every entry.',
          ]),
          deskChip,
          createElement('div', { class: 'hb-direct__list', 'aria-label': 'Direct lines to the desk' }, directLines),
          createElement('a', { href: '#the-book', class: 'hb-book-jump', 'data-reveal': 'rise' }, [
            'Open the book and write an entry',
            createElement('i', { class: 'ri-arrow-down-line', 'aria-hidden': 'true' }),
          ]),
        ]),
        createElement('div', { class: 'hb-threshold__plates' }, [
          createElement(
            'figure',
            { class: 'hb-plate hb-plate--room', 'data-reveal': 'clip' },
            [
              roomImg(
                '/images/rooms/living-hero.webp',
                'Warm showroom lounge with velvet sofas and framed artwork at Yankee Furnitures, Owerri',
                'hb-plate__img',
                { sizes: '(min-width: 64rem) 44vw, 92vw', loading: 'eager' }
              ),
              createElement('figcaption', { class: 'hb-plate__cap' }, [
                'The showroom · 24 Egbu Road',
              ]),
            ]
          ),
          regalArt
            ? createElement('div', { class: 'hb-plate hb-plate--art', 'data-reveal': 'clip' }, [
                framedArt(regalArt),
                createElement('p', { class: 'hb-plate__cap hb-plate__cap--art' }, [
                  `${regalArt.title} · ${regalArt.medium}`,
                ]),
              ])
            : null,
        ].filter(Boolean)),
      ]),
    ]
  );
  parent.appendChild(threshold);

  /* ================= S1 · The Book (reasons + entry) ================= */

  const radios = REASONS.map((reason, index) => {
    const input = createElement('input', {
      type: 'radio',
      name: 'reason',
      value: reason.id,
      class: 'hb-reason__radio',
      id: `hb-reason-${reason.id}`,
    });
    const label = createElement('label', { class: 'hb-reason', for: `hb-reason-${reason.id}` }, [
      input,
      createElement('span', { class: 'hb-reason__idx' }, [String(index + 1).padStart(2, '0')]),
      createElement('span', { class: 'hb-reason__label' }, [reason.label]),
      createElement('span', { class: 'hb-reason__hint' }, [reason.hint]),
      createElement('span', { class: 'hb-reason__tick', 'aria-hidden': 'true' }),
    ]);
    return { reason, input, label };
  });

  const reasonFieldset = createElement('fieldset', { class: 'hb-reasons' }, [
    createElement('legend', { class: 'hb-reasons__legend' }, ['What is this entry about?']),
    ...radios.map((entry) => entry.label),
  ]);

  function field({ name, label, type = 'text', required = false, rows = 0, hint, autocomplete, placeholder }) {
    const error = createElement('p', { class: 'hb-field__error', id: `hb-err-${name}`, hidden: true }, []);
    const attrs = {
      id: `hb-note-${name}`,
      name,
      class: 'hb-field__input',
      'aria-describedby': `hb-err-${name}`,
      ...(required ? { required: true } : {}),
      ...(autocomplete ? { autocomplete } : {}),
      ...(placeholder ? { placeholder } : {}),
    };
    const input =
      rows > 0
        ? createElement('textarea', { ...attrs, rows: String(rows) }, [])
        : createElement('input', { ...attrs, type }, []);
    const node = createElement('div', { class: 'hb-field' }, [
      createElement('label', { class: 'hb-field__label', for: `hb-note-${name}` }, [label]),
      input,
      hint ? createElement('p', { class: 'hb-field__hint' }, [hint]) : null,
      error,
    ].filter(Boolean));
    return { name, input, node, error };
  }

  const nameField = field({
    name: 'name',
    label: 'Your name *',
    required: true,
    autocomplete: 'name',
    hint: 'So the desk knows whose entry it is.',
  });
  const emailField = field({
    name: 'email',
    label: 'Your email *',
    type: 'email',
    required: true,
    autocomplete: 'email',
    hint: 'The line the reply travels down.',
  });
  const phoneField = field({
    name: 'phone',
    label: 'Your phone · optional',
    type: 'tel',
    autocomplete: 'tel',
    hint: 'Only if you would rather talk than write.',
  });
  const messageField = field({
    name: 'message',
    label: 'The entry *',
    rows: 4,
    required: true,
    placeholder: REASONS[0].placeholder,
  });

  const promptLine = createElement('p', { class: 'hb-entry__prompt' }, [REASONS[0].prompt]);

  const readyEmailLink = createElement('a', { class: 'hb-ready__handoff' }, [
    'Send it by email again',
    createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
  ]);
  const readyWhatsappLink = createElement(
    'a',
    { class: 'hb-ready__handoff', target: '_blank', rel: 'noopener' },
    ['Or send it on WhatsApp', createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' })]
  );
  const againBtn = createElement('button', { type: 'button', class: 'hb-ready__again' }, [
    'Write another entry',
  ]);

  const ready = createElement('div', { class: 'hb-ready', hidden: true, tabindex: '-1' }, [
    createElement('p', { class: 'hb-ready__stamp' }, ['Entered in the book']),
    createElement('h2', { class: 'hb-ready__title' }, ['Your entry is on the wire.']),
    createElement('p', { class: 'hb-ready__line' }, [
      'Your mail app should now be open with the entry written and ready to send. ' +
        'A real person reads it — usually the designer or artist your entry is about.',
    ]),
    createElement('div', { class: 'hb-ready__handoffs' }, [readyEmailLink, readyWhatsappLink]),
    againBtn,
  ]);

  const form = createElement(
    'form',
    {
      class: 'hb-entry',
      action: `mailto:${contact.email}`,
      method: 'post',
      enctype: 'text/plain',
      novalidate: true,
    },
    [
      promptLine,
      nameField.node,
      emailField.node,
      phoneField.node,
      messageField.node,
      createElement('div', { class: 'hb-entry__foot' }, [
        createElement('button', { type: 'submit', class: 'hb-entry__send' }, [
          'Sign & send to the desk',
          createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
        ]),
        createElement('p', { class: 'hb-entry__note' }, [
          'Opens your mail app with the entry written — nothing is sent until you press send there.',
        ]),
      ]),
    ]
  );
  form.appendChild(ready);

  const bookSection = createElement(
    'section',
    { class: 'hb-book', id: 'the-book', 'aria-label': 'The house book — write an entry' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'hb-book__sheet' }, [
          createElement('header', { class: 'hb-book__head' }, [
            createElement('p', { class: 'hb-eyebrow hb-eyebrow--ink' }, ['The book · One page, ruled for you']),
            createElement('h2', { class: 'hb-book__title' }, ['Write your entry.']),
          ]),
          createElement('div', { class: 'hb-book__grid' }, [
            reasonFieldset,
            createElement('div', { class: 'hb-book__write' }, [
              createElement('p', { class: 'hb-book__write-label' }, ['The entry itself']),
              form,
            ]),
          ]),
        ]),
      ]),
    ]
  );
  parent.appendChild(bookSection);

  /* ================= S2 · The Week & the sightline ================= */

  const weekRows = WEEK.map((row) =>
    createElement('div', { class: 'hb-week__row', 'data-day': row.short }, [
      createElement('span', { class: 'hb-week__day' }, [row.day]),
      createElement('span', { class: 'hb-week__hours' }, [row.hours]),
      createElement('span', { class: 'hb-week__today' }, ['Today']),
    ])
  );

  const plan = createElement('figure', { class: 'hb-plan' }, [
    createElement('div', { class: 'hb-plan__plate', innerHTML: SITE_PLAN_SVG }),
    createElement('figcaption', { class: 'hb-plan__key' }, [
      'Plot 24 · Egbu Road · Owerri, Imo State · 5°29′14″N 7°02′03″E',
    ]),
  ]);

  const weekSection = createElement(
    'section',
    { class: 'hb-week', 'aria-label': 'The week at the desk, and where the house stands' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'hb-week__grid' }, [
          createElement('div', { class: 'hb-week__desk' }, [
            createElement('p', { class: 'hb-eyebrow' }, ['The week at the desk']),
            createElement('h2', { class: 'hb-week__title' }, ['When the desk is listening.']),
            createElement('div', { class: 'hb-week__rows', role: 'list', 'aria-label': 'Opening hours by day' }, weekRows),
            createElement('p', { class: 'hb-week__address' }, [
              createElement('strong', {}, ['The house — ']),
              `${contact.addressCopy}. Outside these hours an entry still lands safely and is read when the desk opens.`,
            ]),
            createElement('div', { class: 'hb-week__links' }, [
              createElement(
                'a',
                {
                  class: 'hb-text-link',
                  href: 'https://www.google.com/maps/search/?api=1&query=Egbu+Road+Owerri',
                  target: '_blank',
                  rel: 'noopener',
                },
                ['Open the plan in maps', createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' })]
              ),
              createElement('a', { class: 'hb-text-link', href: resolveRoute('/gallery/showroom/') }, [
                'Plan a showroom visit',
                createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
              ]),
            ]),
          ]),
          createElement('div', { class: 'hb-week__planwrap' }, [
            createElement('p', { class: 'hb-eyebrow' }, ['The sightline · Where the house stands']),
            plan,
          ]),
        ]),
      ]),
    ]
  );
  parent.appendChild(weekSection);

  /* ================= S3 · After you sign ================= */

  const nextSteps = [
    {
      num: '01',
      title: 'The desk reads it.',
      copy: 'Entries are read the same day they arrive during desk hours — by the manager, and passed at once to the designer or artist your entry is about.',
    },
    {
      num: '02',
      title: 'A person replies.',
      copy: 'Usually within one working day, on the email or phone line you left in the book. No ticket numbers, no queue — the person who would draw your room, or paint your portrait, writes back.',
    },
    {
      num: '03',
      title: 'You approve the next step.',
      copy: 'A sketch for a portrait, a measured drawing for a room, a framing choice for a painting, or a time to visit at 24 Egbu Road. Nothing is made, painted or charged until you have said yes to it.',
    },
  ].map((step) =>
    createElement('article', { class: 'hb-next__row' }, [
      createElement('span', { class: 'hb-next__num' }, [step.num]),
      createElement('h3', { class: 'hb-next__title' }, [step.title]),
      createElement('p', { class: 'hb-next__copy' }, [step.copy]),
    ])
  );

  const nextSection = createElement(
    'section',
    { class: 'hb-next', 'aria-label': 'After you sign — what happens next' },
    [
      createElement('div', { class: 'container-shell hb-next__grid' }, [
        createElement('div', {}, [
          createElement('p', { class: 'hb-eyebrow' }, ['After you sign']),
          createElement('h2', { class: 'hb-next__head' }, ['An entry is a promise kept in order.']),
        ]),
        createElement('div', { class: 'hb-next__rows' }, nextSteps),
      ]),
    ]
  );
  parent.appendChild(nextSection);

  /* ================= S4 · Walk in ================= */

  const walkIn = createElement(
    'section',
    { class: 'hb-walkin', 'aria-label': 'Or simply walk in' },
    [
      createElement('figure', { class: 'hb-walkin__plate', 'data-reveal': 'clip' }, [
        roomImg(
          '/images/rooms/dining-ceremony.webp',
          'A dining room set for a ceremony, warm timber and soft evening light',
          'hb-walkin__img',
          { sizes: '100vw' }
        ),
      ]),
      createElement('div', { class: 'container-shell hb-walkin__quote-wrap' }, [
        createElement('div', { class: 'hb-walkin__quote', 'data-reveal': 'rise' }, [
          createElement('p', { class: 'hb-eyebrow hb-eyebrow--ink' }, ['No entry required']),
          createElement('h2', { class: 'hb-walkin__title' }, ['Or simply walk in.']),
          createElement('p', { class: 'hb-walkin__copy' }, [
            `${contact.addressCopy} · ${contact.hours}. The showroom rooms are dressed to be walked through slowly — paintings on the Salon wall, timber under good light.`,
          ]),
          createElement('div', { class: 'hb-walkin__ctas' }, [
            createElement('a', { href: contact.phoneHref, class: 'hb-btn hb-btn--ink' }, [
              'Call before you come',
              createElement('i', { class: 'ri-phone-line', 'aria-hidden': 'true' }),
            ]),
            createElement('a', { href: resolveRoute('/gallery/showroom/'), class: 'hb-btn hb-btn--text' }, [
              'See the showroom first',
              createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
            ]),
          ]),
        ]),
      ]),
    ]
  );
  parent.appendChild(walkIn);

  /* ---------- Live desk clock & week ---------- */
  const weekRowEls = qsa('.hb-week__row', weekSection);

  function paintDesk() {
    const now = owerriNow();
    const open = deskIsOpen();
    const stamp = `${String(now.hour).padStart(2, '0')}:${now.minute}:${now.second}`;
    clockTime.textContent = stamp;
    clockTime.setAttribute('datetime', `T${stamp}`);
    clockState.textContent = open ? 'Open now' : 'Closed';
    deskChip.dataset.state = open ? 'open' : 'closed';
    clockState.classList.toggle('is-open', open);
    weekRowEls.forEach((row) => row.classList.toggle('is-today', row.dataset.day === now.weekday));
  }

  paintDesk();
  timers.push(window.setInterval(paintDesk, 1000));
  offs.push(
    on(document, 'visibilitychange', () => {
      if (document.visibilityState === 'visible') paintDesk();
    })
  );

  /* ---------- Reason machinery ---------- */
  function currentReason() {
    return REASONS.find((r) => r.id === radios.find((entry) => entry.input.checked)?.reason.id) || REASONS[0];
  }

  function syncReason(animate = true) {
    const reason = currentReason();
    radios.forEach((entry) => entry.label.classList.toggle('is-checked', entry.input.checked));
    promptLine.textContent = reason.prompt;
    messageField.input.placeholder = reason.placeholder;
    if (animate && !prefersReducedMotion()) {
      gsap.fromTo(
        promptLine,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', overwrite: true }
      );
    }
    return reason;
  }

  radios.forEach((entry) => {
    offs.push(
      on(entry.input, 'change', () => {
        const reason = syncReason();
        announce(`Entry reason: ${reason.label}.`);
      })
    );
  });

  /* ---------- Prefill from ?intent&about&from ---------- */
  (function applyPrefill() {
    let chosen = REASONS[0];
    if (context.intent || context.about) {
      const aboutText = (context.about || '').toLowerCase();
      if (context.intent === 'room') chosen = REASONS.find((r) => r.id === 'room');
      else if (context.intent === 'visit') chosen = REASONS.find((r) => r.id === 'visit');
      else if (aboutText.includes('portrait') || aboutText.includes('painting')) {
        chosen = REASONS.find((r) => r.id === 'portrait');
      } else if (context.intent === 'piece') chosen = REASONS.find((r) => r.id === 'piece');
      else if (context.intent === 'else') chosen = REASONS.find((r) => r.id === 'else');

      if (context.about) {
        messageField.input.value =
          chosen.id === 'room'
            ? `I'd like to talk about a room — starting from ${context.about}.`
            : chosen.id === 'visit'
              ? `I'd like to visit the showroom and see ${context.about}.`
              : chosen.id === 'portrait'
                ? `I'd like to enquire about ${context.about}.`
                : `I'd like to enquire about ${context.about}.`;
      } else if (chosen.id === 'visit') {
        messageField.input.value = "I'd like to visit the showroom. When is a good time?";
      } else if (chosen.id === 'room') {
        messageField.input.value = "I'd like to talk about a room — where do we start?";
      }
    }
    const match = radios.find((entry) => entry.reason.id === chosen.id) || radios[0];
    match.input.checked = true;
    syncReason(false);
  })();

  /* ---------- Validation (silver, never red) ---------- */
  const required = [
    { ...nameField, error: 'We need your name to sign the entry.', test: (v) => v.trim().length > 0 },
    { ...emailField, error: 'We need your email to write back.', test: (v) => /.+@.+\..+/.test(v) },
    {
      ...messageField,
      error: 'The entry needs a few words before it can be sent.',
      test: (v) => v.trim().length > 0,
    },
  ];

  function validateField(entry) {
    const ok = entry.test(entry.input.value);
    entry.input.classList.toggle('is-invalid', !ok);
    entry.input.setAttribute('aria-invalid', String(!ok));
    const errorEl = qs(`#hb-err-${entry.input.name}`, entry.node);
    errorEl.hidden = ok;
    if (!ok) errorEl.textContent = entry.error;
    return ok;
  }

  required.forEach((entry) => {
    offs.push(on(entry.input, 'blur', () => validateField(entry)));
    offs.push(
      on(entry.input, 'input', () => {
        if (entry.input.classList.contains('is-invalid')) validateField(entry);
      })
    );
  });

  let readyFocusTimer = 0;

  offs.push(
    on(form, 'submit', (event) => {
      event.preventDefault();
      const allOk = required.map(validateField).every(Boolean);
      if (!allOk) {
        required.find((entry) => entry.input.classList.contains('is-invalid'))?.input.focus();
        return;
      }

      const reason = currentReason();
      const noteText = [
        `Name: ${nameField.input.value}`,
        `Email: ${emailField.input.value}`,
        phoneField.input.value ? `Phone: ${phoneField.input.value}` : null,
        `Entry: ${reason.label}${context.about ? ` — ${context.about}` : ''}`,
        '',
        messageField.input.value,
      ]
        .filter(Boolean)
        .join('\n');
      const subject = `House book entry — ${reason.label.toLowerCase()} — ${nameField.input.value}`;

      const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(noteText)}`;
      readyEmailLink.href = mailtoHref;
      readyWhatsappLink.href = `${contact.whatsappHref}?text=${encodeURIComponent(
        `${subject}\n\n${noteText}`
      )}`;

      const handOff = document.createElement('a');
      handOff.href = mailtoHref;
      handOff.target = '_blank';
      handOff.rel = 'noopener';
      document.body.append(handOff);
      handOff.click();
      handOff.remove();

      // Swap the entry for its receipt: fields stay in the DOM (hidden),
      // the stamp lands like ink hitting the page.
      qsa(':scope > *:not(.hb-ready)', form).forEach((el) => {
        el.hidden = true;
      });
      ready.hidden = false;
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          ready.querySelector('.hb-ready__stamp'),
          { scale: 1.6, autoAlpha: 0, rotate: -8 },
          { scale: 1, autoAlpha: 1, rotate: -2, duration: 0.55, ease: 'power3.out' }
        );
        gsap.fromTo(
          ready.querySelectorAll(':scope > *:not(.hb-ready__stamp)'),
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.18, ease: 'power3.out', stagger: 0.07 }
        );
      }
      readyFocusTimer = window.setTimeout(() => ready.focus(), 60);
      announce('Your entry is on the wire. It has been handed to your mail app.');
    })
  );

  offs.push(
    on(againBtn, 'click', () => {
      ready.hidden = true;
      qsa(':scope > *:not(.hb-ready)', form).forEach((el) => {
        el.hidden = false;
      });
      form.reset();
      required.forEach((entry) => {
        entry.input.classList.remove('is-invalid');
        entry.input.removeAttribute('aria-invalid');
        const errorEl = qs(`#hb-err-${entry.input.name}`, entry.node);
        if (errorEl) errorEl.hidden = true;
      });
      const match = radios.find((entry) => entry.reason.id === currentReason().id) || radios[0];
      match.input.checked = true;
      syncReason(false);
      nameField.input.focus();
    })
  );

  /* ---------- Site-plan drawing ---------- */
  withMotionGuard(
    () => {
      const drawn = qsa('[data-draw]', plan);
      drawn.forEach((path) => {
        const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 600;
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });
      gsap.to(drawn, {
        strokeDashoffset: 0,
        duration: 1.4,
        ease: 'power2.inOut',
        stagger: 0.12,
        scrollTrigger: { trigger: plan, start: 'top 82%', once: true },
      });
    },
    () => {}
  );

  return () => {
    offs.forEach((off) => off());
    timers.forEach((id) => window.clearInterval(id));
    window.clearTimeout(readyFocusTimer);
  };
}
