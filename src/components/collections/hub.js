/**
 * Collections Hub — "Seven Offerings, One House" (/collections/)
 * Clean rebuild around all seven offerings in COLLECTION_ROOMS:
 *   - Directory board linking to each of the 7 offerings (Paintings 02.07, Interior Design 02.08)
 *   - The Salon spotlight (original oil paintings in CSS mouldings)
 *   - Working material filters across the 6 non-place room worlds
 *   - Interior Design always shown as its own studio-service band (never filtered to zero)
 */

import { createElement } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { COLLECTION_ROOMS, MATERIAL_FILTERS } from '@data/rooms.js';
import { ARTWORKS } from '@data/artworks.js';
import {
  localImg,
  framedArt,
  routeLink,
  gentleReveal,
} from '../collection-worlds/shared.js';
import { roomPriceHint } from '@utils/price-hints.js';

const COUNT_LABELS = {
  'living-room': '5 pieces',
  dining: 'Table + 3 settings',
  'accent-chairs': '4 chairs',
  lighting: '5 fixtures',
  decor: '9 objects',
  paintings: '11 works',
};

export function initCollectionsHub(mainEl) {
  const roomOfferings = COLLECTION_ROOMS.filter((r) => !r.isPlace); // 6 worlds incl. Paintings
  const studioRoom = COLLECTION_ROOMS.find((r) => r.isPlace) || COLLECTION_ROOMS[COLLECTION_ROOMS.length - 1];
  const allOfferings = COLLECTION_ROOMS; // 7 in catalogue order (Paintings before Interior Design)

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'hub2-hero yf-room--light' }, [
    createElement('div', { class: 'container-shell hub2-hero__grid' }, [
      createElement('div', { class: 'hub2-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['Collections · Owerri, Nigeria']),
        createElement('h1', { class: 'hub2-hero__title' }, ['Seven offerings in one house.']),
        createElement('p', { class: 'hub2-hero__body' }, [
          'Six rooms of furniture, light, objects and original paintings — plus an interior design studio ' +
            'that draws them into one home. Each offering is its own world, with real dimensions, indicative ' +
            'prices and a direct line to our workshop.',
        ]),
        createElement('div', { class: 'hub2-hero__ctas' }, [
          createElement('a', { href: '#offerings', class: 'yw-btn yw-btn--dark' }, [
            'Browse the Rooms',
          ]),
          routeLink('/collections/paintings/', 'New: Enter The Salon', 'yw-btn yw-btn--outline-dark'),
        ]),
      ]),
      createElement('nav', { class: 'hub2-board', 'aria-label': 'Directory of all seven offerings' }, [
        createElement('div', { class: 'hub2-board__head' }, [
          createElement('span', {}, ['DIRECTORY']),
          createElement('span', {}, ['7 OFFERINGS']),
        ]),
        createElement(
          'ol',
          { class: 'hub2-board__list' },
          allOfferings.map((r) =>
            createElement('li', { class: r.slug === 'paintings' ? 'is-salon' : '' }, [
              createElement('a', { href: resolveRoute(r.url), class: 'hub2-board__link' }, [
                createElement('span', { class: 'hub2-board__index' }, [r.index]),
                createElement('span', { class: 'hub2-board__name' }, [r.name]),
                r.slug === 'paintings'
                  ? createElement('span', { class: 'hub2-board__new' }, ['New'])
                  : null,
                createElement('span', { class: 'hub2-board__arrow', 'aria-hidden': 'true' }, ['↗']),
              ]),
            ])
          )
        ),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Paintings Spotlight ---------- */
  const featuredIds = ['portrait-regal', 'painting-terra-echoes', 'portrait-mother-child'];
  const featured = featuredIds
    .map((id) => ARTWORKS.find((a) => a.id === id))
    .filter(Boolean);

  const originals = ARTWORKS.filter((a) => a.availability !== 'Painted to Commission');
  const minOriginal = originals.length ? Math.min(...originals.map((a) => a.price)) : null;

  const salonSpot = createElement('section', { class: 'hub2-salon', 'aria-label': 'Featured offering — Paintings and Portraits in The Salon' }, [
    createElement('div', { class: 'container-shell hub2-salon__grid' }, [
      createElement('div', { class: 'hub2-salon__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['SPOTLIGHT · 02.07 · PAINTINGS & PORTRAITS']),
        createElement('h2', { class: 'hub2-salon__title' }, ['Now hanging: The Salon.']),
        createElement('p', { class: 'hub2-salon__body' }, [
          'The house’s seventh offering — a proper painting room. Original oil portraits, landscapes and ' +
            'still lifes, and family portraits painted to order from your photographs in Owerri. ' +
            (minOriginal !== null ? `Originals from ₦${minOriginal.toLocaleString('en-NG')}.` : ''),
        ]),
        createElement('ul', { class: 'hub2-salon__list' }, [
          createElement('li', {}, ['Originals · 1 of 1 oil on canvas, framed to hang']),
          createElement('li', {}, ['Portrait commissions from 60 × 75 cm to family canvases']),
          createElement('li', {}, ['Seen in person at 24 Egbu Road, Owerri']),
        ]),
        createElement('div', { class: 'hub2-salon__ctas' }, [
          routeLink('/collections/paintings/', 'Enter The Salon', 'yw-btn yw-btn--cream'),
          routeLink(
            '/collections/paintings/#commission',
            'How Portrait Commissions Work',
            'yw-btn yw-btn--ghost-light'
          ),
        ]),
      ]),
      createElement('div', { class: 'hub2-salon__hang' }, [
        ...featured.map((art) =>
          createElement(
            'a',
            {
              href: resolveRoute(`/collections/paintings/#${art.id}`),
              class: 'hub2-salon__work',
              'aria-label': `View ${art.title} in The Salon`,
            },
            [
              framedArt(art),
              createElement('span', { class: 'hub2-salon__cap' }, [
                createElement('strong', {}, [art.title]),
                createElement('span', {}, [`${art.dimensions} · ${art.medium}`]),
              ]),
            ]
          )
        ),
      ]),
    ]),
  ]);
  mainEl.appendChild(salonSpot);

  /* ---------- Six Room Worlds with Working Material Filter ---------- */
  const cardsGrid = createElement('div', { class: 'hub2-grid' });
  const countText = createElement('p', { class: 'hub2-count', 'aria-live': 'polite' }, [
    `Showing all ${roomOfferings.length} room worlds`,
  ]);

  function labelForMaterial(matId) {
    return MATERIAL_FILTERS.find((m) => m.id === matId)?.label || matId;
  }

  function renderCards(matId = 'all') {
    let matches =
      matId === 'all'
        ? roomOfferings.slice()
        : roomOfferings.filter((r) => (r.materials || []).includes(matId));

    // Guard: never leave the visitor with an empty wall
    const usedFallback = matches.length === 0;
    if (usedFallback) matches = roomOfferings.slice();

    cardsGrid.replaceChildren(
      ...matches.map((room) =>
        createElement('article', { class: 'hub2-card' }, [
          createElement('a', { href: resolveRoute(room.url), class: 'hub2-card__media-link' }, [
            room.slug === 'paintings'
              ? createElement('div', { class: 'hub2-card__artbox' }, [
                  framedArt(
                    {
                      image: room.image,
                      imageAlt: room.imageAlt,
                      frame: 'gold',
                      hasMat: false,
                    }
                  ),
                ])
              : createElement('div', { class: 'hub2-card__photo' }, [
                  localImg(room.image, room.imageAlt, 'hub2-card__img'),
                ]),
          ]),
          createElement('div', { class: 'hub2-card__body' }, [
            createElement('div', { class: 'hub2-card__meta' }, [
              createElement('span', { class: 'hub2-card__index' }, [room.index]),
              createElement('span', { class: 'hub2-card__count' }, [
                COUNT_LABELS[room.slug] || `${room.pieceCount || ''}`,
              ]),
            ]),
            createElement('h3', { class: 'hub2-card__title' }, [
              createElement('a', { href: resolveRoute(room.url) }, [room.name]),
            ]),
            createElement('p', { class: 'hub2-card__price', 'aria-label': `${room.name} starting price` }, [
              roomPriceHint(room.slug),
            ]),
            createElement('p', { class: 'hub2-card__concept' }, [room.concept]),
            createElement(
              'ul',
              { class: 'hub2-card__tags', 'aria-label': `${room.name} key materials` },
              (room.materials || []).map((m) =>
                createElement('li', { class: m === matId ? 'is-match' : '' }, [labelForMaterial(m)])
              )
            ),
            createElement('a', { href: resolveRoute(room.url), class: 'hub2-card__cta' }, [
              room.slug === 'paintings' ? 'Enter The Salon' : `Step into ${room.name}`,
            ]),
          ]),
        ])
      )
    );

    countText.textContent =
      matId === 'all'
        ? `Showing all ${roomOfferings.length} room worlds`
        : usedFallback
          ? `Showing all room worlds (no direct filter subset for ${labelForMaterial(matId)})`
          : `Showing ${matches.length} ${matches.length === 1 ? 'room world' : 'room worlds'} featuring ${labelForMaterial(matId)}`;

    // Highlight matching materials in cards
    cardsGrid.querySelectorAll('.hub2-card__tags li').forEach((chip) => {
      if (matId !== 'all' && chip.textContent === labelForMaterial(matId)) chip.classList.add('is-match');
    });
  }

  const filterButtons = [
    { id: 'all', label: 'All Materials' },
    ...MATERIAL_FILTERS,
  ].map((f, idx) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `hub2-filter${idx === 0 ? ' is-active' : ''}`,
        'data-material': f.id,
        'aria-pressed': idx === 0 ? 'true' : 'false',
      },
      [f.label]
    );
    btn.addEventListener('click', () => {
      cardsGrid.parentElement
        .querySelectorAll('.hub2-filter')
        .forEach((b) => {
          const onNow = b.getAttribute('data-material') === f.id;
          b.classList.toggle('is-active', onNow);
          b.setAttribute('aria-pressed', String(onNow));
        });
      renderCards(f.id);
    });
    return btn;
  });

  renderCards('all');

  const dirSection = createElement('section', { class: 'hub2-dir yf-room--light', id: 'offerings' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['THE SIX ROOM WORLDS · FILTER BY MATERIAL']),
          createElement('h2', { class: 'yw-title' }, ['Choose a room by its feel.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Filter the furniture, lighting, decor and painting worlds by their main materials below. Interior Design follows on its own line as a studio service.',
        ]),
      ]),
      createElement('div', { class: 'hub2-filters-bar' }, [
        createElement('div', { class: 'hub2-filters', role: 'group', 'aria-label': 'Filter rooms by material' }, filterButtons),
        countText,
      ]),
      cardsGrid,
      /* Interior Design studio service band — ALWAYS rendered, independent of material filters */
      createElement('div', { class: 'hub2-studio', id: 'interior-design-service' }, [
        createElement('div', { class: 'hub2-studio__text' }, [
          createElement('p', { class: 'yw-eyebrow' }, [
            `${studioRoom.index} · STUDIO SERVICE · NOT A SINGLE OBJECT`,
          ]),
          createElement('h3', { class: 'hub2-studio__title' }, [`${studioRoom.name} — ${studioRoom.roomName}.`]),
          createElement('p', { class: 'hub2-studio__body' }, [
            studioRoom.concept +
              ' Our designers draw layouts, specify finishes and lighting, build furniture and hang original art — quoted per project.',
          ]),
          createElement('div', { class: 'hub2-studio__actions' }, [
            routeLink(studioRoom.url, 'See Interior Design', 'yw-btn yw-btn--amber'),
            routeLink(`${studioRoom.url}#brief-builder`, 'Build a Room Brief', 'yw-btn yw-btn--ghost-light'),
          ]),
        ]),
        createElement('figure', { class: 'hub2-studio__media' }, [
          localImg(studioRoom.image, studioRoom.imageAlt, 'hub2-studio__img'),
          createElement('p', { class: 'yw-caption' }, [
            'Material library · specification samples',
          ]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(dirSection);

  /* ---------- Gallery & Showroom doorways ---------- */
  const closing = createElement('section', { class: 'hub2-doors' }, [
    createElement('div', { class: 'container-shell hub2-doors__grid' }, [
      createElement('a', { href: resolveRoute('/gallery/'), class: 'hub2-door' }, [
        createElement('div', { class: 'hub2-door__media' }, [
          localImg('/images/rooms/foyer-chandelier.webp', 'Double-height room with sculptural chandelier', 'hub2-door__img'),
        ]),
        createElement('div', { class: 'hub2-door__body' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Archive']),
          createElement('h3', { class: 'hub2-door__title' }, ['See them in the Gallery']),
          createElement('p', {}, ['Photographs of our collections — with a Paintings filter and fullscreen viewer.']),
          createElement('span', { class: 'hub2-door__go' }, ['Open Gallery']),
        ]),
      ]),
      createElement('a', { href: resolveRoute('/gallery/showroom/'), class: 'hub2-door' }, [
        createElement('div', { class: 'hub2-door__media' }, [
          localImg('/images/rooms/living-dark-lounge.webp', 'Warm lounge interior at dusk', 'hub2-door__img'),
        ]),
        createElement('div', { class: 'hub2-door__body' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['24 EGBU ROAD · MON–SAT']),
          createElement('h3', { class: 'hub2-door__title' }, ['Stand in front of it in Owerri']),
          createElement('p', {}, ['Sit every chair and view original paintings in real daylight at our showroom.']),
          createElement('span', { class: 'hub2-door__go' }, ['Plan your visit']),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(closing);

  gentleReveal(hero, '.hub2-board__list li', { y: 12, stagger: 0.05 });
  gentleReveal(salonSpot, '.hub2-salon__work', { y: 28, stagger: 0.1 });

  return () => {};
}
