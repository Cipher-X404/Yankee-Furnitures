/**
 * Yankee Furniture — Contact S0–S1 (13 — "The Switchboard")
 * The page opens as the house's own switchboard: a threshold plate, then the
 * exchange — four lines into the building. Each line carries a live state read
 * from the Owerri wall clock (Mon–Sat, 09:00–18:00 WAT), and the whole row is
 * the patch: press a line and it connects.
 */

import { createElement, on, qsa } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { SITE_CONFIG } from '@data/site-config.js';

const OWERRI_TZ = 'Africa/Lagos';
const OPEN_HOUR = 9;
const CLOSE_HOUR = 18;

const { contact } = SITE_CONFIG;

const LINES = [
  {
    id: 'visit',
    name: 'VISIT',
    value: contact.addressCopy,
    href: resolveRoute('/gallery/showroom/'),
  },
  {
    id: 'email',
    name: 'EMAIL',
    value: contact.email,
    href: `mailto:${contact.email}`,
    always: true,
  },
  {
    id: 'phone',
    name: 'PHONE',
    value: contact.phoneDisplay,
    href: contact.phoneHref,
  },
  {
    id: 'whatsapp',
    name: 'WHATSAPP',
    value: contact.whatsappDisplay,
    href: contact.whatsappHref,
    external: true,
  },
];

const JACK_SVG = `
  <svg viewBox="0 0 40 40" class="yf-line__jack-svg" aria-hidden="true" focusable="false">
    <circle class="yf-line__jack-ring" cx="20" cy="20" r="18"/>
    <circle class="yf-line__jack-ring yf-line__jack-ring--inner" cx="20" cy="20" r="11.5"/>
    <circle class="yf-line__jack-core" cx="20" cy="20" r="4.5"/>
  </svg>`;

/** Reads the Owerri wall clock as { weekday, hour, minute, second }. */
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

/** The desk keeps Mon–Sat, 09:00–18:00 Owerri time; Sunday is dark. */
function deskIsOpen() {
  const now = owerriNow();
  return now.weekday !== 'Sun' && now.hour >= OPEN_HOUR && now.hour < CLOSE_HOUR;
}

/**
 * Mounts S0 (threshold + exchange plate) and S1 (the exchange — four lines).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initSwitchboard(parent) {
  const offs = [];
  const timers = [];

  /* ---------- S0 — the exchange plate ---------- */
  const dial = createElement('div', { class: 'yf-dial', 'aria-hidden': 'true' }, [
    createElement('span', { class: 'yf-dial__label' }, ['EXCHANGE · 24 EGBU ROAD']),
    createElement(
      'span',
      { class: 'yf-dial__jacks' },
      LINES.map((line) => createElement('span', { class: 'yf-dial__jack', 'data-dial': line.id }))
    ),
  ]);

  mountThreshold(parent, {
    eyebrow: '08 · CONTACT · THE SWITCHBOARD',
    headline: 'Four lines into the house.',
    body:
      'Every enquiry enters the building through the same switchboard — a letter, a ' +
      'call, a message or a knock on the showroom door. Patch into the line you need; ' +
      'a real person answers, usually the designer who would draw your room.',
    extra: dial,
    label: 'The switchboard',
  });

  /* ---------- S1 — the exchange ---------- */
  const clockTime = createElement('time', { class: 'yf-exchange__clock-time' }, ['--:--:--']);
  const clockState = createElement('span', { class: 'yf-exchange__clock-state' }, ['—']);

  const lines = LINES.map((line, index) => {
    const stateText = line.always ? 'ALWAYS ON' : '—';
    const state = createElement('span', { class: 'yf-line__state' }, [stateText]);
    const row = createElement(
      'a',
      {
        class: `yf-line${line.always ? ' yf-line--always' : ''}`,
        href: line.href,
        'data-line': line.id,
        ...(line.external ? { target: '_blank', rel: 'noopener' } : {}),
      },
      [
        createElement('span', { class: 'yf-line__index' }, [String(index + 1).padStart(2, '0')]),
        createElement('span', { class: 'yf-line__jack', innerHTML: JACK_SVG }),
        createElement('span', { class: 'yf-line__body' }, [
          createElement('span', { class: 'yf-line__name' }, [line.name]),
          createElement('span', { class: 'yf-line__value' }, [line.value]),
        ]),
        createElement('span', { class: 'yf-line__status' }, [
          createElement('span', { class: 'yf-line__led', 'aria-hidden': 'true' }),
          state,
        ]),
        createElement('span', { class: 'yf-line__patch' }, [
          createElement('span', { class: 'yf-line__patch-word' }, ['PATCH']),
          createElement('i', {
            class: line.external ? 'ri-arrow-right-up-line' : 'ri-arrow-right-line',
            'aria-hidden': 'true',
          }),
        ]),
      ]
    );
    return { line, row, state };
  });

  const panel = createElement('div', { class: 'yf-exchange__panel' }, [
    createElement('div', { class: 'yf-exchange__head' }, [
      createElement('span', { class: 'yf-exchange__title' }, ['THE SWITCHBOARD']),
      createElement('span', { class: 'yf-exchange__clock' }, [
        createElement('span', { class: 'yf-exchange__clock-label' }, ['OWERRI']),
        clockTime,
        clockState,
      ]),
    ]),
    createElement(
      'div',
      { class: 'yf-exchange__lines' },
      lines.map((entry) => entry.row)
    ),
    createElement('p', { class: 'yf-exchange__foot' }, [
      'Rather write it down? ',
      createElement('a', { class: 'yf-exchange__foot-link', href: '#the-console' }, [
        'Leave a note at the console',
      ]),
    ]),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-exchange', 'aria-label': 'The exchange — four lines' },
    [createElement('div', { class: 'container-shell' }, [panel])]
  );
  parent.appendChild(section);

  /* ---------- The live desk state ---------- */
  const statefulLines = lines.filter((entry) => !entry.line.always);
  const dialJacks = qsa('.yf-dial__jack', parent);

  function paintState({ animate = false } = {}) {
    const open = deskIsOpen();
    clockState.textContent = open ? 'OPEN NOW' : 'CLOSED';
    clockState.classList.toggle('is-open', open);
    panel.classList.toggle('is-open', open);

    statefulLines.forEach((entry) => {
      const next = open ? 'OPEN NOW' : 'CLOSED';
      if (entry.state.textContent === next) return;
      entry.state.textContent = next;
      entry.row.classList.toggle('is-open', open);
      if (animate && !prefersReducedMotion()) {
        gsap.fromTo(
          entry.state,
          { rotateX: -90, autoAlpha: 0 },
          { rotateX: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', transformPerspective: 600 }
        );
      }
    });

    const dialState = String(open ? 'open' : 'closed');
    if (dial.getAttribute('data-state') !== dialState) {
      dial.setAttribute('data-state', dialState);
      dialJacks.forEach((jack, index) => {
        window.setTimeout(() => jack.classList.toggle('is-lit', open), index * 120);
      });
    }
  }

  const tickClock = () => {
    const now = owerriNow();
    const stamp = `${now.hour.toString().padStart(2, '0')}:${now.minute}:${now.second}`;
    clockTime.textContent = stamp;
    clockTime.setAttribute('datetime', `T${stamp}`);
  };

  tickClock();
  paintState();
  timers.push(window.setInterval(tickClock, 1000));
  timers.push(window.setInterval(() => paintState({ animate: true }), 20000));

  // Keep the desk honest when the tab wakes from sleep.
  offs.push(
    on(document, 'visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        tickClock();
        paintState({ animate: true });
      }
    })
  );

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      const rows = lines.map((entry) => entry.row);
      gsap.set(rows, { autoAlpha: 0, y: 22 });
      gsap.set(
        statefulLines.map((entry) => entry.state),
        { rotateX: -90, transformPerspective: 600 }
      );
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            toggleActions: 'play none none reset',
          },
        })
        .to(rows, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09 })
        .to(
          statefulLines.map((entry) => entry.state),
          { rotateX: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 },
          '-=0.5'
        );
    },
    () => {}
  );

  return () => {
    offs.forEach((off) => off());
    timers.forEach((id) => window.clearInterval(id));
  };
}
