/**
 * Yankee Furniture — About S2–S4 · Belief, The Hands, Specimen
 *
 * S2 The Belief — the workshop manifesto written as measured specification
 * clauses; a hairline measure draws beside each one as it is read.
 * S3 The Hands — THE PEOPLE of the house: named offices (the House Manager,
 * two Salon Artists, the Interior Designer, the Client Coordinator). This
 * register is about people, not benches — nobody is labelled by a tool or
 * a making trade. On a fine pointer, hovering a person floats their
 * portrait plate to the cursor; clicking opens their card on any device.
 * S4 Specimen — the schedule of materials and the workshop record, on paper.
 *
 * Animations (ANIMATIONS.md):
 *   - §1  Magnetic-free cursor-tracked Image Preview — the portrait plate
 *   - §3.1 Clip-Path Image Reveal — the plate opens like a drawing
 *   - §4.2 Masked Text Reveal — clause statements, register title & voices
 *   - §4.5 Letter Spacing — clause numerals settle into place
 */

import { createElement, on } from '@utils/dom.js';
import { roomImg, localImg } from '@components/collection-worlds/shared.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { debounce, hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { HOME_MATERIALS } from '@data/home-store.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { aboutSection } from './matter.js';

const CLAUSES = [
  {
    num: '01',
    statement: 'Proportion comes first in every room.',
    copy:
      'We measure before we draw, and we draw before we cut.',
  },
  {
    num: '02',
    statement: 'We don’t sell furniture. We place it.',
    copy:
      'A piece leaves the workshop only once we know which room it is going into, how deep its doorways are, and how much daylight falls on its finish during the day. Placement is part of the commission itself — it shapes sofa spans, table heights and the distance you walk between pieces, long before anyone decides which fabric colour suits.',
  },
  {
    num: '03',
    statement: 'Solid materials reward years of use.',
    copy:
      'Made in Owerri from timber, brass, stone, cotton and linen chosen to be repaired and kept — finished with oil you can refresh at home.',
  },
];

/**
 * The people behind the house — named, with the office each person holds.
 * Portraits are studio placeholders for the house team photography.
 */
const PEOPLE = [
  {
    code: '01',
    name: 'Adaeze Okonkwo',
    role: 'HOUSE MANAGER',
    office: 'House Manager',
    line: 'Visits, the diary and deliveries — the run of the house.',
    duties: ['Showroom visits', 'The house diary', 'Delivery schedule'],
    bio:
      'Adaeze runs the house day to day: the showroom diary, who is on the desk, and the delivery ' +
      'schedule into your home. If a plan changes, she is the person who makes the new date real — ' +
      'and the first name the desk gives you when you need an answer fast.',
    voice: 'A house runs well when the diary, the desk and the van all say the same thing.',
    image: '/images/team/adaeze-manager.webp',
    alt: 'Studio portrait of Adaeze Okonkwo, House Manager at Yankee Furnitures',
  },
  {
    code: '02',
    name: 'Chiamaka Eze',
    role: 'ARTIST · PORTRAITS',
    office: 'Artist — Portraits',
    line: 'Portrait commissions painted from your photographs.',
    duties: ['Portrait commissions', 'Sketch approvals', 'Family photographs'],
    bio:
      'Chiamaka paints the house’s portrait commissions in oil — anniversaries, parents, grandparents, ' +
      'children — from the photographs you send. Every commission begins as a drawn sketch for your ' +
      'approval, so the likeness is agreed before paint touches canvas.',
    voice: 'Likeness is proportion and light long before it is detail.',
    image: '/images/team/chiamaka-artist.webp',
    alt: 'Studio portrait of Chiamaka Eze, portrait artist at Yankee Furnitures',
  },
  {
    code: '03',
    name: 'Ibrahim Musa',
    role: 'ARTIST · PAINTINGS',
    office: 'Artist — Paintings',
    line: 'Original Salon paintings, and framing chosen to suit the work.',
    duties: ['Salon originals', 'Framing choices', 'Hanging advice'],
    bio:
      'Ibrahim paints the original works on the Salon wall and advises on size, moulding and placement ' +
      'once a painting has found its room. His landscapes and still lifes are built in slow oil layers ' +
      'for Nigerian light — made to be lived with for generations, not seasons.',
    voice: 'A painting should hold a wall the way daylight holds a room.',
    image: '/images/team/ibrahim-artist.webp',
    alt: 'Studio portrait of Ibrahim Musa, painter at Yankee Furnitures',
  },
  {
    code: '04',
    name: 'Ngozi Obi',
    role: 'INTERIOR DESIGNER',
    office: 'Interior Designer',
    line: 'Rooms drawn around how you actually live in them.',
    duties: ['Room layouts', 'Material choices', 'Placement'],
    bio:
      'Ngozi leads the interior design studio: measuring the room, drawing the layout and placing each ' +
      'piece where the light and the walk through the door say it belongs. She works with the two ' +
      'artists when a room needs one true focal painting.',
    voice: 'We measure before we draw, and we draw before we cut.',
    image: '/images/team/ngozi-designer.webp',
    alt: 'Studio portrait of Ngozi Obi, Interior Designer at Yankee Furnitures',
  },
  {
    code: '05',
    name: 'Emeka Nwosu',
    role: 'CLIENT COORDINATOR',
    office: 'Client Coordinator',
    line: 'The WhatsApp desk, visit bookings and delivery updates.',
    duties: ['WhatsApp enquiries', 'Visit bookings', 'Delivery updates'],
    bio:
      'Emeka is the friendly first voice of the house: he answers the WhatsApp line, books your showroom ' +
      'visit, collects your photographs and room sizes, and keeps you posted while a piece is being ' +
      'finished and on its way to you.',
    voice: 'Send the photographs and the doorway sizes — we will take it from there.',
    image: '/images/team/emeka-coordinator.webp',
    alt: 'Studio portrait of Emeka Nwosu, Client Coordinator at Yankee Furnitures',
  },
];

const RECORD = [
  ['MADE IN', 'OWERRI, NG'],
  ['MATERIALS', 'TIMBER, BRASS, STONE'],
  ['PAINTINGS', 'OIL ON CANVAS'],
  ['PORTRAITS', 'PAINTED FROM PHOTOS'],
  ['SHOWROOM', '24 EGBU ROAD'],
  ['OPEN', 'MON–SAT, 9AM–6PM'],
];

/**
 * Mounts S2 (belief), S3 (the hands — the people), S4 (specimen).
 * @param {HTMLElement} parent
 * @returns {() => void} Cleanup callback
 */
export function initBelief(parent) {
  /* ---------- S2 — the belief, as measured clauses ---------- */
  const clauseEls = CLAUSES.map((clause) =>
    createElement('article', { class: 'yfa-clause' }, [
      createElement('div', { class: 'yfa-clause__measure', 'aria-hidden': 'true' }, [
        createElement('span', { class: 'yfa-clause__num' }, [clause.num]),
        createElement('span', { class: 'yfa-clause__rule' }, [
          createElement('span', { class: 'yfa-clause__rule-fill' }),
        ]),
      ]),
      createElement('div', { class: 'yfa-clause__body' }, [
        createElement('h2', { class: 'yfa-clause__statement' }, [clause.statement]),
        createElement('p', { class: 'yfa-clause__copy' }, [clause.copy]),
      ]),
    ])
  );

  const beliefMeta = aboutSection('belief');
  const beliefSection = createElement(
    'section',
    {
      id: beliefMeta.id,
      'data-about-section': beliefMeta.key,
      class: 'yf-room yf-room--light yfa-belief',
      'aria-label': 'What we believe',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['Belief · Specification']),
        createElement('div', { class: 'yfa-belief__list' }, clauseEls),
      ]),
    ]
  );
  parent.appendChild(beliefSection);

  /* ---------- S3 — the hands: the people, as a named register ---------- */
  const personEntries = PEOPLE.map((person, index) => {
    const panelId = `yfa-person-panel-${index}`;

    const panel = createElement('div', { class: 'yfa-maker__panel', id: panelId, 'aria-hidden': 'true' }, [
      createElement('div', { class: 'yfa-maker__panel-inner' }, [
        createElement('figure', { class: 'yfa-maker__figure' }, [
          localImg(person.image, person.alt, 'yfa-maker__img', {
            sizes: '(min-width: 48rem) 40vw, 92vw',
            style: 'width:100%;height:100%;object-fit:cover;object-position:center top;display:block;',
          }),
        ]),
        createElement('div', { class: 'yfa-maker__detail' }, [
          createElement('p', { class: 'yfa-maker__detail-meta' }, [
            createElement('span', { class: 'yfa-maker__detail-code' }, [person.code]),
            createElement('span', { class: 'yfa-maker__detail-tenure' }, [person.role]),
          ]),
          createElement('h3', { class: 'yfa-maker__detail-name' }, [person.name]),
          createElement('p', { class: 'yfa-maker__detail-role' }, [person.office]),
          createElement('p', { class: 'yfa-maker__detail-bio' }, [person.bio]),
          createElement(
            'ul',
            { class: 'yfa-maker__duties', 'aria-label': `${person.name} — at the desk for` },
            person.duties.map((duty) => createElement('li', { class: 'yfa-maker__duty' }, [duty]))
          ),
          createElement('p', { class: 'yfa-maker__voice' }, [`“${person.voice}”`]),
        ]),
      ]),
    ]);

    const row = createElement(
      'button',
      {
        class: 'yfa-maker__row',
        type: 'button',
        'aria-expanded': 'false',
        'aria-controls': panelId,
        'aria-label': `${person.name}, ${person.office} — open profile`,
      },
      [
        createElement('span', { class: 'yfa-maker__code' }, [person.code]),
        createElement('span', { class: 'yfa-maker__role' }, [person.name]),
        createElement('span', { class: 'yfa-maker__scope' }, [
          createElement('span', { class: 'yfa-maker__office' }, [person.office]),
          createElement('span', { class: 'yfa-maker__focus' }, [person.line]),
        ]),
        createElement('span', { class: 'yfa-maker__glyph', 'aria-hidden': 'true' }, [
          createElement('i', { class: 'ri-add-line yfa-maker__glyph-plus' }),
          createElement('i', { class: 'ri-subtract-line yfa-maker__glyph-minus' }),
        ]),
      ]
    );

    const item = createElement('li', { class: 'yfa-maker' }, [row, panel]);
    return { person, item, row, panel };
  });

  const registerList = createElement(
    'ul',
    { class: 'yfa-makers__list' },
    personEntries.map((entry) => entry.item)
  );

  const makersTitle = createElement('h2', { class: 'yfa-makers__title' }, [
    'The hands behind the house.',
  ]);

  const handsMeta = aboutSection('hands');
  const makersSection = createElement(
    'section',
    {
      id: handsMeta.id,
      'data-about-section': handsMeta.key,
      class: 'yf-room yfa-makers',
      'aria-label': 'The hands — the people of the house',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('header', { class: 'yfa-makers__intro' }, [
          createElement('p', { class: 'yf-eyebrow' }, ['The people · Five offices']),
          createElement('div', { class: 'yfa-makers__intro-row' }, [
            makersTitle,
            createElement('span', { class: 'yfa-makers__rule', 'aria-hidden': 'true' }),
            createElement('p', { class: 'yfa-makers__note' }, ['Named people · Owerri, NG']),
          ]),
        ]),
        createElement('div', { class: 'yfa-makers__head', 'aria-hidden': 'true' }, [
          createElement('span', {}, ['NO.']),
          createElement('span', {}, ['PERSON']),
          createElement('span', {}, ['OFFICE']),
          createElement('span'),
        ]),
        registerList,
      ]),
    ]
  );
  parent.appendChild(makersSection);

  /* ---------- S3 — the floating portrait plate ---------- */
  const plateCode = createElement('span', { class: 'yfa-maker__plate-code' });
  const plateRole = createElement('span', { class: 'yfa-maker__plate-role' });
  const plateImg = createElement('img', {
    class: 'yfa-maker__plate-img',
    alt: '',
    decoding: 'async',
  });
  const plate = createElement('div', { class: 'yfa-maker__plate', 'aria-hidden': 'true' }, [
    createElement('div', { class: 'yfa-maker__plate-frame' }, [
      plateImg,
      createElement('div', { class: 'yfa-maker__plate-meta' }, [plateCode, plateRole]),
    ]),
  ]);
  document.body.appendChild(plate);

  /* ---------- S4 — specimen schedule + the record ---------- */
  const specEls = HOME_MATERIALS.map((material) =>
    createElement(
      'article',
      { class: 'yfa-spec', 'data-cursor-text': 'SPEC' },
      [
        createElement('div', { class: 'yfa-spec__media' }, [
          roomImg(material.image, material.alt, 'yfa-spec__img', {
            sizes: '(min-width: 64rem) 30vw, 90vw',
          }),
        ]),
        createElement('div', { class: 'yfa-spec__meta' }, [
          createElement('span', { class: 'yfa-spec__index' }, [material.index]),
          createElement('h3', { class: 'yfa-spec__name' }, [material.name]),
          createElement('p', { class: 'yfa-spec__origin' }, [material.origin]),
          createElement('p', { class: 'yfa-spec__note' }, [material.note]),
        ]),
      ]
    )
  );

  const recordCells = RECORD.map(([label, value]) =>
    createElement('div', { class: 'yfa-record__cell' }, [
      createElement('dt', { class: 'yfa-record__key' }, [label]),
      createElement('dd', { class: 'yfa-record__val' }, [value]),
    ])
  );

  const specimenMeta = aboutSection('specimen');
  const specimenSection = createElement(
    'section',
    {
      id: specimenMeta.id,
      'data-about-section': specimenMeta.key,
      class: 'yf-room yf-room--light yfa-specimen',
      'aria-label': 'Specimen — materials and the record',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('p', { class: 'yf-eyebrow' }, ['Materials · Schedule of finishes']),
        createElement('div', { class: 'yfa-specimen__grid' }, specEls),
        createElement('hr', { class: 'yf-hairline yfa-specimen__rule' }),
        createElement('div', { class: 'yfa-record' }, [
          createElement('p', { class: 'yfa-record__label' }, ['THE RECORD · WORKSHOP LEDGER']),
          createElement('dl', { class: 'yfa-record__grid' }, recordCells),
        ]),
      ]),
    ]
  );
  parent.appendChild(specimenSection);

  /* ---------- S3 interactions — register, portrait plate & accordion ---------- */
  const localCleanups = [];
  const desktopQuery = window.matchMedia('(min-width: 48rem)');
  const plateAvailable = () =>
    Boolean(SITE_CONFIG.features.customCursor) && hasFinePointer() && !prefersReducedMotion();

  let plateMoveX = null;
  let plateMoveY = null;
  let plateW = 0;
  let plateH = 0;

  const measurePlate = () => {
    if (plateW) return;
    const rect = plate.getBoundingClientRect();
    plateW = rect.width || 280;
    plateH = rect.height || 350;
  };

  const placePlate = (clientX, clientY, immediate) => {
    measurePlate();
    let x = clientX + 28;
    let y = clientY + 28;

    if (x + plateW > window.innerWidth - 16) x = Math.max(16, clientX - 28 - plateW);
    if (y + plateH > window.innerHeight - 16) y = Math.max(16, window.innerHeight - 16 - plateH);

    if (immediate) {
      gsap.set(plate, { x, y });
      return;
    }
    if (!plateMoveX) {
      plateMoveX = gsap.quickTo(plate, 'x', { duration: 0.5, ease: 'power3.out' });
      plateMoveY = gsap.quickTo(plate, 'y', { duration: 0.5, ease: 'power3.out' });
    }
    plateMoveX(x);
    plateMoveY(y);
  };

  const activatePlate = (index, clientX, clientY) => {
    if (!desktopQuery.matches || !plateAvailable()) return;
    if (document.body.dataset.navState === 'open') return;

    const entry = personEntries[index];
    plateCode.textContent = entry.person.role;
    plateRole.textContent = entry.person.name;

    if (plateImg.dataset.src !== entry.person.image) {
      plateImg.dataset.src = entry.person.image;
      plateImg.src = entry.person.image;
    }

    if (!plate.classList.contains('is-visible')) {
      placePlate(clientX, clientY, true);
      plate.classList.add('is-visible');
      gsap.fromTo(
        plate,
        { scale: 0.92 },
        { scale: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
      );
    } else {
      placePlate(clientX, clientY, false);
    }
  };

  const deactivatePlate = () => plate.classList.remove('is-visible');

  const animatePanels = !prefersReducedMotion();

  const setPanelOpen = (entry, open) => {
    const { item, row, panel } = entry;
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    item.classList.toggle('is-open', open);

    if (!animatePanels) {
      panel.style.height = open ? 'auto' : '0px';
      return;
    }

    gsap.killTweensOf(panel);
    if (open) {
      gsap.to(panel, {
        height: 'auto',
        duration: 0.55,
        ease: 'power3.out',
        onComplete: () => {
          panel.style.height = 'auto';
        },
      });
    } else {
      gsap.to(panel, { height: 0, duration: 0.4, ease: 'power3.inOut' });
    }
  };

  personEntries.forEach((entry, index) => {
    localCleanups.push(
      on(entry.item, 'pointerenter', (event) => {
        activatePlate(index, event.clientX, event.clientY);
      })
    );

    localCleanups.push(
      on(entry.row, 'click', () => {
        // Clicking a person opens their card — who they are, their office
        // and what the desk comes to them for — on every device.
        const willOpen = !entry.item.classList.contains('is-open');
        if (willOpen) {
          personEntries.forEach((other) => {
            if (other !== entry && other.item.classList.contains('is-open')) {
              setPanelOpen(other, false);
            }
          });
        }
        setPanelOpen(entry, willOpen);
        deactivatePlate();
      })
    );
  });

  localCleanups.push(on(registerList, 'pointerleave', deactivatePlate));

  localCleanups.push(
    on(
      window,
      'pointermove',
      (event) => {
        if (!plate.classList.contains('is-visible')) return;
        if (document.body.dataset.navState === 'open') {
          deactivatePlate();
          return;
        }
        placePlate(event.clientX, event.clientY, false);
      },
      { passive: true }
    )
  );

  const syncRegisterMode = () => {
    plateW = 0;
    deactivatePlate();
  };
  syncRegisterMode();
  localCleanups.push(on(window, 'resize', debounce(syncRegisterMode, 150)));

  /* ---------- Motion (fail-open: text and rows stay visible) ---------- */
  withMotionGuard(
    () => {
      clauseEls.forEach((clauseEl) => {
        const fill = clauseEl.querySelector('.yfa-clause__rule-fill');
        if (!fill) return;
        gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' });
        gsap.to(fill, {
          scaleY: 1,
          duration: 0.8,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: clauseEl, start: 'top 86%', once: true },
        });
      });
      const makersRule = makersSection.querySelector('.yfa-makers__rule');
      if (makersRule) {
        gsap.set(makersRule, { scaleX: 0, transformOrigin: 'left center' });
        gsap.to(makersRule, {
          scaleX: 1,
          duration: 0.8,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: makersSection, start: 'top 84%', once: true },
        });
      }
    },
    () => {}
  );

  return () => {
    localCleanups.forEach((fn) => fn());
    gsap.killTweensOf(plate);
    personEntries.forEach(({ panel }) => gsap.killTweensOf(panel));
    plate.remove();
  };
}
