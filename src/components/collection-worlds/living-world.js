/**
 * Living Room World — "The Gathering Floor" (02.01)
 * Palette: deep olive-plaster green + warm limewash ivory.
 * Signature interaction: The Owerri Sofa styled in four upholstery moods.
 */

import { createElement } from '@utils/dom.js';
import { formatNaira } from '@utils/format.js';
import { piecesByRoom, pieceById } from '@data/pieces.js';
import { mediaSize } from '@data/media-dims.js';
import {
  asset,
  localImg,
  pieceCard,
  pieceToQv,
  enquiryLink,
  enquiryHref,
  mountNextWorld,
  gentleReveal,
  getQuickView,
} from './shared.js';

const FINISHES = [
  {
    id: 'forest',
    label: 'Forest Velvet',
    fabric: 'Deep emerald performance velvet · tailored pleats',
    note: 'Our signature emerald velvet shown inside a warm plaster alcove — rich in daylight, almost bottle-green by evening.',
    swatch: '#1f4332',
    image: '/images/rooms/living-alcove-portrait.webp',
    alt: 'Emerald velvet two-seat sofa in a plaster alcove with arched niches',
    enquireFinish: 'Forest Velvet',
  },
  {
    id: 'emerald-wide',
    label: 'Emerald Modular',
    fabric: 'Wide modular velvet span · plush tailored seats',
    note: 'A generous deep configuration for open-plan rooms — shown in an architectural setting to illustrate scale.',
    swatch: '#2c523f',
    image: '/images/rooms/living-emerald.webp',
    alt: 'Concept setting with deep emerald velvet seating in a double-height room',
    enquireFinish: 'Deep Emerald Velvet (wide modular)',
  },
  {
    id: 'ivory',
    label: 'Ivory Weave',
    fabric: 'Ivory & stone cotton-blend weave · soft curve',
    note: 'A lighter, architectural expression for bright rooms with timber and garden views (setting shown for fabric tone).',
    swatch: '#e3ddd0',
    image: '/images/rooms/living-hero.webp',
    alt: 'Concept setting with curved ivory and warm grey sofas beside garden windows',
    enquireFinish: 'Ivory Weave (light neutral fabric)',
  },
  {
    id: 'boucle',
    label: 'Chalk Bouclé',
    fabric: 'Textured wool-blend bouclé · curved silhouette',
    note: 'Soft nubby bouclé texture that pairs naturally with travertine and pale oak (curved setting reference).',
    swatch: '#f1ece1',
    image: '/images/rooms/living-boucle.webp',
    alt: 'Concept setting with curved cream bouclé seating in soft daylight',
    enquireFinish: 'Chalk Bouclé',
  },
];

export function initLivingWorld(mainEl) {
  const cleanups = [];
  const sofa = pieceById('owerri-sofa') || piecesByRoom('living-room')[0];
  const livingPieces = piecesByRoom('living-room');

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'wlv-hero' }, [
    createElement('div', { class: 'container-shell wlv-hero__grid' }, [
      createElement('div', { class: 'wlv-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.01 · Living room · The gathering floor']),
        createElement('h1', { class: 'wlv-hero__title' }, ['Rooms that hold people.']),
        createElement('p', { class: 'wlv-hero__body' }, [
          'Deep-seated sofas, honest stone tables and timber built to be lived on rather than looked after. ' +
            'Cut, joined and upholstered by hand in Owerri, then delivered and placed in your room.',
        ]),
        createElement('div', { class: 'wlv-hero__ctas' }, [
          createElement('a', { href: '#living-pieces', class: 'yw-btn yw-btn--cream' }, [
            'Shop 5 Living Pieces',
          ]),
          enquiryLink(
            { intent: 'room', about: 'a new living room', from: 'living-room' },
            'Design my living room',
            'yw-btn yw-btn--ghost-light'
          ),
        ]),
        createElement('ul', { class: 'wlv-hero__facts' }, [
          createElement('li', {}, ['Indicative NGN prices · confirmed in writing']),
          createElement('li', {}, ['5–7 weeks typical made-to-order lead']),
          createElement('li', {}, ['Custom lengths & fabrics']),
        ]),
      ]),
      createElement('div', { class: 'wlv-hero__stage' }, [
        createElement('figure', { class: 'wlv-hero__arch' }, [
          localImg(
            '/images/rooms/living-alcove-portrait.webp',
            'Emerald velvet sofa set against warm ochre plaster with arched niches',
            'wlv-hero__arch-img',
            { loading: 'eager' }
          ),
          createElement('p', { class: 'yw-caption' }, [
            'Concept setting · styling study',
          ]),
        ]),
        createElement('div', { class: 'wlv-hero__tag' }, [
          createElement('span', { class: 'wlv-hero__tag-label' }, ['The Owerri Sofa']),
          createElement('span', { class: 'wlv-hero__tag-price' }, [
            `${sofa.priceNote} ${formatNaira(sofa.price)}`,
          ]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Upholstery mood stage ---------- */
  const stageImg = localImg(FINISHES[0].image, FINISHES[0].alt, 'wlv-moods__photo', {
    loading: 'eager',
  });
  const fabricTitle = createElement('h3', { class: 'wlv-moods__fabric-title' }, [
    FINISHES[0].label,
  ]);
  const fabricLabel = createElement('p', { class: 'wlv-moods__fabric-meta' }, [
    FINISHES[0].fabric,
  ]);
  const fabricNote = createElement('p', { class: 'wlv-moods__note' }, [FINISHES[0].note]);
  const moodEnquire = enquiryLink(
    { intent: 'piece', about: `The Owerri Sofa in ${FINISHES[0].enquireFinish}`, from: 'living-room' },
    'Enquire in this fabric',
    'yw-btn yw-btn--dark'
  );

  const swatchBtns = FINISHES.map((finish, i) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `wlv-swatch${i === 0 ? ' is-active' : ''}`,
        'aria-pressed': i === 0 ? 'true' : 'false',
      },
      [
        createElement('span', {
          class: 'wlv-swatch__chip',
          style: `background-color: ${finish.swatch};`,
          'aria-hidden': 'true',
        }),
        createElement('span', { class: 'wlv-swatch__label' }, [finish.label]),
      ]
    );
    btn.addEventListener('click', () => selectFinish(finish));
    return { finish, btn };
  });

  function selectFinish(finish) {
    swatchBtns.forEach(({ finish: f, btn }) => {
      const match = f.id === finish.id;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    const dims = mediaSize(finish.image) || { width: 1200, height: 900 };
    stageImg.src = asset(finish.image);
    stageImg.setAttribute('width', String(dims.width));
    stageImg.setAttribute('height', String(dims.height));
    stageImg.alt = finish.alt;
    fabricTitle.textContent = finish.label;
    fabricLabel.textContent = finish.fabric;
    fabricNote.textContent = finish.note;
    moodEnquire.setAttribute(
      'href',
      enquiryHref({
        intent: 'piece',
        about: `The Owerri Sofa in ${finish.enquireFinish}`,
        from: 'living-room',
      })
    );
  }

  const sofaQvBtn = createElement('button', { type: 'button', class: 'yw-btn yw-btn--outline-dark' }, [
    'Quick View the Sofa',
  ]);
  sofaQvBtn.addEventListener('click', () =>
    getQuickView().open(
      pieceToQv(sofa, {
        material: 'Performance velvet, brushed metal detail, kiln-dried hardwood frame',
        fromSlug: 'living-room',
      }),
      sofaQvBtn
    )
  );

  const moodsSection = createElement('section', { class: 'wlv-moods', id: 'living-finishes' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['The Owerri Sofa · Upholstery studies']),
          createElement('h2', { class: 'yw-title' }, ['One frame, four temperaments.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          `Kiln-dried hardwood frame, feather-wrapped cushions. ${sofa.dimensions}. `,
          `From ${formatNaira(sofa.price)} · ${sofa.leadTime}.`,
        ]),
      ]),
      createElement('div', { class: 'wlv-moods__grid' }, [
        createElement('div', { class: 'wlv-moods__stage' }, [
          stageImg,
          createElement('p', { class: 'yw-caption yw-caption--dark' }, [
            'Concept setting · styling study showing room colour context',
          ]),
        ]),
        createElement('div', { class: 'wlv-moods__panel' }, [
          createElement('p', { class: 'wlv-moods__swatch-hint' }, [
            'Select a fabric mood (room photos illustrate setting & light):',
          ]),
          createElement(
            'div',
            { class: 'wlv-swatches', role: 'group', 'aria-label': 'Choose upholstery mood' },
            swatchBtns.map(({ btn }) => btn)
          ),
          fabricTitle,
          fabricLabel,
          fabricNote,
          createElement('p', { class: 'wlv-moods__lead' }, [
            `${sofa.leadTime} · Indicative ${formatNaira(sofa.price)} (${sofa.priceNote.toLowerCase()})`,
          ]),
          createElement('div', { class: 'wlv-moods__actions' }, [sofaQvBtn, moodEnquire]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(moodsSection);

  /* ---------- Commerce grid (all 5 pieces) ---------- */
  const cards = livingPieces.map((piece, idx) =>
    pieceCard(piece, {
      indexLabel: `L.0${idx + 1}`,
      className: idx === 0 ? 'yw-card--span2' : '',
      showStory: idx === 0,
      fromSlug: 'living-room',
    })
  );

  const gridSection = createElement('section', { class: 'wlv-grid-section yf-room--light', id: 'living-pieces' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Shop the living room · 5 pieces']),
          createElement('h2', { class: 'yw-title' }, ['Pieces for the floor plan.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Indicative NGN prices include standard finish choices. Custom spans, stone tops and special fabrics are quoted in writing before production.',
        ]),
      ]),
      createElement('div', { class: 'yw-commerce-grid wlv-grid' }, cards),
      createElement('div', { class: 'wlv-swatch-strip' }, [
        createElement('figure', { class: 'wlv-swatch-strip__media' }, [
          localImg(
            '/images/rooms/material-swatches.webp',
            'Flat lay of fabric weaves, timber samples and stone swatches on a designer table',
            'wlv-swatch-strip__img'
          ),
        ]),
        createElement('div', { class: 'wlv-swatch-strip__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Swatches · 24 Egbu Road']),
          createElement('h3', { class: 'wlv-swatch-strip__title' }, ['Feel the cloth in person first.']),
          createElement('p', {}, [
            'Visit 24 Egbu Road, Owerri to feel pile weight, weave and timber stains in natural light — or request our fabric box with your enquiry.',
          ]),
          enquiryLink(
            { intent: 'visit', about: 'seeing living room fabrics in the showroom', from: 'living-room' },
            'Arrange a fabric visit',
            'yw-btn yw-btn--dark'
          ),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(gridSection);

  mountNextWorld(mainEl, 'living-room');
  gentleReveal(hero, '.wlv-hero__copy > *', { y: 22, stagger: 0.06 });
  gentleReveal(gridSection, '.yw-card', { y: 26, stagger: 0.07 });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
