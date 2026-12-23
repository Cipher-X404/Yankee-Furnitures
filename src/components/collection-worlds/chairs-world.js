/**
 * Accent Chairs World — "The Four Soloists" (02.03)
 * Palette: theatre curtain espresso + spotlight amber on velvet.
 * Signature interaction: monologue stage selector with side-by-side comparison grid.
 */

import { createElement } from '@utils/dom.js';
import { formatNaira } from '@utils/format.js';
import { piecesByRoom } from '@data/pieces.js';
import { mediaSize } from '@data/media-dims.js';
import {
  asset,
  localImg,
  pieceCard,
  enquiryLink,
  enquiryHref,
  mountNextWorld,
  gentleReveal,
  getQuickView,
} from './shared.js';

export function initChairsWorld(mainEl) {
  const cleanups = [];
  const chairs = piecesByRoom('accent-chairs');

  function openChairQv(chair, btn) {
    getQuickView().open(
      {
        title: chair.name,
        eyebrow: `${chair.role.toUpperCase()} · ACCENT CHAIRS`,
        image: chair.image,
        imageAlt: chair.imageAlt,
        material: chair.provenance?.material || chair.specs,
        dimensions: chair.dimensions,
        price: chair.price,
        priceNote: chair.priceNote,
        availability: chair.availability,
        leadTime: chair.leadTime,
        story: `${chair.voice} — ${chair.story}`,
        note: 'Studio and room photographs show this silhouette in context. Choice of fabric and finish can be specified on order.',
        fromSlug: 'accent-chairs',
      },
      btn
    );
  }

  /* ---------- Hero + 4-up mini lineup ---------- */
  const hero = createElement('section', { class: 'wch-hero' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'wch-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.03 · Accent chairs · The soloists']),
        createElement('h1', { class: 'wch-hero__title' }, ['Every chair has a voice.']),
        createElement('p', { class: 'wch-hero__body' }, [
          'Four standalone silhouettes — one for the book you finish at 2am, one for conversation, ' +
            'one for the afternoon sun, and one that refuses to blend in.',
        ]),
      ]),
      createElement(
        'div',
        { class: 'wch-lineup', 'aria-label': 'Jump to one of the four accent chairs' },
        chairs.map((c, i) =>
          createElement('a', { href: '#chair-selector', class: 'wch-lineup__item', 'data-chair-jump': String(i) }, [
            createElement('div', { class: 'wch-lineup__frame' }, [
              localImg(c.image, c.imageAlt, 'wch-lineup__img', { loading: i === 0 ? 'eager' : 'lazy' }),
            ]),
            createElement('span', { class: 'wch-lineup__num' }, [`0${i + 1}`]),
            createElement('span', { class: 'wch-lineup__name' }, [c.name]),
          ])
        )
      ),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Spotlight Monologue Stage ---------- */
  let current = 0;
  const heroImg = localImg(chairs[0].image, chairs[0].imageAlt, 'wch-stage__img', { loading: 'eager' });
  const eyebrowEl = createElement('p', { class: 'wch-stage__eyebrow' }, [chairs[0].role.toUpperCase()]);
  const titleEl = createElement('h2', { class: 'wch-stage__title' }, [chairs[0].name]);
  const voiceEl = createElement('p', { class: 'wch-stage__voice' }, [chairs[0].voice]);
  const storyEl = createElement('p', { class: 'wch-stage__story' }, [chairs[0].story]);
  const specsEl = createElement('p', { class: 'wch-stage__specs' }, [chairs[0].specs]);
  const dimsEl = createElement('p', { class: 'wch-stage__dims' }, [chairs[0].dimensions]);
  const priceEl = createElement('span', { class: 'wch-stage__price' }, [formatNaira(chairs[0].price)]);
  const leadEl = createElement('p', { class: 'wch-stage__lead' }, [
    `${chairs[0].availability} · ${chairs[0].leadTime}`,
  ]);
  const enqLink = enquiryLink(
    { intent: 'piece', about: chairs[0].name, from: 'accent-chairs' },
    'Enquire about this chair',
    'yw-btn yw-btn--amber'
  );
  const qvBtn = createElement('button', { type: 'button', class: 'yw-btn yw-btn--ghost-light' }, [
    'Quick View',
  ]);
  qvBtn.addEventListener('click', () => openChairQv(chairs[current], qvBtn));

  const setTabs = chairs.map((chair, i) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `wch-tab${i === 0 ? ' is-active' : ''}`,
        'aria-pressed': i === 0 ? 'true' : 'false',
      },
      [
        createElement('span', { class: 'wch-tab__num' }, [`0${i + 1}`]),
        createElement('span', { class: 'wch-tab__label' }, [chair.name.replace(/^The /, '')]),
      ]
    );
    btn.addEventListener('click', () => selectChair(i));
    return btn;
  });

  function selectChair(index) {
    current = Math.max(0, Math.min(chairs.length - 1, index));
    const c = chairs[current];
    setTabs.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === current);
      btn.setAttribute('aria-pressed', String(i === current));
    });
    heroImg.src = asset(c.image);
    const dims = mediaSize(c.image) || { width: 900, height: 1100 };
    heroImg.setAttribute('width', String(dims.width));
    heroImg.setAttribute('height', String(dims.height));
    heroImg.alt = c.imageAlt;
    eyebrowEl.textContent = c.role.toUpperCase();
    titleEl.textContent = c.name;
    voiceEl.textContent = c.voice;
    storyEl.textContent = c.story;
    specsEl.textContent = c.specs;
    dimsEl.textContent = c.dimensions;
    priceEl.textContent = formatNaira(c.price);
    leadEl.textContent = `${c.availability} · ${c.leadTime}`;
    const noteEl = selectorSection.querySelector('.wch-stage__price-note');
    if (noteEl) noteEl.textContent = `${c.priceNote} `;
    enqLink.textContent = `Enquire about ${c.name}`;
    enqLink.setAttribute(
      'href',
      enquiryHref({ intent: 'piece', about: c.name, from: 'accent-chairs' })
    );
  }

  // Hero mini lineup anchors also switch spotlight when clicked
  hero.querySelectorAll('[data-chair-jump]').forEach((a) => {
    a.addEventListener('click', () => {
      selectChair(Number(a.getAttribute('data-chair-jump')) || 0);
    });
  });

  const prevBtn = createElement('button', { type: 'button', class: 'wch-step-btn', 'aria-label': 'Previous chair' }, [
    createElement('i', { class: 'ri-arrow-left-line', 'aria-hidden': 'true' }),
  ]);
  const nextBtn = createElement('button', { type: 'button', class: 'wch-step-btn', 'aria-label': 'Next chair' }, [
    createElement('i', { class: 'ri-arrow-right-line', 'aria-hidden': 'true' }),
  ]);
  prevBtn.addEventListener('click', () => selectChair((current + chairs.length - 1) % chairs.length));
  nextBtn.addEventListener('click', () => selectChair((current + 1) % chairs.length));

  const selectorSection = createElement('section', { class: 'wch-selector', id: 'chair-selector' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'wch-tabs', role: 'group', 'aria-label': 'Select a chair on stage' }, setTabs),
      createElement('div', { class: 'wch-stage' }, [
        createElement('div', { class: 'wch-stage__media' }, [
          heroImg,
          createElement('span', { class: 'wch-stage__spot', 'aria-hidden': 'true' }),
        ]),
        createElement('div', { class: 'wch-stage__panel' }, [
          eyebrowEl,
          titleEl,
          voiceEl,
          storyEl,
          specsEl,
          dimsEl,
          createElement('div', { class: 'wch-stage__price-row' }, [
            createElement('span', { class: 'wch-stage__price-note' }, [
              `${chairs[current].priceNote} `,
            ]),
            priceEl,
          ]),
          leadEl,
          createElement('div', { class: 'wch-stage__actions' }, [qvBtn, enqLink]),
          createElement('div', { class: 'wch-stage__pager' }, [
            prevBtn,
            createElement('span', { class: 'wch-stage__pager-hint' }, ['Browse all four soloists']),
            nextBtn,
          ]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(selectorSection);

  /* ---------- Compare all four ---------- */
  const compareCards = chairs.map((c, i) =>
    pieceCard(c, {
      nameTag: 'p',
      indexLabel: `0${i + 1}`, 
      badge: c.mood || '',
      metaLine: c.provenance?.material || 'Upholstered timber',
      dimsLine: c.dimensions,
      showStory: false,
      fromSlug: 'accent-chairs',
    })
  );
  const gridSection = createElement('section', { class: 'wch-compare yf-room--light' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Side by side · Specifications and prices']),
          createElement('h2', { class: 'yw-title' }, ['Four on the floor.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Prices shown per chair (each). Buy one as a punctuation mark or four around a coffee table. Fabric and timber finishes can be tailored.',
        ]),
      ]),
      createElement('div', { class: 'yw-commerce-grid wch-grid' }, compareCards),
      createElement('div', { class: 'wch-context-strip' }, [
        createElement('figure', { class: 'wch-context-strip__media' }, [
          localImg(
            '/images/rooms/chair-conversation-room.webp',
            'Concept lounge setting with curved cream sofas arranged for conversation',
            'wch-context-strip__img'
          ),
          createElement('p', { class: 'yw-caption yw-caption--dark' }, [
            'Concept setting · styling study',
          ]),
        ]),
        createElement('div', { class: 'wch-context-strip__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Pairing notes']),
          createElement('h3', { class: 'wch-context-strip__title' }, ['Mix by shape, not just colour.']),
          createElement('p', {}, [
            'Pair a boxy timber-arm chair with a round barrel silhouette, or balance deep leather with woven cane. Keep seat heights within 4cm of each other so conversation flows naturally.',
          ]),
          enquiryLink(
            { intent: 'room', about: 'choosing accent chairs for my room', from: 'accent-chairs' },
            'Ask for pairing advice',
            'yw-btn yw-btn--dark'
          ),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(gridSection);

  mountNextWorld(mainEl, 'accent-chairs');
  gentleReveal(selectorSection, '.wch-stage__panel > *', { y: 18, stagger: 0.05 });
  gentleReveal(gridSection, '.yw-card', { y: 24, stagger: 0.07 });

  return () => cleanups.forEach((fn) => fn());
}
