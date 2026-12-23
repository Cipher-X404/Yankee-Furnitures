/**
 * Paintings & Portraits — "The Salon" (/collections/paintings/, 02.07)
 * Single source of works: @data/artworks.js (11 works, SALON_FILTERS).
 * Artwork integrity: every painting is rendered at natural width:auto / height:auto
 * inside CSS moulding frames (+ optional linen mat). Never cropped, never stretched.
 *
 * Honest labelling:
 *   - Originals are sold as studio original works (`Original · 1 of 1`).
 *   - `The Teal Gele` is labelled transparently as a commission reference
 *     (`Commission from` — painted to order in that spirit).
 *   - Portrait commission photography is labelled as style/brushwork reference,
 *     never passed off as finished past-client portraits.
 */

import { createElement } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { formatNaira } from '@utils/format.js';
import { ARTWORKS, SALON_FILTERS, artworksByTag } from '@data/artworks.js';
import { refreshScrollTriggers } from '@animations/animation-utils.js';
import {
  localImg,
  framedArt,
  enquiryLink,
  enquiryHref,
  routeLink,
  mountNextWorld,
  gentleReveal,
  getQuickView,
} from './shared.js';

const TIERS = [
  {
    id: 'single',
    label: 'Single Portrait',
    dims: '60 × 75 cm',
    price: 950000,
    lead: '6–8 weeks',
    about: 'single-sitter',
    refImage: '/images/art/portrait-regal.webp',
    refAlt: 'Oil portrait brushwork study of a woman in a rust-orange gele',
  },
  {
    id: 'couple',
    label: 'Couple Portrait',
    dims: '90 × 120 cm',
    price: 1650000,
    lead: '8–10 weeks',
    about: 'couple',
    refImage: '/images/art/portrait-couple.webp',
    refAlt: 'Oil portrait style reference of a couple in navy and terracotta attire',
  },
  {
    id: 'family',
    label: 'Family or Heirloom Canvas',
    dims: '120 × 150 cm',
    price: 2650000,
    lead: '10–12 weeks',
    about: 'family',
    refImage: '/images/art/portrait-mother-child.webp',
    refAlt: 'Oil portrait brushwork reference of a mother and child in warm light',
  },
];

const PALETTES = [
  { id: 'umber', label: 'Warm umber & gold', short: 'warm umber & gold' },
  { id: 'indigo', label: 'Deep indigo & ochre', short: 'indigo & ochre' },
  { id: 'earth', label: 'Soft neutral earths', short: 'neutral earths' },
  { id: 'heritage', label: 'Rich heritage textiles', short: 'rich textile colour' },
];

const FRAMES = [
  { id: 'oak', label: 'Natural oak + linen mat', shortLabel: 'oak & mat', delta: 0, hasMat: true },
  { id: 'walnut', label: 'Walnut moulding', shortLabel: 'walnut frame', delta: 85000, hasMat: false },
  { id: 'gold', label: 'Antique gold moulding', shortLabel: 'antique gold frame', delta: 120000, hasMat: false },
  { id: 'unframed', label: 'Rolled canvas (no frame)', shortLabel: 'rolled canvas', delta: -45000, hasMat: false },
];

export function initSalonWorld(mainEl) {
  const cleanups = [];

  function openArtQv(art, trigger) {
    getQuickView().open(
      {
        title: art.title,
        eyebrow: `THE SALON · ${art.tagLabel.toUpperCase()} · ${art.year}`,
        isArt: true,
        artwork: art,
        material: art.medium,
        dimensions: `${art.dimensions} (canvas size)`,
        price: art.price,
        priceNote: art.priceNote,
        availability: art.availability,
        leadTime: art.leadTime,
        story: art.story,
        note: `Placement suggestion: ${art.placement} Every original is supplied ready to hang in your chosen moulding (moulding finish and mat confirmed on order). Frame shown is a styling preview.`,
        roomUrl: '/collections/interior-design/',
        roomLabel: 'Pair with Interior Design',
        enquireAbout:
          art.availability === 'Painted to Commission'
            ? `a portrait commission in the spirit of ${art.title}`
            : `${art.title} (${art.dimensions})`,
        fromSlug: 'paintings',
      },
      trigger
    );
  }

  /* ---------- Hero (oxblood gallery wall + triptych hang) ---------- */
  const heroArts = [
    ARTWORKS.find((a) => a.id === 'portrait-heirloom'),
    ARTWORKS.find((a) => a.id === 'portrait-regal'),
    ARTWORKS.find((a) => a.id === 'painting-dancer'),
  ].filter(Boolean);

  const hero = createElement('section', { class: 'wsl-hero', id: 'salon-top' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'wsl-hero__intro' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.07 · PAINTINGS & PORTRAITS · OWERRI']),
        createElement('h1', { class: 'wsl-hero__title' }, ['The Salon.']),
        createElement('p', { class: 'wsl-hero__body' }, [
          'Original oil paintings and portraits painted to order from your photographs. ' +
            'Works chosen for Nigerian light, Nigerian homes and generations of walls.',
        ]),
        createElement('div', { class: 'wsl-hero__ctas' }, [
          // Plain same-page hash links (never passed through resolveRoute)
          createElement('a', { href: '#salon-wall', class: 'yw-btn yw-btn--cream' }, [
            `View the ${ARTWORKS.length} Works`,
          ]),
          createElement('a', { href: '#commission', class: 'yw-btn yw-btn--ghost-light' }, [
            'Commission a Portrait',
          ]),
        ]),
      ]),
      createElement(
        'div',
        { class: 'wsl-hero__hang', role: 'list', 'aria-label': 'Three highlights from The Salon' },
        heroArts.map((art, i) =>
          createElement(
            'a',
            {
              href: `#${art.id}`,
              class: `wsl-hero__piece wsl-hero__piece--${i + 1}`,
              'aria-label': `See ${art.title} on the Salon wall`,
            },
            [
              createElement('div', { class: 'wsl-hero__frame-wrap' }, [framedArt(art)]),
              createElement('div', { class: 'wsl-hero__label' }, [
                createElement('span', { class: 'wsl-hero__label-title' }, [art.title]),
                createElement('span', { class: 'wsl-hero__label-meta' }, [`${art.medium} · ${art.year}`]),
              ]),
            ]
          )
        )
      ),
      createElement('p', { class: 'wsl-hero__fineprint' }, [
        'Works pictured in suggested moulding frames. Click a painting to jump to its wall label below.',
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- The Salon Wall (all 11 works, SALON_FILTERS) ---------- */
  let activeFilter = 'all';
  const wallGrid = createElement('div', { class: 'wsl-wall__grid' });
  const wallCount = createElement('p', { class: 'wsl-wall__count', 'aria-live': 'polite' }, [
    `Showing ${ARTWORKS.length} of ${ARTWORKS.length} works`,
  ]);

  function buildWallCard(art, idx) {
    const frameBtn = createElement(
      'button',
      {
        type: 'button',
        class: 'wsl-work__open',
        'aria-label': `Quick view painting ${art.title}`,
      },
      [
        createElement('span', { class: 'wsl-work__frame-holder' }, [framedArt(art)]),
      ]
    );
    frameBtn.addEventListener('click', () => openArtQv(art, frameBtn));

    const isCommissionStudy = art.availability === 'Painted to Commission';
    const aboutForEnquire = isCommissionStudy
      ? `a portrait commission in the spirit of ${art.title}`
      : `${art.title} (${art.dimensions})`;

    const qvBtn = createElement('button', { type: 'button', class: 'wsl-work__qv' }, ['Quick View']);
    qvBtn.addEventListener('click', () => openArtQv(art, qvBtn));

    const enqA = enquiryLink(
      { intent: 'piece', about: aboutForEnquire, from: 'paintings' },
      isCommissionStudy ? 'Commission similar' : 'Enquire',
      'wsl-work__enquire'
    );

    return createElement(
      'article',
      {
        class: `wsl-work${art.tag === 'landscapes' ? ' wsl-work--landscape' : ''}`,
        id: art.id,
        'data-tag': art.tag,
      },
      [
        frameBtn,
        createElement('div', { class: 'wsl-label' }, [
          createElement('div', { class: 'wsl-label__top' }, [
            createElement('span', { class: 'wsl-label__tag' }, [art.tagLabel]),
            createElement('span', { class: 'wsl-label__year' }, [art.year]),
          ]),
          createElement('h3', { class: 'wsl-label__title' }, [art.title]),
          createElement('p', { class: 'wsl-label__medium' }, [art.medium]),
          createElement('p', { class: 'wsl-label__dims' }, [
            `${art.dimensions} `,
            createElement('span', { class: 'wsl-label__unit' }, ['canvas size']),
          ]),
          createElement('p', { class: 'wsl-label__lead' }, [art.leadTime]),
          createElement('div', { class: 'wsl-label__price-row' }, [
            createElement('span', { class: 'wsl-label__price-note' }, [art.priceNote]),
            createElement('span', { class: 'wsl-label__price' }, [formatNaira(art.price)]),
          ]),
          showStoryExcerpt(art),
          createElement('div', { class: 'wsl-label__actions' }, [qvBtn, enqA]),
        ]),
      ]
    );
  }

  function showStoryExcerpt(art) {
    return createElement('p', { class: 'wsl-label__story' }, [art.story]);
  }

  function renderWall() {
    const list = artworksByTag(activeFilter);
    wallGrid.replaceChildren(...list.map(buildWallCard));
    const filterObj = SALON_FILTERS.find((f) => f.id === activeFilter);
    wallCount.textContent =
      activeFilter === 'all'
        ? `Showing all ${ARTWORKS.length} works in The Salon`
        : `Showing ${list.length} ${filterObj ? filterObj.label.toLowerCase() : 'works'} (${list.length} of ${ARTWORKS.length})`;
    // Keep consistent card placement without ever stretching art
    try {
      refreshScrollTriggers();
    } catch {
      /* ScrollTrigger optional */
    }
  }

  const filterBar = createElement(
    'div',
    { class: 'wsl-filters', role: 'group', 'aria-label': 'Filter Salon paintings by category' },
    SALON_FILTERS.map((f, i) => {
      const n = artworksByTag(f.id).length;
      const btn = createElement(
        'button',
        {
          type: 'button',
          class: `wsl-filter${f.id === 'all' ? ' is-active' : ''}`,
          'data-filter': f.id,
          'aria-pressed': f.id === 'all' ? 'true' : 'false',
        },
        [
          createElement('span', { class: 'wsl-filter__label' }, [f.label]),
          createElement('span', { class: 'wsl-filter__count' }, [String(n)]),
        ]
      );
      btn.addEventListener('click', () => {
        activeFilter = f.id;
        filterBar.querySelectorAll('.wsl-filter').forEach((other) => {
          const onNow = other.getAttribute('data-filter') === f.id;
          other.classList.toggle('is-active', onNow);
          other.setAttribute('aria-pressed', String(onNow));
        });
        renderWall();
      });
      return btn;
    })
  );

  const wallSection = createElement(
    'section',
    {
      class: 'wsl-wall yf-room--light',
      id: 'salon-wall',
      'aria-label': 'The Salon wall — 11 original paintings and portrait commissions',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'wsl-wall__rail', 'aria-hidden': 'true' }),
        createElement('div', { class: 'yw-section-head wsl-wall__head' }, [
          createElement('div', {}, [
            createElement('p', { class: 'yw-eyebrow' }, [`THE HANG · ${ARTWORKS.length} WORKS IN THE SALON`]),
            createElement('h2', { class: 'yw-title' }, ['Hung to live with.']),
          ]),
          createElement('p', { class: 'yw-section-lead' }, [
            'Originals marked 1 of 1 are unique works in oil on canvas. Our commission reference piece is painted fresh to order. ' +
              'All paintings are delivered framed and ready to hang — moulding finish confirmed with you.',
          ]),
        ]),
        createElement('div', { class: 'wsl-wall__toolbar' }, [filterBar, wallCount]),
        wallGrid,
      ]),
    ]
  );
  renderWall();
  mainEl.appendChild(wallSection);

  /* ---------- Portrait Commission Showcase & Builder (#commission) ---------- */
  let tierId = 'single';
  let paletteId = 'umber';
  let frameId = 'oak';

  const previewWrap = createElement('div', { class: 'wcb-preview__frame' });
  const previewTitle = createElement('h4', { class: 'wcb-preview__title' }, ['']);
  const sumDims = createElement('span', { class: 'wcb-sum__val' }, ['']);
  const sumPalette = createElement('span', { class: 'wcb-sum__val' }, ['']);
  const sumFrame = createElement('span', { class: 'wcb-sum__val' }, ['']);
  const sumLead = createElement('span', { class: 'wcb-sum__val' }, ['']);
  const sumPrice = createElement('strong', { class: 'wcb-sum__price' }, ['']);
  const sumEnquire = createElement('a', { class: 'wcb-sum__btn', id: 'commission-enquire' }, [
    'Enquire about this portrait',
  ]);

  function updateCommission() {
    const tier = TIERS.find((t) => t.id === tierId) || TIERS[0];
    const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];
    const frame = FRAMES.find((f) => f.id === frameId) || FRAMES[0];

    previewWrap.replaceChildren(
      framedArt({
        image: tier.refImage,
        imageAlt: tier.refAlt,
        frame: frame.id === 'unframed' ? 'none' : frame.id,
        hasMat: frame.hasMat,
      })
    );
    previewTitle.textContent = `${tier.label} · reference in ${frame.label.toLowerCase()}`;
    sumDims.textContent = `${tier.label} · ${tier.dims}`;
    sumPalette.textContent = palette.label;
    sumFrame.textContent = frame.label;
    sumLead.textContent = `${tier.lead} (after sketch approval)`;
    sumPrice.textContent = `From ${formatNaira(Math.max(0, tier.price + frame.delta))}`;

    const about = `a ${tier.about} portrait commission (${tier.dims}, ${palette.short}, ${frame.shortLabel})`.slice(0, 115);
    sumEnquire.setAttribute(
      'href',
      enquiryHref({ intent: 'piece', about, from: 'paintings-commission' })
    );
  }

  function buildPillSet(name, items, defaultId, onPick) {
    const wrap = createElement('div', { class: 'wcb-pills', role: 'group', 'aria-label': name });
    const btns = items.map((item) => {
      const btn = createElement(
        'button',
        {
          type: 'button',
          class: `wcb-pill${item.id === defaultId ? ' is-active' : ''}`,
          'aria-pressed': item.id === defaultId ? 'true' : 'false',
          'data-value': item.id,
        },
        [item.label]
      );
      btn.addEventListener('click', () => {
        btns.forEach((b) => {
          const active = b.getAttribute('data-value') === item.id;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        onPick(item.id);
      });
      return btn;
    });
    wrap.append(...btns);
    return wrap;
  }

  const commissionSection = createElement(
    'section',
    { class: 'wcb', id: 'commission', 'aria-label': 'Commission a portrait from your photographs' },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'wcb__intro' }, [
          createElement('div', {}, [
            createElement('p', { class: 'yw-eyebrow' }, ['Portrait commission · Painted from your photographs']),
            createElement('h2', { class: 'wcb__title' }, ['Paint the likeness, not the filter.']),
          ]),
          createElement('p', { class: 'wcb__lead' }, [
            'An anniversary portrait, a couple’s wedding memory painted afresh from separate snapshots, ' +
              'an ancestral photograph brought back in colour: we paint portraits in oil on canvas, ' +
              'made for your family and signed by the painter.',
          ]),
        ]),
        createElement('ol', { class: 'wcb-steps' }, [
          createElement('li', { class: 'wcb-step' }, [
            createElement('span', { class: 'wcb-step__num' }, ['01']),
            createElement('h3', { class: 'wcb-step__title' }, ['Send clear photographs']),
            createElement('p', { class: 'wcb-step__copy' }, [
              'Share 2–4 sharp photos (face well lit, no heavy phone filters). Combined family portraits can be painted together even if everyone was never in one photo.',
            ]),
          ]),
          createElement('li', { class: 'wcb-step' }, [
            createElement('span', { class: 'wcb-step__num' }, ['02']),
            createElement('h3', { class: 'wcb-step__title' }, ['Approve the drawn sketch']),
            createElement('p', { class: 'wcb-step__copy' }, [
              'Before oil touches canvas, you review a charcoal composition sketch and a fixed written quote. Likeness adjustments happen here — free of charge within two revisions.',
            ]),
          ]),
          createElement('li', { class: 'wcb-step' }, [
            createElement('span', { class: 'wcb-step__num' }, ['03']),
            createElement('h3', { class: 'wcb-step__title' }, ['Painted in oil, framed & crated']),
            createElement('p', { class: 'wcb-step__copy' }, [
              'Layered oil glazes, drying time respected (never rushed with heat), hand-applied varnish, framed in your chosen moulding and crated for nationwide delivery.',
            ]),
          ]),
        ]),
        createElement('div', { class: 'wcb-builder' }, [
          createElement('div', { class: 'wcb-builder__controls' }, [
            createElement('div', { class: 'wcb-group' }, [
              createElement('h3', { class: 'wcb-group__label' }, ['Canvas size and sitters']),
              buildPillSet('Choose portrait format', TIERS, tierId, (id) => {
                tierId = id;
                updateCommission();
              }),
            ]),
            createElement('div', { class: 'wcb-group' }, [
              createElement('h3', { class: 'wcb-group__label' }, ['Palette direction']),
              buildPillSet('Choose palette direction', PALETTES, paletteId, (id) => {
                paletteId = id;
                updateCommission();
              }),
            ]),
            createElement('div', { class: 'wcb-group' }, [
              createElement('h3', { class: 'wcb-group__label' }, ['Moulding and mat']),
              buildPillSet('Choose moulding & mat', FRAMES, frameId, (id) => {
                frameId = id;
                updateCommission();
              }),
            ]),
            createElement('p', { class: 'wcb-disclaimer' }, [
              'Indicative starting estimates in NGN, with framing priced from the frame’s indicative cost. ' +
                'The final fixed quote depends on background complexity and number of faces.',
            ]),
          ]),
          createElement('aside', { class: 'wcb-preview', 'aria-label': 'Framing preview and price estimate' }, [
            createElement('div', { class: 'wcb-preview__wall' }, [previewWrap]),
            createElement('p', { class: 'wcb-preview__ref-note' }, [
              'Brushwork & palette reference only — not a photograph of a finished client portrait.',
            ]),
            previewTitle,
            createElement('dl', { class: 'wcb-sum' }, [
              createElement('dt', {}, ['Format']), createElement('dd', {}, [sumDims]),
              createElement('dt', {}, ['Palette']), createElement('dd', {}, [sumPalette]),
              createElement('dt', {}, ['Frame']), createElement('dd', {}, [sumFrame]),
              createElement('dt', {}, ['Timeline']), createElement('dd', {}, [sumLead]),
            ]),
            sumPrice,
            sumEnquire,
            createElement('p', { class: 'wcb-preview__whats' }, [
              'Prefer WhatsApp? Add your note on our ',
              createElement('a', { href: resolveRoute('/contact/') }, ['Contact desk']),
              ' and attach reference photos in your reply email or chat.',
            ]),
          ]),
        ]),
      ]),
    ]
  );
  updateCommission();
  mainEl.appendChild(commissionSection);

  /* ---------- Studio story ---------- */
  const studioSection = createElement('section', { class: 'wsl-studio yf-room--light' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['From the easel · Studio notes']),
          createElement('h2', { class: 'yw-title' }, ['Why oil on canvas lasts.']),
        ]),
      ]),
      createElement('div', { class: 'wsl-studio__grid' }, [
        createElement('figure', { class: 'wsl-studio__media' }, [
          localImg(
            '/images/rooms/artist-brush.webp',
            'Close detail of a brush laying oil colour onto canvas texture',
            'wsl-studio__img'
          ),
          createElement('p', { class: 'yw-caption yw-caption--dark' }, [
            'Studio brushwork detail · painting process',
          ]),
        ]),
        createElement('div', { class: 'wsl-studio__copy' }, [
          createElement('h3', {}, ['Built up in slow oil layers.']),
          createElement('p', {}, [
            'We paint in oil because it stays workable while light and shadow are modelled into a face, and because it develops depth rather than sitting flat on the surface. ' +
              'Canvases are primed, stretched properly over timber bars and cured before varnishing.',
          ]),
          createElement('ul', { class: 'wsl-studio__list' }, [
            createElement('li', {}, [
              createElement('strong', {}, ['Pigment & ground: ']),
              'Artist-grade oil pigments over sized and primed cotton or linen canvas.',
            ]),
            createElement('li', {}, [
              createElement('strong', {}, ['Caring for your work: ']),
              'Hang away from direct afternoon sun and damp walls. Dust gently with a clean, soft dry brush.',
            ]),
            createElement('li', {}, [
              createElement('strong', {}, ['Delivery: ']),
              'Inspected and crated at 24 Egbu Road, Owerri — collected in person or shipped nationwide with tracking.',
            ]),
          ]),
          createElement('div', { class: 'wsl-studio__ctas' }, [
            routeLink('/collections/interior-design/', 'Need help placing art? Interior Design', 'yw-btn yw-btn--outline-dark'),
          ]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(studioSection);

  mountNextWorld(mainEl, 'paintings');
  gentleReveal(wallSection, '.wsl-filters', { y: 14 });

  return () => cleanups.forEach((fn) => fn());
}
