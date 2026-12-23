/**
 * Contact — The Switchboard Threshold & Four House Lines
 * Rebuilt threshold/hero only. Keeps the house's four lines read from
 * SITE_CONFIG.contact, Owerri (Africa/Lagos) Mon–Sat 09:00–18:00 live open/closed
 * state on a ticking exchange dial, and links to #the-console.
 * Console (#the-console), console.js, record-sheet.js and ?intent&about&from
 * prefill remain completely untouched. All timers & listeners are cleaned up.
 */

import { createElement, on } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { SITE_CONFIG } from '@data/site-config.js';

const OWERRI_TZ = 'Africa/Lagos';
const OPEN_HOUR = 9;
const CLOSE_HOUR = 18;

function buildLines() {
  const { contact } = SITE_CONFIG;
  return [
    {
      id: 'visit',
      name: 'Visit',
      label: 'LINE 01 · THE SHOWROOM DOOR',
      value: contact.addressLines.join(', '),
      sub: `Hours: ${contact.hours}`,
      href: resolveRoute('/gallery/showroom/'),
      linkLabel: 'View showroom & visit info',
      icon: 'ri-map-pin-line',
      always: false,
    },
    {
      id: 'phone',
      name: 'Phone',
      label: 'LINE 02 · SPEAK TO THE DESK',
      value: contact.phoneDisplay,
      sub: 'Answered Mon–Sat, 09:00–18:00 Owerri time',
      href: contact.phoneHref,
      linkLabel: `Call ${contact.phoneDisplay}`,
      icon: 'ri-phone-line',
      always: false,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      label: 'LINE 03 · QUICK MESSAGES',
      value: contact.whatsappDisplay,
      sub: 'Send reference photos, room sizes or questions',
      href: contact.whatsappHref,
      linkLabel: 'Open WhatsApp chat',
      external: true,
      icon: 'ri-whatsapp-line',
      always: false,
    },
    {
      id: 'email',
      name: 'Email',
      label: 'LINE 04 · WRITTEN ENQUIRIES',
      value: contact.email,
      sub: 'Lines accept mail anytime; replies during desk hours',
      href: `mailto:${contact.email}`,
      linkLabel: 'Send an email',
      icon: 'ri-mail-line',
      always: true,
    },
  ];
}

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

/** The desk keeps Mon–Sat, 09:00–18:00 Owerri time; Sunday is closed. */
function deskIsOpen() {
  const now = owerriNow();
  return now.weekday !== 'Sun' && now.hour >= OPEN_HOUR && now.hour < CLOSE_HOUR;
}

const JACK_SVG = `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
  <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.55"/>
  <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <circle cx="16" cy="16" r="2.6" fill="currentColor"/>
</svg>`;

/**
 * Mounts S0 (switchboard threshold hero with dial) and S1 (four lines).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initSwitchboard(parent) {
  const offs = [];
  const timers = [];
  const LINES = buildLines();

  /* ---------- Live dial & readouts ---------- */
  const dial = createElement('div', { class: 'sw2-dial', 'data-state': 'closed', 'aria-hidden': 'true' }, [
    createElement('span', { class: 'sw2-dial__ring sw2-dial__ring--outer' }),
    createElement('span', { class: 'sw2-dial__ring sw2-dial__ring--inner' }),
    createElement('span', { class: 'sw2-dial__jacks' }, [
      createElement('span', { class: 'sw2-dial__jack sw2-dial__jack--top' }, [createElement('i', { class: 'sw2-dial__dot' })]),
      createElement('span', { class: 'sw2-dial__jack sw2-dial__jack--right' }, [createElement('i', { class: 'sw2-dial__dot' })]),
      createElement('span', { class: 'sw2-dial__jack sw2-dial__jack--bottom' }, [createElement('i', { class: 'sw2-dial__dot' })]),
      createElement('span', { class: 'sw2-dial__jack sw2-dial__jack--left' }, [createElement('i', { class: 'sw2-dial__dot' })]),
    ]),
  ]);

  const clockTime = createElement('time', { class: 'sw2-hero__time' }, ['--:--:--']);
  const clockState = createElement('span', { class: 'sw2-hero__state' }, ['—']);

  const hero = createElement('section', { class: 'sw2-hero', 'aria-label': 'Contact — four lines into the house' }, [
    createElement('div', { class: 'container-shell sw2-hero__grid' }, [
      createElement('div', { class: 'sw2-hero__copy' }, [
        createElement('p', { class: 'sw2-hero__eyebrow' }, [
          createElement('span', { class: 'sw2-hero__live-dot', 'aria-hidden': 'true' }),
          'CONTACT · THE SWITCHBOARD · OWERRI, NIGERIA',
        ]),
        createElement('h1', { class: 'sw2-hero__title' }, ['Four lines into the house.']),
        createElement('p', { class: 'sw2-hero__body' }, [
          'Every question about a piece, a painting, a portrait or a whole room comes into the same switchboard. ' +
            'Patch into the channel you prefer, or write it down at our console below — a real person reads it.',
        ]),
        createElement('div', { class: 'sw2-hero__ctas' }, [
          createElement('a', { href: '#the-console', class: 'sw2-btn sw2-btn--copper' }, [
            'Leave a note at the console →',
          ]),
          createElement('a', { href: '#the-exchange', class: 'sw2-btn sw2-btn--ghost' }, [
            'See the four lines',
          ]),
        ]),
      ]),
      createElement('div', { class: 'sw2-hero__panel' }, [
        dial,
        createElement('div', { class: 'sw2-hero__clock-block' }, [
          createElement('p', { class: 'sw2-hero__clock-label' }, ['OWERRI DESK TIME (WAT)']),
          clockTime,
          createElement('div', { class: 'sw2-hero__state-row' }, [
            clockState,
            createElement('span', { class: 'sw2-hero__hours' }, ['Mon–Sat · 09:00–18:00']),
          ]),
        ]),
        createElement('p', { class: 'sw2-hero__dial-note' }, [
          'The dial lights up during studio and showroom hours. Messages left while closed are read when the desk opens.',
        ]),
      ]),
    ]),
  ]);
  parent.appendChild(hero);

  /* ---------- The four lines ---------- */
  const lineCards = LINES.map((line, index) => {
    const stateEl = createElement('span', { class: 'sw2-line__state' }, [
      line.always ? 'OPEN 24/7' : '—',
    ]);
    const card = createElement('article', {
      class: `sw2-line${line.always ? ' sw2-line--always' : ''}`,
      'data-line-card': line.id,
    }, [
      createElement('div', { class: 'sw2-line__top' }, [
        createElement('span', { class: 'sw2-line__num' }, [`0${index + 1}`]),
        createElement('span', { class: 'sw2-line__jack', innerHTML: JACK_SVG }),
      ]),
      createElement('p', { class: 'sw2-line__label' }, [line.label]),
      createElement('h2', { class: 'sw2-line__name' }, [line.name]),
      createElement('p', { class: `sw2-line__value${line.id === 'visit' ? ' sw2-line__value--addr' : ''}` }, [line.value]),
      createElement('p', { class: 'sw2-line__sub' }, [line.sub]),
      createElement('div', { class: 'sw2-line__status' }, [
        createElement('span', { class: 'sw2-line__led', 'aria-hidden': 'true' }),
        stateEl,
      ]),
      createElement('div', { class: 'sw2-line__actions' }, [
        createElement('a', {
          href: line.href,
          class: 'sw2-line__primary',
          ...(line.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        }, [
          createElement('i', { class: line.icon, 'aria-hidden': 'true' }),
          createElement('span', {}, [line.linkLabel]),
        ]),
        createElement('a', { href: '#the-console', class: 'sw2-line__console' }, [
          'Via console ↓',
        ]),
      ]),
    ]);
    return { line, card, stateEl };
  });

  const exchangeSection = createElement('section', {
    class: 'sw2-exchange',
    id: 'the-exchange',
    'aria-label': 'The exchange — four ways to reach us',
  }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'sw2-exchange__head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'sw2-eyebrow' }, ['THE EXCHANGE · FOUR CHANNELS']),
          createElement('h2', { class: 'sw2-exchange__title' }, ['Patch into the line that suits you.']),
        ]),
        createElement('a', { href: '#the-console', class: 'sw2-exchange__jump' }, [
          'Skip straight to the console →',
        ]),
      ]),
      createElement(
        'div',
        { class: 'sw2-lines' },
        lineCards.map((c) => c.card)
      ),
      createElement('p', { class: 'sw2-exchange__provisional' }, [
        'Note on contact details: address, email and phone numbers shown above are our current provisional placeholders, pulled from one configuration file until confirmed official lines are published.',
      ]),
    ]),
  ]);
  parent.appendChild(exchangeSection);

  /* ---------- Live desk state ---------- */
  function tickClock() {
    const now = owerriNow();
    const stamp = `${String(now.hour).padStart(2, '0')}:${now.minute}:${now.second}`;
    clockTime.textContent = stamp;
    clockTime.setAttribute('datetime', `T${stamp}`);
  }

  function paintState() {
    const open = deskIsOpen();
    clockState.textContent = open ? 'OPEN NOW' : 'CLOSED';
    clockState.classList.toggle('is-open', open);
    dial.setAttribute('data-state', open ? 'open' : 'closed');
    dial.classList.toggle('is-open', open);

    lineCards.forEach(({ line, card, stateEl }) => {
      const cardOpen = line.always || open;
      card.classList.toggle('is-open', cardOpen);
      if (!line.always) {
        stateEl.textContent = open ? 'OPEN NOW' : 'CLOSED';
      }
    });
  }

  tickClock();
  paintState();
  timers.push(window.setInterval(tickClock, 1000));
  timers.push(window.setInterval(paintState, 15000));

  offs.push(
    on(document, 'visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        tickClock();
        paintState();
      }
    })
  );

  /* ---------- Motion (visible by default in CSS) ---------- */
  withMotionGuard(
    () => {
      gsap.from('.sw2-hero__copy > *', {
        y: 22,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'all',
      });
      gsap.from(lineCards.map((c) => c.card), {
        y: 26,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: exchangeSection,
          start: 'top 85%',
          once: true,
        },
      });
    },
    () => {
      if (!prefersReducedMotion()) return;
    }
  );

  return () => {
    offs.forEach((off) => off());
    timers.forEach((id) => window.clearInterval(id));
  };
}
