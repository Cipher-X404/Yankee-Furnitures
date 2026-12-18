/**
 * Yankee Furniture — Contact S1–S2 (13-contact.md)
 * The page is the front desk of the house. S1: a quiet threshold with the
 * stamp motif. S2: the note card — a ruled-paper form on black, prefilled
 * from ?intent&about&from, no-JS mailto fallback, silver validation (never
 * red), and a flip-to-RECEIVED on success.
 */

import { createElement, on, qs } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { parseEnquiryContext } from '@utils/enquiry-context.js';
import { mountThreshold } from '@components/shared/threshold.js';
import { SITE_CONFIG } from '@data/site-config.js';

const INTENTS = [
  { id: 'piece', label: 'A PIECE' },
  { id: 'room', label: 'A ROOM' },
  { id: 'visit', label: 'A VISIT' },
  { id: 'else', label: 'SOMETHING ELSE' },
];

/**
 * Mounts S1 (threshold + stamp) and S2 (the note card form).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initNoteCard(parent) {
  const context = parseEnquiryContext(window.location.search);
  const offs = [];

  /* ---------- S1 ---------- */
  const stamp = createElement('div', { class: 'yf-stamp', 'aria-hidden': 'true' }, [
    createElement('span', { class: 'yf-stamp__inner' }, ['YANKEE · OWERRI · RECEIVED WITH WARMTH']),
  ]);

  mountThreshold(parent, {
    eyebrow: '08 · CONTACT · THE FRONT DESK',
    headline: 'Leave a note at the desk.',
    body:
      'The front door of the house. Send a note and a real person will read it — usually ' +
      'the designer who would draw your room.',
    extra: stamp,
    label: 'The Front Desk',
  });

  /* ---------- S2 — the note card ---------- */
  const intentRadios = INTENTS.map((intent) =>
    createElement('label', { class: 'yf-note__intent' }, [
      createElement('input', {
        type: 'radio',
        name: 'intent',
        value: intent.id,
        class: 'yf-note__radio',
        ...(context.intent === intent.id ? { checked: true } : {}),
      }),
      createElement('span', { class: 'yf-note__intent-label' }, [intent.label]),
    ])
  );

  function field({ name, label, type = 'text', required = false, rows = 0, hint }) {
    const error = createElement('p', {
      class: 'yf-note__error',
      id: `err-${name}`,
      hidden: true,
    }, []);
    const attrs = {
      id: `note-${name}`,
      name,
      class: 'yf-note__input',
      'aria-describedby': `err-${name}`,
      ...(required ? { required: true } : {}),
    };
    const input =
      rows > 0
        ? createElement('textarea', { ...attrs, rows: String(rows) }, [])
        : createElement('input', { ...attrs, type }, []);
    return {
      input,
      node: createElement('div', { class: 'yf-note__field' }, [
        createElement('label', { class: 'yf-note__label', for: `note-${name}` }, [label]),
        input,
        hint ? createElement('p', { class: 'yf-note__hint' }, [hint]) : null,
        error,
      ].filter(Boolean)),
    };
  }

  const nameField = field({
    name: 'name',
    label: 'YOUR NAME *',
    required: true,
    hint: 'We need your name to address the note.',
  });
  const emailField = field({
    name: 'email',
    label: 'YOUR EMAIL *',
    type: 'email',
    required: true,
    hint: 'We need your email to write back.',
  });
  const phoneField = field({ name: 'phone', label: 'YOUR PHONE (OPTIONAL)', type: 'tel' });
  const messageField = field({
    name: 'message',
    label: 'YOUR NOTE *',
    rows: 5,
    required: true,
    hint: 'Tell us about the piece, the room, or the visit you have in mind.',
  });

  const hiddenAbout = createElement('input', {
    type: 'hidden',
    name: 'about',
    value: context.about || '',
  });

  const form = createElement(
    'form',
    {
      class: 'yf-note__form',
      // No-JS fallback: the note lands at the front desk as plain mail
      action: `mailto:${SITE_CONFIG.contact.email}`,
      method: 'post',
      enctype: 'text/plain',
      novalidate: true,
    },
    [
      createElement('fieldset', { class: 'yf-note__intents' }, [
        createElement('legend', { class: 'yf-note__label' }, ['THIS NOTE IS ABOUT']),
        ...intentRadios,
      ]),
      hiddenAbout,
      nameField.node,
      emailField.node,
      phoneField.node,
      messageField.node,
      createElement('div', { class: 'yf-note__actions' }, [
        createElement('button', { type: 'submit', class: 'yf-enquire__primary' }, [
          'Send the note →',
        ]),
      ]),
    ]
  );

  const receivedEmailLink = createElement(
    'a',
    { class: 'yf-ensemble__link', href: '#' },
    ['Send it via email again →']
  );
  const receivedWhatsappLink = createElement(
    'a',
    { class: 'yf-ensemble__link', href: '#', target: '_blank', rel: 'noopener' },
    ['Or send it via WhatsApp →']
  );

  const received = createElement('div', { class: 'yf-note__received', hidden: true }, [
    createElement('p', { class: 'yf-note__received-stamp yf-eyebrow' }, ['READY · FOR THE DESK']),
    createElement('h2', { class: 'yf-note__received-title' }, ['Your note is written.']),
    createElement('p', { class: 'yf-note__received-line' }, [
      'Your mail app should now be open with the note ready — press send and it reaches ' +
      'the desk. A real person reads it, usually the designer who would draw your room.',
    ]),
    createElement('p', { class: 'yf-note__received-line' }, [
      'If nothing opened, use one of these:',
    ]),
    createElement('div', { class: 'yf-note__handoffs' }, [
      receivedEmailLink,
      receivedWhatsappLink,
    ]),
  ]);

  const card = createElement('div', { class: 'yf-note__card' }, [
    createElement('div', { class: 'yf-note__inner' }, [
      createElement('p', { class: 'yf-eyebrow' }, ['THE NOTE CARD · ONE NOTE AT A TIME']),
      form,
      received,
    ]),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-note', 'aria-label': 'The note card' },
    [createElement('div', { class: 'container-shell' }, [card])]
  );
  parent.appendChild(section);

  /* ---------- Prefill message from ?about= ---------- */
  if (context.about) {
    messageField.input.value =
      context.intent === 'room'
        ? `I'd like to talk about a room — starting from ${context.about}.`
        : `I'd like to enquire about ${context.about}.`;
  } else if (context.intent === 'visit') {
    messageField.input.value = "I'd like to visit the showroom.";
  } else if (context.intent === 'room') {
    messageField.input.value = "I'd like to talk about a room.";
  }

  /* ---------- Validation (silver, never red) ---------- */
  const fields = [
    { ...nameField, error: 'We need your name to address the note.', test: (v) => v.trim().length > 0 },
    { ...emailField, error: 'We need your email to write back.', test: (v) => /.+@.+\..+/.test(v) },
    {
      ...messageField,
      error: 'The note needs a few words before it can be sent.',
      test: (v) => v.trim().length > 0,
    },
  ];

  function validateField(entry) {
    const ok = entry.test(entry.input.value);
    entry.input.classList.toggle('is-invalid', !ok);
    entry.input.setAttribute('aria-invalid', String(!ok));
    const errorEl = qs(`#err-${entry.input.name}`, entry.node);
    errorEl.hidden = ok;
    if (!ok) errorEl.textContent = entry.error;
    return ok;
  }

  fields.forEach((entry) => {
    offs.push(on(entry.input, 'blur', () => validateField(entry)));
    offs.push(on(entry.input, 'input', () => {
      if (entry.input.classList.contains('is-invalid')) validateField(entry);
    }));
  });

  offs.push(
    on(form, 'submit', (event) => {
      event.preventDefault();
      const allOk = fields.map(validateField).every(Boolean);
      if (!allOk) {
        fields.find((entry) => entry.input.classList.contains('is-invalid'))?.input.focus();
        return;
      }

      // The note travels: compose it and hand it to the visitor's mail app
      const intentLabel =
        INTENTS.find((intent) => intent.id === (context.intent || 'else'))?.label || 'SOMETHING ELSE';
      const noteText = [
        `Name: ${nameField.input.value}`,
        `Email: ${emailField.input.value}`,
        phoneField.input.value ? `Phone: ${phoneField.input.value}` : null,
        `About: ${intentLabel}${context.about ? ` — ${context.about}` : ''}`,
        '',
        messageField.input.value,
      ]
        .filter(Boolean)
        .join('\n');
      const subject = `A note at the desk — ${nameField.input.value}`;

      const mailtoHref = `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(noteText)}`;
      receivedEmailLink.href = mailtoHref;
      receivedWhatsappLink.href = `${SITE_CONFIG.contact.whatsappHref}?text=${encodeURIComponent(
        `${subject}\n\n${noteText}`
      )}`;

      // Opens the mail client with the composed note (no-op if none is configured)
      window.location.href = mailtoHref;

      // The success moment: the card flips to READY
      form.hidden = true;
      received.hidden = false;
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          card,
          { rotateY: -14, autoAlpha: 0.4 },
          { rotateY: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }
        );
        gsap.fromTo(
          received,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: 'power3.out' }
        );
      }
      received.focus?.();
    })
  );

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.set(card, { autoAlpha: 0, y: 28 });
      gsap.to(card, {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 80%', once: true },
      });
    },
    () => {}
  );

  return () => offs.forEach((off) => off());
}
