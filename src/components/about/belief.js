/**
 * Yankee Furniture — About S2–S4 · Belief, The Hands, Specimen
 *
 * S2 The Belief — the workshop manifesto written as measured specification
 * clauses; a hairline measure draws beside each one as it is read.
 * S3 The Hands — the makers as a kinetic station register. On a fine pointer
 * the register behaves like a drawn schedule: hovering a station lights it,
 * dims the rest, and floats that station's plate to the cursor. Below the
 * desktop breakpoint (or when motion is reduced) the same register becomes a
 * tap-to-open accordion, so the plates are never lost.
 * S4 Specimen — the schedule of materials and the workshop record, on paper.
 *
 * Animations (ANIMATIONS.md):
 *   - §1  Magnetic-free cursor-tracked Image Preview — the station plate
 *   - §3.1 Clip-Path Image Reveal — the plate opens like a drawing
 *   - §4.2 Masked Text Reveal — clause statements, register title & maker voices
 *   - §4.5 Letter Spacing — clause numerals settle into place
 */

import { createElement, on } from '@utils/dom.js';
import { roomImg } from '@components/collection-worlds/shared.js';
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
 * Four craft stations of the house — described by the work done at each bench and
 * easel, never by invented personal biographies or unverified founding dates.
 */
const MAKERS = [
  {
    code: 'ST-01',
    name: 'Cabinetmaking and joinery',
    role: 'TIMBER BENCH',
    tenure: 'Oak · walnut · hardwood',
    line: 'Sofa frames, tables, sideboards and joinery cut to size.',
    bio:
      'Hardwood frames and solid timber tops are dimensioned from drawings, jointed with mortise ' +
      'and tenon or dowels, and dry-fitted on the bench before glue-up. Edges are sanded smooth by ' +
      'hand so oiled finishes settle evenly into the grain.',
    voice: 'Grain direction decides where a joint belongs and how a board stays flat.',
    image: '/images/rooms/dining-everyday.webp',
    alt: 'Solid light oak dining table and matching sideboard in daylight',
  },
  {
    code: 'ST-02',
    name: 'Upholstery and cloth',
    role: 'UPHOLSTERY BENCH',
    tenure: 'Velvet · bouclé · linen',
    line: 'Foam wrapped, cloth cut and seams stitched by hand.',
    bio:
      'Seat cushions are cut to firmness for everyday sitting and wrapped so corners hold their ' +
      'shape. Velvet, bouclé and woven fabrics are matched at the seams, pulled evenly over the ' +
      'frame and finished with neat piping and hidden fixings.',
    voice: 'A seat should hold its shape after the tenth person has got up from it.',
    image: '/images/rooms/living-boucle.webp',
    alt: 'Curved cream bouclé sofa and rounded bouclé armchair showing woven texture',
  },
  {
    code: 'ST-03',
    name: 'Timber finish and brass',
    role: 'FINISHING BENCH',
    tenure: 'Oiled timber · brushed brass',
    line: 'Oil finishes, brass hardware and final inspection.',
    bio:
      'Timber surfaces are finished with oil rather than a thick plastic-looking film, keeping ' +
      'the feel of the wood under the hand. Brass pendants, legs and handles are brushed to an ' +
      'even sheen and checked with every hinge, runner and fixing before wrapping.',
    voice: 'Open-grain timber and brushed brass get better the more they are lived with.',
    image: '/images/rooms/living-console.webp',
    alt: 'Warm oak sideboard with slatted doors and styled objects on top',
  },
  {
    code: 'ST-04',
    name: 'Oil painting and framing',
    role: 'PAINTING STUDIO',
    tenure: 'Oil on canvas · mouldings',
    line: 'Salon paintings, portraits and framing to order.',
    bio:
      'For The Salon we work in oil on primed, stretched canvas, building colour in layers and ' +
      'allowing drying time between glazes. Commission portraits begin with a drawn composition ' +
      'from your photographs for your approval before paint goes down.',
    voice: 'Likeness comes from proportion and light long before small details are added.',
    image: '/images/rooms/artist-brush.webp',
    alt: 'Paintbrush applying warm oil paint onto canvas texture',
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
 * Mounts S2 (belief), S3 (the hands), S4 (specimen).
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

  /* ---------- S3 — the hands, as a kinetic station register ---------- */
  const makerEntries = MAKERS.map((maker, index) => {
    const panelId = `yfa-maker-panel-${index}`;

    const panel = createElement('div', { class: 'yfa-maker__panel', id: panelId, 'aria-hidden': 'true' }, [
      createElement('div', { class: 'yfa-maker__panel-inner' }, [
        createElement('figure', { class: 'yfa-maker__figure' }, [
          roomImg(maker.image, maker.alt, 'yfa-maker__img', {
            sizes: '(min-width: 48rem) 44vw, 92vw',
          }),
        ]),
        createElement('div', { class: 'yfa-maker__detail' }, [
          createElement('p', { class: 'yfa-maker__detail-meta' }, [
            createElement('span', { class: 'yfa-maker__detail-code' }, [maker.code]),
            createElement('span', { class: 'yfa-maker__detail-tenure' }, [maker.tenure]),
          ]),
          createElement('h3', { class: 'yfa-maker__detail-name' }, [maker.name]),
          createElement('p', { class: 'yfa-maker__detail-role' }, [maker.role]),
          createElement('p', { class: 'yfa-maker__detail-bio' }, [maker.bio]),
          createElement('p', { class: 'yfa-maker__voice' }, [maker.voice]),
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
      },
      [
        createElement('span', { class: 'yfa-maker__code' }, [maker.code]),
        createElement('span', { class: 'yfa-maker__role' }, [maker.role]),
        createElement('span', { class: 'yfa-maker__scope' }, [maker.line]),
        createElement('span', { class: 'yfa-maker__glyph', 'aria-hidden': 'true' }, [
          createElement('i', { class: 'ri-add-line yfa-maker__glyph-plus' }),
          createElement('i', { class: 'ri-subtract-line yfa-maker__glyph-minus' }),
        ]),
      ]
    );

    const item = createElement('li', { class: 'yfa-maker' }, [row, panel]);
    return { maker, item, row, panel };
  });

  const registerList = createElement(
    'ul',
    { class: 'yfa-makers__list' },
    makerEntries.map((entry) => entry.item)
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
      'aria-label': 'The hands — the makers',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('header', { class: 'yfa-makers__intro' }, [
          createElement('p', { class: 'yf-eyebrow' }, ['The bench · Four stations']),
          createElement('div', { class: 'yfa-makers__intro-row' }, [
            makersTitle,
            createElement('span', { class: 'yfa-makers__rule', 'aria-hidden': 'true' }),
            createElement('p', { class: 'yfa-makers__note' }, ['Workshop · Owerri, NG']),
          ]),
        ]),
        createElement('div', { class: 'yfa-makers__head', 'aria-hidden': 'true' }, [
          createElement('span', {}, ['STATION']),
          createElement('span', {}, ['ROLE']),
          createElement('span', {}, ['SCOPE']),
          createElement('span'),
        ]),
        registerList,
      ]),
    ]
  );
  parent.appendChild(makersSection);

  /* ---------- S3 — the floating plate ---------- */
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

  /* ---------- S3 interactions — register, plate & accordion ---------- */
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
    plateW = rect.width || 336;
    plateH = rect.height || 252;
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

    const entry = makerEntries[index];
    plateCode.textContent = entry.maker.code;
    plateRole.textContent = entry.maker.role;

    if (plateImg.dataset.src !== entry.maker.image) {
      plateImg.dataset.src = entry.maker.image;
      plateImg.src = entry.maker.image;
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

  makerEntries.forEach((entry, index) => {
    localCleanups.push(
      on(entry.item, 'pointerenter', (event) => {
        activatePlate(index, event.clientX, event.clientY);
      })
    );

    localCleanups.push(
      on(entry.row, 'click', () => {
        // Clicking a station opens that maker's card — who they are, their role
        // and their work — on every device. The plate is only a hover preview.
        const willOpen = !entry.item.classList.contains('is-open');
        if (willOpen) {
          makerEntries.forEach((other) => {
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
    // The register is always a working accordion; the floating plate is only a
    // hover preview on a fine pointer. A resize just re-measures the plate, so
    // an open maker card is never forced shut.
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
    makerEntries.forEach(({ panel }) => gsap.killTweensOf(panel));
    plate.remove();
  };
}
