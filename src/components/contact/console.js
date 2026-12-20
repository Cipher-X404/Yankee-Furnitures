/**
 * Yankee Furniture — Contact S2 (13 — "The Switchboard")
 * The console: one card, revealed in stages. Stage one patches a line; the card
 * then opens into the note itself, field by field. Keeps the mailto handoff,
 * silver validation (never red), the ?intent&about&from prefill, and the
 * flip-to-READY moment.
 */

import { createElement, on, qs } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { prefersReducedMotion } from '@utils/device.js';
import { announce } from '@utils/accessibility.js';
import { parseEnquiryContext } from '@utils/enquiry-context.js';
import { SITE_CONFIG } from '@data/site-config.js';

const INTENTS = [
  { id: 'piece', label: 'A PIECE', line: 'a piece' },
  { id: 'room', label: 'A ROOM', line: 'a room' },
  { id: 'visit', label: 'A VISIT', line: 'a visit' },
  { id: 'else', label: 'SOMETHING ELSE', line: 'something else' },
];

/**
 * Mounts S2 — the console.
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initConsole(parent) {
  const context = parseEnquiryContext(window.location.search);
  const offs = [];

  /* ---------- Stage one — patch a line ---------- */
  const radios = INTENTS.map((intent, index) => {
    const input = createElement('input', {
      type: 'radio',
      name: 'intent',
      value: intent.id,
      class: 'yf-console__radio',
      id: `line-${intent.id}`,
      ...(context.intent === intent.id ? { checked: true } : {}),
    });
    const label = createElement('label', { class: 'yf-console__line', for: `line-${intent.id}` }, [
      input,
      createElement('span', { class: 'yf-console__line-key' }, [String(index + 1).padStart(2, '0')]),
      createElement('span', { class: 'yf-console__line-label' }, [intent.label]),
    ]);
    return { intent, input, label };
  });

  const lineFieldset = createElement(
    'fieldset',
    { class: 'yf-console__lines' },
    [
      createElement('legend', { class: 'yf-console__prompt' }, [
        'Which line is this note about?',
      ]),
      ...radios.map((entry) => entry.label),
    ]
  );

  const pickStage = createElement('div', { class: 'yf-console__stage yf-console__stage--pick' }, [
    lineFieldset,
  ]);

  /* ---------- Stage two — write the note ---------- */
  function field({ name, label, type = 'text', required = false, rows = 0, hint, autocomplete }) {
    const error = createElement('p', { class: 'yf-console__error', id: `err-${name}`, hidden: true }, []);
    const attrs = {
      id: `note-${name}`,
      name,
      class: 'yf-console__input',
      'aria-describedby': `err-${name}`,
      ...(required ? { required: true } : {}),
      ...(autocomplete ? { autocomplete } : {}),
    };
    const input =
      rows > 0
        ? createElement('textarea', { ...attrs, rows: String(rows) }, [])
        : createElement('input', { ...attrs, type }, []);
    const node = createElement('div', { class: 'yf-console__field' }, [
      createElement('label', { class: 'yf-console__label', for: `note-${name}` }, [label]),
      input,
      hint ? createElement('p', { class: 'yf-console__hint' }, [hint]) : null,
      error,
    ].filter(Boolean));
    return { name, input, node, error };
  }

  const nameField = field({
    name: 'name',
    label: 'YOUR NAME *',
    required: true,
    autocomplete: 'name',
    hint: 'So the desk knows who it is writing back to.',
  });
  const emailField = field({
    name: 'email',
    label: 'YOUR EMAIL *',
    type: 'email',
    required: true,
    autocomplete: 'email',
    hint: 'The line the reply travels down.',
  });
  const phoneField = field({
    name: 'phone',
    label: 'YOUR PHONE · OPTIONAL',
    type: 'tel',
    autocomplete: 'tel',
  });
  const messageField = field({
    name: 'message',
    label: 'THE NOTE *',
    rows: 5,
    required: true,
    hint: 'Tell the desk about the piece, the room or the visit in mind.',
  });

  const hiddenAbout = createElement('input', {
    type: 'hidden',
    name: 'about',
    value: context.about || '',
  });

  const chosenValue = createElement('strong', { class: 'yf-console__chosen-value' }, ['—']);
  const changeBtn = createElement(
    'button',
    { type: 'button', class: 'yf-console__change' },
    ['Change line']
  );
  const chosen = createElement('p', { class: 'yf-console__chosen' }, [
    createElement('span', { class: 'yf-console__chosen-label' }, ['Line patched']),
    chosenValue,
    changeBtn,
  ]);

  const actions = createElement('div', { class: 'yf-console__actions' }, [
    createElement('button', { type: 'submit', class: 'yf-enquire__primary yf-console__send' }, [
      'Send the note',
      createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
    ]),
  ]);

  const fields = createElement('div', { class: 'yf-console__fields' }, [
    hiddenAbout,
    nameField.node,
    emailField.node,
    phoneField.node,
    messageField.node,
    actions,
  ]);

  const writeStage = createElement('div', { class: 'yf-console__stage yf-console__stage--write' }, [
    chosen,
    fields,
  ]);
  writeStage.hidden = true;

  const form = createElement(
    'form',
    {
      class: 'yf-console__form',
      // No-JS fallback: the note lands at the front desk as plain mail
      action: `mailto:${SITE_CONFIG.contact.email}`,
      method: 'post',
      enctype: 'text/plain',
      novalidate: true,
    },
    [pickStage, writeStage]
  );

  /* ---------- The READY state ---------- */
  const readyEmailLink = createElement('a', { class: 'yf-console__handoff', href: '#' }, [
    'Send it by email again',
    createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
  ]);
  const readyWhatsappLink = createElement(
    'a',
    { class: 'yf-console__handoff', href: '#', target: '_blank', rel: 'noopener' },
    ['Or send it on WhatsApp', createElement('i', { class: 'ri-arrow-right-up-line', 'aria-hidden': 'true' })]
  );

  const ready = createElement('div', { class: 'yf-console__ready', hidden: true, tabindex: '-1' }, [
    createElement('p', { class: 'yf-eyebrow yf-console__ready-stamp' }, ['READY · FOR THE DESK']),
    createElement('h2', { class: 'yf-console__ready-title' }, ['Your note is on the wire.']),
    createElement('p', { class: 'yf-console__ready-line' }, [
      'Your mail app should now be open with the note ready to send. A real person reads ' +
      'it — usually the designer who would draw your room.',
    ]),
    createElement('p', { class: 'yf-console__ready-line' }, ['If nothing opened, hand it over here:']),
    createElement('div', { class: 'yf-console__handoffs' }, [readyEmailLink, readyWhatsappLink]),
  ]);

  /* ---------- The card ---------- */
  const stageNum = createElement('span', { class: 'yf-console__stage-num' }, ['01']);
  const progress = createElement('div', { class: 'yf-console__progress', 'aria-hidden': 'true' }, [
    createElement('span', { class: 'yf-console__progress-fill' }, []),
  ]);

  const card = createElement('div', { class: 'yf-console__card' }, [
    createElement('div', { class: 'yf-console__bar' }, [
      createElement('span', { class: 'yf-console__bar-label' }, ['A NOTE TO THE DESK']),
      createElement('span', { class: 'yf-console__stage' }, [
        'STAGE ',
        stageNum,
        ' / 02',
      ]),
    ]),
    progress,
    createElement('div', { class: 'yf-console__body' }, [form, ready]),
  ]);

  const section = createElement(
    'section',
    { class: 'yf-room yf-console', id: 'the-console', 'aria-label': 'The console — leave a note' },
    [createElement('div', { class: 'container-shell' }, [card])]
  );
  parent.appendChild(section);

  /* ---------- Stage machinery ---------- */
  const writeEls = [chosen, nameField.node, emailField.node, phoneField.node, messageField.node, actions];

  function currentIntent() {
    return INTENTS.find((intent) => intent.id === radios.find((r) => r.input.checked)?.intent.id);
  }

  function setStage(next, { animate = true } = {}) {
    const writing = next === 'write';
    card.classList.toggle('is-writing', writing);
    pickStage.hidden = writing;
    writeStage.hidden = !writing;
    stageNum.textContent = writing ? '02' : '01';

    if (writing) {
      const intent = currentIntent();
      chosenValue.textContent = intent ? intent.label : '—';
      if (intent) announce(`Line patched: ${intent.line}. The note is ready to write.`);
    } else {
      announce('Choose a line for the note.');
    }

    if (animate && !prefersReducedMotion()) {
      const els = writing ? writeEls : [lineFieldset];
      gsap.fromTo(
        els,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, overwrite: true }
      );
    }
  }

  function syncChecked() {
    radios.forEach((entry) => entry.label.classList.toggle('is-checked', entry.input.checked));
  }

  radios.forEach((entry) => {
    offs.push(
      on(entry.input, 'change', () => {
        syncChecked();
        setStage('write');
      })
    );
  });

  offs.push(
    on(changeBtn, 'click', () => {
      setStage('pick');
      const checked = radios.find((entry) => entry.input.checked) || radios[0];
      checked.input.focus();
    })
  );

  /* ---------- Prefill ---------- */
  if (context.about) {
    messageField.input.value =
      context.intent === 'room'
        ? `I'd like to talk about a room — starting from ${context.about}.`
        : `I'd like to enquire about ${context.about}.`;
  } else if (context.intent === 'visit') {
    messageField.input.value = "I'd like to visit the showroom. When is a good time?";
  } else if (context.intent === 'room') {
    messageField.input.value = "I'd like to talk about a room — where do we start?";
  }

  // Arriving from an "Enquire" link means the line is already patched.
  syncChecked();
  if (context.intent) setStage('write', { animate: false });

  /* ---------- Validation (silver, never red) ---------- */
  const required = [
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

      // The note travels: compose it and hand it to the visitor's mail app
      const intent = currentIntent();
      const noteText = [
        `Name: ${nameField.input.value}`,
        `Email: ${emailField.input.value}`,
        phoneField.input.value ? `Phone: ${phoneField.input.value}` : null,
        `Line: ${intent ? intent.label : 'SOMETHING ELSE'}${context.about ? ` — ${context.about}` : ''}`,
        '',
        messageField.input.value,
      ]
        .filter(Boolean)
        .join('\n');
      const subject = `${intent ? `A note for the desk — ${intent.line}` : 'A note for the desk'} — ${nameField.input.value}`;

      const mailtoHref = `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(noteText)}`;
      readyEmailLink.href = mailtoHref;
      readyWhatsappLink.href = `${SITE_CONFIG.contact.whatsappHref}?text=${encodeURIComponent(
        `${subject}\n\n${noteText}`
      )}`;

      // Hands the composed note to the visitor's mail app without navigating the
      // page away — the READY card stays on screen as the receipt.
      const handOff = document.createElement('a');
      handOff.href = mailtoHref;
      handOff.target = '_blank';
      handOff.rel = 'noopener';
      document.body.append(handOff);
      handOff.click();
      handOff.remove();

      form.hidden = true;
      ready.hidden = false;
      card.classList.add('is-ready');
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          card,
          { rotateY: -12, autoAlpha: 0.45 },
          { rotateY: 0, autoAlpha: 1, duration: 0.75, ease: 'power3.out' }
        );
        gsap.fromTo(
          ready.children,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.12, ease: 'power3.out', stagger: 0.07 }
        );
      }

      readyFocusTimer = window.setTimeout(() => ready.focus(), 60);
      announce('Your note is on the wire. It has been handed to your mail app.');
    })
  );

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      gsap.set(card, { autoAlpha: 0, y: 30 });
      gsap.to(card, {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none reset',
        },
      });
    },
    () => {}
  );

  return () => {
    offs.forEach((off) => off());
    window.clearTimeout(readyFocusTimer);
    // Anything GSAP left inline on the stage elements is reverted by the page context.
  };
}
