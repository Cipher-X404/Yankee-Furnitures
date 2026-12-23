/**
 * Interior Design World — "The Plan Room" (02.08)
 * Palette: drafting blueprint slate (#101B24), tracing paper (#F4F5F1), cyan line work.
 * Signature interactions:
 *   1) Sketch-to-Room comparison slider on one local photograph (clipped, never stretched)
 *   2) Brief Builder composing a pre-filled room enquiry
 * No fixed item prices here — Interior Design is a quoted studio service.
 */

import { createElement, on } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import {
  localImg,
  framedArt,
  routeLink,
  enquiryHref,
  mountNextWorld,
  gentleReveal,
} from './shared.js';

const SCOPES = [
  { id: 'whole-home', label: 'Whole home', about: 'Whole home' },
  { id: 'living', label: 'Living & lounge areas', about: 'living and lounge areas' },
  { id: 'dining', label: 'Dining room', about: 'dining room' },
  { id: 'bedrooms', label: 'Bedroom suites', about: 'bedroom suites' },
  { id: 'commercial', label: 'Hotel, restaurant or office', about: 'a hospitality or workspace interior' },
];

const STAGES = [
  { id: 'furnish', label: 'Furnishing a finished room', about: 'furnishing a finished room' },
  { id: 'renovate', label: 'Renovating an existing room', about: 'renovating an existing room' },
  { id: 'shell', label: 'New build or empty shell', about: 'a new build or empty shell' },
];

const TIMES = [
  { id: '3to6', label: 'In 3–6 months' },
  { id: '1to3', label: 'Within 1–3 months' },
  { id: 'later', label: 'Exploring for later' },
];

const STEPS = [
  {
    num: '01',
    title: 'Measure & Listen',
    lead: 'Week 1–2',
    body: 'We measure your space (in person in Owerri or from your plans and marked photos further afield) and ask how the room actually gets used — children, guests, light, daily routine.',
    image: '/images/rooms/swatch-table.webp',
    alt: 'Designer reviewing fabric and material swatch cards laid out on a studio table',
    caption: 'Studio work · swatch review',
  },
  {
    num: '02',
    title: 'Draw & Specify',
    lead: 'Week 2–3',
    body: 'Floor plans, furniture layout, lighting positions and a written specification of every item. You sign off drawings and a clear itemised quotation before fabrication begins.',
    image: '/images/rooms/material-swatches.webp',
    alt: 'Material board of stone, timber and fabric samples for specification',
    caption: 'Material specification · reference samples',
  },
  {
    num: '03',
    title: 'Make & Curate Art',
    lead: 'Week 4–10',
    body: 'Furniture is built to order in our Owerri workshop circle while we select lighting, objects and original paintings — or begin portrait commissions — from The Salon.',
    image: '/images/rooms/artist-brush.webp',
    alt: 'Paintbrush applying paint to canvas in a studio',
    caption: 'Studio brushwork · painting detail',
  },
  {
    num: '04',
    title: 'Deliver, Hang & Place',
    lead: 'Final week',
    body: 'Careful delivery, assembly, mirror and artwork placement, hanging of artwork at the right height and styling down to the last vessel. Packaging leaves with us.',
    image: '/images/rooms/living-dark-lounge.webp',
    alt: 'Dark timber-panelled lounge with warm lighting and composed seating',
    caption: 'Concept setting · styling study',
  },
];

const PLAN_SVG = `<svg viewBox="0 0 640 480" class="wvi-compare__svg" preserveAspectRatio="none" role="img" aria-label="Concept floor plan of the Living Room and Dining zones — lounge rug, sofas, coffee table and wall-art face" data-diagram focusable="false">
  <title>Concept floor plan — Living and Dining zones</title>
  <defs>
    <pattern id="wvi-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="rgba(155,211,230,0.12)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="640" height="480" fill="url(#wvi-grid)"/>
  <g fill="none" stroke="rgba(185,232,246,0.85)" stroke-width="2">
    <rect x="56" y="44" width="528" height="392"/>
    <path d="M220 44v44M220 148v288M220 120h44M264 120h320M220 326v24"/>
    <path d="M264 120a44 44 0 0 0-44 44" stroke-dasharray="3 3"/>
    <!-- window -->
    <path d="M340 44v0M350 44v10M520 44v10M350 54h170" stroke="#f2b66d" stroke-width="3"/>
    <!-- rug -->
    <rect x="272" y="150" width="240" height="200" stroke-dasharray="5 4"/>
    <!-- sofas -->
    <rect x="286" y="158" width="212" height="54" rx="8"/>
    <line x1="340" y1="158" x2="340" y2="212"/>
    <line x1="396" y1="158" x2="396" y2="212"/>
    <line x1="446" y1="158" x2="446" y2="212"/>
    <rect x="420" y="286" width="78" height="56" rx="8"/>
    <!-- coffee table -->
    <ellipse cx="366" cy="272" rx="52" ry="34"/>
    <!-- chairs -->
    <rect x="284" y="282" width="52" height="52" rx="8"/>
    <!-- wall art on left wall -->
    <rect x="220" y="176" width="8" height="110" stroke="#f2b66d" stroke-width="3"/>
  </g>
  <g fill="#b9e8f6" font-family="monospace" font-size="13" letter-spacing="1.5">
    <text x="86" y="34">SALON · CONCEPT PLAN</text>
    <text x="292" y="462">4.80 m</text>
    <text x="466" y="68" font-size="11">LIGHT FACE</text>
    <text x="236" y="236" font-size="11" transform="rotate(-90 236 236)">WALL FOR ART</text>
  </g>
</svg>`;

export function initInteriorWorld(mainEl) {
  const cleanups = [];

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'wvi-hero' }, [
    createElement('div', { class: 'container-shell wvi-hero__grid' }, [
      createElement('div', { class: 'wvi-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.08 · Interior design · The plan room']),
        createElement('h1', { class: 'wvi-hero__title' }, ['Drawn around how you live.']),
        createElement('p', { class: 'wvi-hero__body' }, [
          'One studio to plan the room, build the furniture, specify the lighting and hang original art. ' +
            'From a single difficult living room to a full home — measured, drawn and quoted before we make anything.',
        ]),
        createElement('div', { class: 'wvi-hero__ctas' }, [
          createElement('a', { href: '#brief-builder', class: 'yw-btn yw-btn--amber' }, [
            'Build Your Brief',
          ]),
          createElement('a', { href: '#plan-room', class: 'yw-btn yw-btn--ghost-light' }, [
            'Plan to Room',
          ]),
        ]),
        createElement('p', { class: 'wvi-hero__note' }, [
          'Studio service · quoted per project after measurement and a written specification.',
        ]),
      ]),
      createElement('figure', { class: 'wvi-hero__media' }, [
        localImg(
          '/images/rooms/id-bedroom.webp',
          'Warm timber-panelled bedroom interior with layered natural linen bedding',
          'wvi-hero__img',
          { loading: 'eager' }
        ),
        createElement('p', { class: 'wvi-hero__cap' }, [
          createElement('span', {}, ['Bedroom direction · warm timber & linen']),
          createElement('span', { class: 'wvi-tag' }, ['Concept setting · styling study']),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Sketch-to-Room Compare ---------- */
  const roomLayer = createElement('div', { class: 'wvi-compare__layer wvi-compare__layer--room' }, [
    localImg(
      '/images/rooms/living-hero.webp',
      'Ivory linen sofa and low coffee table beside garden windows (styling reference photograph)',
      'wvi-compare__img',
      { loading: 'eager' }
    ),
  ]);
  const drawLayer = createElement('div', {
    class: 'wvi-compare__layer wvi-compare__layer--draw',
    'aria-hidden': 'true',
  });
  drawLayer.innerHTML = PLAN_SVG;

  const handleBar = createElement('div', { class: 'wvi-compare__handle', 'aria-hidden': 'true' }, [
    createElement('span', { class: 'wvi-compare__knob' }, ['↔']),
  ]);

  const stageBox = createElement('div', { class: 'wvi-compare__stage', style: '--split: 50%;' }, [
    roomLayer,
    drawLayer,
    handleBar,
    createElement('span', { class: 'wvi-compare__tag wvi-compare__tag--l' }, ['Drawing 01 · The Plan']),
    createElement('span', { class: 'wvi-compare__tag wvi-compare__tag--r' }, ['The Room, Composed']),
  ]);

  const splitInput = createElement('input', {
    type: 'range',
    min: '0',
    max: '100',
    value: '50',
    step: '1',
    class: 'wvi-compare__input',
    id: 'plan-split',
    'aria-label': 'Compare architectural plan and room photograph',
  });
  splitInput.addEventListener('input', () => {
    stageBox.style.setProperty('--split', `${splitInput.value}%`);
    compareSection.style.setProperty('--split', `${splitInput.value}%`);
  });

  // Also allow clicking directly on the image to set the split position
  stageBox.addEventListener('click', (event) => {
    const rect = stageBox.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    splitInput.value = String(Math.round(pct));
    stageBox.style.setProperty('--split', `${splitInput.value}%`);
  });

  const compareSection = createElement('section', { class: 'wvi-plan yf-room--light', id: 'plan-room' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['From drawing to setting']),
          createElement('h2', { class: 'yw-title' }, ['First on paper, then on the floor.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'We plan proportions, sight lines and where art belongs before a single piece is cut. Slide the line to move from schematic plan to concept room.',
        ]),
      ]),
      createElement('div', { class: 'wvi-compare' }, [
        stageBox,
        createElement('div', { class: 'wvi-compare__bar' }, [
          createElement('label', { for: 'plan-split' }, ['Plan ⟷ Room']),
          splitInput,
        ]),
        createElement('p', { class: 'yw-caption yw-caption--dark' }, [
          'Illustrative studio plan diagram shown alongside a concept setting photograph (styling study — not a traced survey or past client record)',
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(compareSection);

  /* ---------- Brief Builder ---------- */
  function radioGroup(name, options, defaultId) {
    return createElement(
      'div',
      { class: 'wvi-opts', role: 'radiogroup', 'aria-label': name },
      options.map((opt) => {
        const input = createElement('input', {
          type: 'radio',
          name,
          value: opt.id,
          class: 'wvi-opt__input',
          id: `brf-${name}-${opt.id}`,
          ...(opt.id === defaultId ? { checked: true } : {}),
        });
        const label = createElement('label', { for: `brf-${name}-${opt.id}`, class: 'wvi-opt' }, [
          input,
          createElement('span', { class: 'wvi-opt__box' }, [opt.label]),
        ]);
        return label;
      })
    );
  }

  const scopeWrap = radioGroup('brief-scope', SCOPES, 'whole-home');
  const stageWrap = radioGroup('brief-stage', STAGES, 'furnish');
  const timeWrap = radioGroup('brief-time', TIMES, '3to6');

  const artCheckbox = createElement('input', {
    type: 'checkbox',
    class: 'wvi-art-check__input',
    id: 'brief-include-art',
    checked: true,
  });
  const artLabel = createElement('label', { for: 'brief-include-art', class: 'wvi-art-check' }, [
    artCheckbox,
    createElement('span', { class: 'wvi-art-check__box', 'aria-hidden': 'true' }),
    createElement('span', { class: 'wvi-art-check__text' }, [
      createElement('strong', {}, ['Include art from The Salon']),
      createElement('span', {}, [
        'Original oil paintings and/or a commissioned family portrait chosen for these rooms.',
      ]),
    ]),
  ]);

  const sumScope = createElement('dd');
  const sumStage = createElement('dd');
  const sumArt = createElement('dd');
  const sumTime = createElement('dd');
  const briefSend = createElement('a', { class: 'yw-btn yw-btn--dark wvi-brief__send', id: 'brief-send' }, [
    'Send this brief to the design desk',
  ]);

  function updateBrief() {
    const sId = (scopeWrap.querySelector('input:checked') || {}).value || 'whole-home';
    const stId = (stageWrap.querySelector('input:checked') || {}).value || 'furnish';
    const tId = (timeWrap.querySelector('input:checked') || {}).value || '3to6';
    const sObj = SCOPES.find((o) => o.id === sId) || SCOPES[0];
    const stObj = STAGES.find((o) => o.id === stId) || STAGES[0];
    const tObj = TIMES.find((o) => o.id === tId) || TIMES[0];
    const includeArt = artCheckbox.checked;

    sumScope.textContent = sObj.label;
    sumStage.textContent = stObj.label;
    sumArt.textContent = includeArt ? 'Yes — original paintings / portrait' : 'Furniture, joinery & lighting only';
    sumTime.textContent = tObj.label;

    const about = `${sObj.about}, ${stObj.about}${includeArt ? ', with original art' : ''}`.slice(0, 110);
    briefSend.setAttribute(
      'href',
      enquiryHref({ intent: 'room', about, from: 'interior-design' })
    );
  }

  [scopeWrap, stageWrap, timeWrap].forEach((wrap) => on(wrap, 'change', updateBrief));
  on(artCheckbox, 'change', updateBrief);
  updateBrief();

  const briefSection = createElement('section', { class: 'wvi-brief', id: 'brief-builder' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Brief builder · Four short prompts']),
          createElement('h2', { class: 'yw-title' }, ['Tell us about the room.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Answer four short prompts. We turn them into a tidy message that lands directly at our design desk.',
        ]),
      ]),
      createElement('div', { class: 'wvi-brief__grid' }, [
        createElement('form', { class: 'wvi-brief__form' }, [
          createElement('fieldset', { class: 'wvi-brief__field' }, [
            createElement('legend', {}, ['Which space are we drawing?']),
            scopeWrap,
          ]),
          createElement('fieldset', { class: 'wvi-brief__field' }, [
            createElement('legend', {}, ['Where is the building today?']),
            stageWrap,
          ]),
          createElement('fieldset', { class: 'wvi-brief__field' }, [
            createElement('legend', {}, ['Art and paintings']),
            artLabel,
          ]),
          createElement('fieldset', { class: 'wvi-brief__field' }, [
            createElement('legend', {}, ['When would you like to be in it?']),
            timeWrap,
          ]),
        ]),
        createElement('aside', { class: 'wvi-brief__card', 'aria-label': 'Your brief summary' }, [
          createElement('p', { class: 'wvi-brief__card-eyebrow' }, ['Draft commission sheet']),
          createElement('h3', { class: 'wvi-brief__card-title' }, ['Your room brief']),
          createElement('dl', { class: 'wvi-brief__dl', 'aria-live': 'polite' }, [
            createElement('dt', {}, ['Scope']), sumScope,
            createElement('dt', {}, ['Condition']), sumStage,
            createElement('dt', {}, ['Art']), sumArt,
            createElement('dt', {}, ['Timing']), sumTime,
          ]),
          createElement('p', { class: 'wvi-brief__note' }, [
            'Full-room commissions are quoted room by room after measurement. Typical full-room projects run 6–12 weeks after drawing sign-off.',
          ]),
          briefSend,
          createElement('p', { class: 'wvi-brief__alt' }, [
            'Prefer to talk first? ',
            createElement('a', { href: resolveRoute('/gallery/showroom/') }, ['Visit the showroom']),
            ' or ',
            createElement('a', { href: resolveRoute('/contact/') }, ['see all phone and WhatsApp lines']),
            '.',
          ]),
        ]),
      ]),
    ]),
  ]);
  // Avoid inline onsubmit attribute strings on form — use normal form listener
  const briefForm = briefSection.querySelector('form');
  if (briefForm) {
    briefForm.removeAttribute('onsubmit');
    briefForm.addEventListener('submit', (e) => e.preventDefault());
  }
  mainEl.appendChild(briefSection);

  /* ---------- Four clear steps ---------- */
  const stepsSection = createElement('section', { class: 'wvi-steps yf-room--light' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['How a commission runs']),
          createElement('h2', { class: 'yw-title' }, ['Clear steps from sketch to key.']),
        ]),
      ]),
      createElement(
        'div',
        { class: 'wvi-steps__grid' },
        STEPS.map((s) =>
          createElement('article', { class: 'wvi-step' }, [
            createElement('figure', { class: 'wvi-step__media' }, [
              localImg(s.image, s.alt, 'wvi-step__img'),
              createElement('p', { class: 'yw-caption yw-caption--dark' }, [s.caption]),
            ]),
            createElement('div', { class: 'wvi-step__head' }, [
              createElement('span', { class: 'wvi-step__num' }, [s.num]),
              createElement('span', { class: 'wvi-step__lead' }, [s.lead]),
            ]),
            createElement('h3', { class: 'wvi-step__title' }, [s.title]),
            createElement('p', { class: 'wvi-step__body' }, [s.body]),
          ])
        )
      ),
      /* Banner link across to The Salon */
      createElement('div', { class: 'wvi-salon-callout' }, [
        createElement('div', { class: 'wvi-salon-callout__art' }, [
          framedArt(
            {
              image: '/images/art/painting-owerri-rain.webp',
              imageAlt: 'Original oil painting of rain over palms and terracotta rooftops',
              frame: 'walnut',
              hasMat: true,
            }
          ),
        ]),
        createElement('div', { class: 'wvi-salon-callout__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Walls belong in the plan too']),
          createElement('h3', { class: 'wvi-salon-callout__title' }, ['Save a wall for original art.']),
          createElement('p', {}, [
            'We work with clients who want their rooms to hold one true painting — or a portrait of the people they love. ' +
              'Browse eleven works in The Salon or commission a portrait from your photographs.',
          ]),
          routeLink('/collections/paintings/', 'Visit The Salon', 'yw-btn yw-btn--dark'),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(stepsSection);

  mountNextWorld(mainEl, 'interior-design');
  gentleReveal(compareSection, '.wvi-compare', { y: 24 });
  gentleReveal(stepsSection, '.wvi-step', { y: 24, stagger: 0.08 });

  return () => cleanups.forEach((fn) => fn());
}
