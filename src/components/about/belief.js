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
import { unsplashSrcset } from '@utils/image.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { debounce, hasFinePointer, prefersReducedMotion } from '@utils/device.js';
import { HOME_MATERIALS } from '@data/home-store.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { aboutSection } from './matter.js';

const CLAUSES = [
  {
    num: '01',
    statement: 'We make furniture with presence — and rooms with warmth.',
    copy:
      'The line the whole house is built on. Presence is proportion and material; warmth is ' +
      'how a room greets you at seven in the morning. We refuse to trade one for the other.',
  },
  {
    num: '02',
    statement: 'We don’t sell furniture. We place it.',
    copy:
      'A piece leaves the workshop when we know where it is going and how it will live there. ' +
      'Placement is the service; the invoice is just the paperwork.',
  },
  {
    num: '03',
    statement: 'Materials age. Good materials age well.',
    copy:
      'Made here in Owerri, from timber, brass, stone and cloth chosen to improve with years of ' +
      'use — and to be repaired by the same hands that made them.',
  },
];

const MAKERS = [
  {
    code: 'ST-01',
    name: 'Chidi Okonkwo',
    role: 'THE FOUNDER',
    tenure: 'AT THE BENCH SINCE 2016',
    voice: 'I started with one room and one stubborn idea: make it properly.',
    line: 'Sets the standard every piece has to answer to.',
    bio:
      'Chidi opened the first Yankee room in 2016 and still draws every new piece by hand before ' +
      'the timber is cut. His rule is simple: nothing leaves until it survives a year in his own house.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    alt: 'The founder in the Yankee workshop',
  },
  {
    code: 'ST-02',
    name: 'Emeka Nwosu',
    role: 'THE CABINETMAKER',
    tenure: 'AT THE BENCH SINCE 2011',
    voice: 'I’ve joined wood for twenty years. Grain tells you the truth.',
    line: 'Cuts, joins and fits every frame and table.',
    bio:
      'Emeka reads a board before he measures it — the grain decides the join. He works in solid ' +
      'timber only, cutting every joint by hand so it can be taken apart and rebuilt a century later.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
    alt: 'The cabinetmaker at the bench',
  },
  {
    code: 'ST-03',
    name: 'Ngozi Adeyemi',
    role: 'THE UPHOLSTERER',
    tenure: 'AT THE BENCH SINCE 2014',
    voice: 'I’ve cut velvet for twelve years. I know it by sound.',
    line: 'Cuts, sews and stretches every seat by hand.',
    bio:
      'Ngozi runs the soft room, where every cushion is stretched by hand rather than stapled to a ' +
      'form. She keeps the offcuts: each one becomes the sample card for the next commission.',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    alt: 'The upholsterer working on a seat',
  },
  {
    code: 'ST-04',
    name: 'Tunde Balogun',
    role: 'THE FINISHER',
    tenure: 'AT THE BENCH SINCE 2018',
    voice: 'Brass forgives nothing. That’s why I like it.',
    line: 'Brushes, polishes and inspects every metal detail.',
    bio:
      'Tunde closes the line. He brushes, patinates and signs off every brass and bronze detail, and ' +
      'is the last person to look at a piece before it is wrapped for delivery.',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    alt: 'The finisher brushing a brass detail',
  },
];

const RECORD = [
  ['FOUNDED', '2016'],
  ['PIECES DELIVERED', '400+'],
  ['HANDS', '12'],
  ['MADE IN', 'OWERRI, NG'],
  ['REPAIRABLE', 'ALWAYS'],
  ['TYPICAL LEAD TIME', '6–10 WEEKS'],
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
        createElement('p', { class: 'yf-eyebrow' }, ['02 · BELIEF · SPECIFICATION']),
        createElement('div', { class: 'yfa-belief__list' }, clauseEls),
      ]),
    ]
  );
  parent.appendChild(beliefSection);

  /* ---------- S3 — the hands, as a kinetic station register ---------- */
  const makerEntries = MAKERS.map((maker, index) => {
    const panelId = `yfa-maker-panel-${index}`;

    const panel = createElement('div', { class: 'yfa-maker__panel', id: panelId }, [
      createElement('div', { class: 'yfa-maker__panel-inner' }, [
        createElement('figure', { class: 'yfa-maker__figure' }, [
          createElement('img', {
            class: 'yfa-maker__img',
            src: maker.image,
            srcset: unsplashSrcset(maker.image),
            sizes: '(min-width: 48rem) 44vw, 92vw',
            alt: maker.alt,
            loading: 'lazy',
            decoding: 'async',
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
          createElement('blockquote', { class: 'yfa-maker__voice' }, [`“${maker.voice}”`]),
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
          createElement('p', { class: 'yf-eyebrow' }, ['03 · THE HANDS · STATIONS']),
          createElement('div', { class: 'yfa-makers__intro-row' }, [
            makersTitle,
            createElement('span', { class: 'yfa-makers__rule', 'aria-hidden': 'true' }),
            createElement('p', { class: 'yfa-makers__note' }, ['THE FLOOR · OWERRI, NG · EST. 2016']),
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
          createElement('img', {
            src: material.image,
            srcset: unsplashSrcset(material.image),
            sizes: '(min-width: 64rem) 30vw, 90vw',
            alt: material.alt,
            class: 'yfa-spec__img',
            loading: 'lazy',
            decoding: 'async',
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
        createElement('p', { class: 'yf-eyebrow' }, ['04 · SPECIMEN · SCHEDULE OF MATERIALS']),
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

  /* ---------- Motion ---------- */
  withMotionGuard(
    () => {
      clauseEls.forEach((clauseEl) => {
        const statement = clauseEl.querySelector('.yfa-clause__statement');
        const copy = clauseEl.querySelector('.yfa-clause__copy');
        const num = clauseEl.querySelector('.yfa-clause__num');
        const fill = clauseEl.querySelector('.yfa-clause__rule-fill');
        const words = splitWordsToMasks(statement);

        gsap.set(words, { yPercent: 112 });
        gsap.set(copy, { autoAlpha: 0, y: 18 });
        gsap.set(num, { autoAlpha: 0 });
        gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: clauseEl,
              start: 'top 78%',
              toggleActions: 'play none none reset',
            },
          })
          .to(fill, { scaleY: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
          .to(num, { autoAlpha: 1, duration: 0.4 }, 0)
          .from(num, { letterSpacing: '0.7em', duration: 0.9, ease: 'power3.out' }, 0)
          .to(words, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, 0.15)
          .to(copy, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.55');
      });

      const registerRows = makerEntries.map((entry) => entry.row);
      const titleWords = splitWordsToMasks(makersTitle);
      const makersRule = makersSection.querySelector('.yfa-makers__rule');
      const makersNote = makersSection.querySelector('.yfa-makers__note');
      const makersHead = makersSection.querySelector('.yfa-makers__head');

      gsap.set(titleWords, { yPercent: 112 });
      gsap.set(makersRule, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set([makersNote, makersHead], { autoAlpha: 0 });
      gsap.set(registerRows, { autoAlpha: 0, y: 26 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: makersSection,
            start: 'top 76%',
            toggleActions: 'play none none reset',
          },
        })
        .to(titleWords, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.06 }, 0)
        .to(makersRule, { scaleX: 1, duration: 0.9, ease: 'power3.inOut' }, 0.1)
        .to([makersNote, makersHead], { autoAlpha: 1, duration: 0.6 }, 0.45)
        .to(
          registerRows,
          { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 },
          0.5
        );

      specEls.forEach((specEl) => {
        const media = specEl.querySelector('.yfa-spec__media');
        const meta = specEl.querySelector('.yfa-spec__meta');
        gsap.set(media, { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(meta, { autoAlpha: 0, y: 16 });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: specEl,
              start: 'top 82%',
              toggleActions: 'play none none reset',
            },
          })
          .to(media, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.inOut' }, 0)
          .to(meta, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.25);
      });

      gsap.set(recordCells, { autoAlpha: 0, y: 12 });
      gsap.to(recordCells, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.07,
        scrollTrigger: {
          trigger: specimenSection,
          start: 'top 78%',
          toggleActions: 'play none none reset',
        },
      });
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
