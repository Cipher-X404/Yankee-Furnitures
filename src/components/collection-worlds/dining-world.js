/**
 * Dining World — "The Gathering Table" (02.02)
 * Palette: linen tablecloth cream, dark walnut ink, candle copper.
 * Signature interactions:
 *   1) Extension length planner (240 / 300 / 360 cm architectural bar, not stretched art)
 *   2) Three complete settings switcher (Everyday, Ceremony, Feast)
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

const LENGTHS = [
  { cm: 240, chairs: 6, seats: '6', seatsLong: 'Six, unhurried.', price: 2950000, leaves: 0 },
  { cm: 300, chairs: 8, seats: '8–10', seatsLong: 'Room for eight, easy for ten.', price: 3450000, leaves: 1 },
  { cm: 360, chairs: 12, seats: '12', seatsLong: 'Twelve around one table.', price: 3950000, leaves: 2 },
];

export function initDiningWorld(mainEl) {
  const cleanups = [];
  const diningPieces = piecesByRoom('dining');
  const table = pieceById('gathering-table') || diningPieces[0];
  const settings = diningPieces.filter((p) => p.isSetting);
  const sideConsole = pieceById('long-console');
  const pendant = pieceById('solstice-pendant');

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'wdd-hero yf-room--light' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'wdd-hero__top' }, [
        createElement('div', { class: 'wdd-hero__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['02.02 · DINING · THE GATHERING TABLE']),
          createElement('h1', { class: 'wdd-hero__title' }, ['Linger past the last course.']),
        ]),
        createElement('div', { class: 'wdd-hero__side' }, [
          createElement('p', { class: 'wdd-hero__body' }, [
            'Solid oiled timber joined to grow more beautiful with every meal. Extend from six on a Tuesday ' +
              'to twelve on Christmas afternoon, surrounded by seats nobody wants to leave.',
          ]),
          createElement('div', { class: 'wdd-hero__ctas' }, [
            createElement('a', { href: '#dining-shop', class: 'yw-btn yw-btn--dark' }, [
              'Shop Tables & Settings',
            ]),
            createElement('a', { href: '#table-length', class: 'yw-btn yw-btn--outline-dark' }, [
              'Size your table',
            ]),
          ]),
        ]),
      ]),
      createElement('figure', { class: 'wdd-hero__frame' }, [
        localImg(
          '/images/rooms/dining-hero.webp',
          'Round dark walnut dining table with cream upholstered chairs and floral arrangement',
          'wdd-hero__img',
          { loading: 'eager' }
        ),
        createElement('p', { class: 'wdd-hero__cap' }, [
          createElement('span', {}, ['Concept setting · styling study']),
          createElement('span', {}, ['Solid oak or walnut · tailored to your room']),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Length planner ---------- */
  let lengthIdx = 0;
  const cmReadout = createElement('span', { class: 'wdd-planner__cm' }, ['240 cm']);
  const seatsReadout = createElement('p', { class: 'wdd-planner__seats' }, [
    'Seats 6 · Six, unhurried.',
  ]);
  const priceReadout = createElement('span', { class: 'wdd-planner__price' }, [
    `From ${formatNaira(2950000)}`,
  ]);
  const plannerEnquire = enquiryLink(
    { intent: 'piece', about: 'The Gathering Table (240 cm)', from: 'dining' },
    'Enquire for 240 cm',
    'yw-btn yw-btn--dark'
  );
  const leafNodes = [
    createElement('span', { class: 'wdd-plan-bar__leaf', 'aria-hidden': 'true' }),
    createElement('span', { class: 'wdd-plan-bar__leaf wdd-plan-bar__leaf--second', 'aria-hidden': 'true' }),
  ];
  const barFill = createElement('div', { class: 'wdd-plan-bar__fill' }, [
    createElement('span', { class: 'wdd-plan-bar__end' }),
    leafNodes[0],
    leafNodes[1],
  ]);

  const planTopChairs = createElement('div', { class: 'wdd-plan-chairs wdd-plan-chairs--top' });
  const planBottomChairs = createElement('div', { class: 'wdd-plan-chairs wdd-plan-chairs--bottom' });
  function paintPlanChairs(chairCount, cm) {
    const perSide = Math.max(2, Math.round(Number(chairCount) / 2));
    const rowW = `${(Number(cm) / 360) * 100}%`;
    planTopChairs.style.width = rowW;
    planBottomChairs.style.width = rowW;
    const makeRow = () => Array.from({ length: perSide }, () => createElement('i', {}));
    planTopChairs.replaceChildren(...makeRow());
    planBottomChairs.replaceChildren(...makeRow());
  }
  paintPlanChairs(LENGTHS[0].chairs, LENGTHS[0].cm);

  const rangeInput = createElement('input', {
    type: 'range',
    min: '0',
    max: '2',
    step: '1',
    value: '0',
    id: 'table-length-range',
    class: 'wdd-planner__range',
    'aria-label': 'Table length in centimetres (240, 300 or 360)',
  });

  rangeInput.addEventListener('input', () => {
    lengthIdx = Number(rangeInput.value) || 0;
    const cfg = LENGTHS[lengthIdx] || LENGTHS[0];
    cmReadout.textContent = `${cfg.cm} cm`;
    seatsReadout.textContent = `Seats ${cfg.seats} · ${cfg.seatsLong}`;
    priceReadout.textContent = `Indicative ${formatNaira(cfg.price)}`;
    barFill.style.width = `${(cfg.cm / 360) * 100}%`;
    paintPlanChairs(cfg.chairs, cfg.cm);
    leafNodes[0].classList.toggle('is-shown', cfg.leaves >= 1);
    leafNodes[1].classList.toggle('is-shown', cfg.leaves >= 2);
    plannerEnquire.textContent = `Enquire for ${cfg.cm} cm`;
    plannerEnquire.setAttribute(
      'href',
      enquiryHref({ intent: 'piece', about: `The Gathering Table (${cfg.cm} cm)`, from: 'dining' })
    );
  });

  const presetBtns = LENGTHS.map((cfg, i) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `wdd-preset${i === 0 ? ' is-active' : ''}`,
        'aria-pressed': i === 0 ? 'true' : 'false',
      },
      [`${cfg.cm} cm`]
    )
  );
  presetBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((other, j) => {
        other.classList.toggle('is-active', i === j);
        other.setAttribute('aria-pressed', String(i === j));
      });
      rangeInput.value = String(i);
      rangeInput.dispatchEvent(new Event('input'));
    });
  });
  rangeInput.addEventListener('input', () => {
    const val = Number(rangeInput.value);
    presetBtns.forEach((b, j) => {
      b.classList.toggle('is-active', j === val);
      b.setAttribute('aria-pressed', String(j === val));
    });
  });

  const tableQvBtn = createElement('button', { type: 'button', class: 'yw-btn yw-btn--outline-dark' }, [
    'Quick View Table',
  ]);
  tableQvBtn.addEventListener('click', () =>
    getQuickView().open(
      pieceToQv(table, {
        fromSlug: 'dining',
        material: 'Solid oak or solid walnut, oiled finish (never lacquer-sealed shine)',
      }),
      tableQvBtn
    )
  );

  const plannerSection = createElement('section', { class: 'wdd-planner yf-room--light', id: 'table-length' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Plan view · The extension']),
          createElement('h2', { class: 'yw-title' }, ['From six to twelve, in two leaves.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Mortise-and-tenon legs and hand-fitted leaves. Slide the scale to compare dining lengths (plan diagram, not to exact room scale).',
        ]),
      ]),
      createElement('div', { class: 'wdd-planner__board' }, [
        createElement('div', { class: 'wdd-plan-stage', 'aria-hidden': 'true' }, [
          planTopChairs,
          createElement('div', { class: 'wdd-plan-bar-track' }, [barFill]),
          planBottomChairs,
        ]),
        createElement('div', { class: 'wdd-planner__controls' }, [
          createElement('div', { class: 'wdd-planner__readout' }, [
            cmReadout,
            seatsReadout,
            priceReadout,
          ]),
          createElement('label', { class: 'wdd-planner__slider-label' }, [
            createElement('span', { class: 'visually-hidden' }, ['Choose table length']),
            rangeInput,
          ]),
          createElement('div', { class: 'wdd-presets', role: 'group', 'aria-label': 'Preset table lengths' }, presetBtns),
          createElement('div', { class: 'wdd-planner__ctas' }, [tableQvBtn, plannerEnquire]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(plannerSection);

  /* ---------- Three settings switcher ---------- */
  let activeSetting = settings[0];
  const settingImg = localImg(activeSetting.image, activeSetting.imageAlt, 'wdd-settings__img', {
    loading: 'lazy',
  });
  const settingName = createElement('h3', { class: 'wdd-settings__name' }, [activeSetting.name]);
  const settingPieces = createElement('p', { class: 'wdd-settings__pieces' }, [activeSetting.pieces]);
  const settingStory = createElement('p', { class: 'wdd-settings__story' }, [activeSetting.story]);
  const settingDims = createElement('p', { class: 'wdd-settings__dims' }, [activeSetting.dimensions]);
  const settingPrice = createElement('span', { class: 'wdd-settings__price' }, [
    formatNaira(activeSetting.price),
  ]);
  const settingLead = createElement('p', { class: 'wdd-settings__lead' }, [
    `${activeSetting.availability} · ${activeSetting.leadTime}`,
  ]);
  const settingEnquire = enquiryLink(
    { intent: 'piece', about: `${activeSetting.name} Dining Setting`, from: 'dining' },
    'Enquire about this setting',
    'yw-btn yw-btn--cream'
  );
  const settingQvBtn = createElement('button', { type: 'button', class: 'yw-btn yw-btn--ghost-light' }, [
    'Quick View',
  ]);

  function openSettingQv(btn, setting) {
    getQuickView().open(
      pieceToQv(setting, {
        title: `${setting.name} — Complete Setting`,
        eyebrow: 'DINING · COMPLETE SETTING',
        material: setting.provenance?.material || 'Solid timber & upholstery',
        note: 'Price shown is an indicative bundle for the items listed. Sideboard, tableware and chandelier shown in concept styling photos may be specified separately.',
        fromSlug: 'dining',
      }),
      btn
    );
  }
  settingQvBtn.addEventListener('click', () => openSettingQv(settingQvBtn, activeSetting));

  const tabBtns = settings.map((s, idx) => {
    const btn = createElement(
      'button',
      {
        type: 'button',
        class: `wdd-tab${idx === 0 ? ' is-active' : ''}`,
        'aria-pressed': idx === 0 ? 'true' : 'false',
      },
      [
        createElement('span', { class: 'wdd-tab__num' }, [`0${idx + 1}`]),
        createElement('span', { class: 'wdd-tab__name' }, [s.name]),
      ]
    );
    btn.addEventListener('click', () => {
      activeSetting = s;
      tabBtns.forEach((other, j) => {
        other.classList.toggle('is-active', j === idx);
        other.setAttribute('aria-pressed', String(j === idx));
      });
      const dims = mediaSize(s.image) || { width: 1200, height: 900 };
      settingImg.src = asset(s.image);
      settingImg.setAttribute('width', String(dims.width));
      settingImg.setAttribute('height', String(dims.height));
      settingImg.alt = s.imageAlt || s.name;
      settingName.textContent = s.name;
      settingPieces.textContent = s.pieces;
      settingStory.textContent = s.story;
      settingDims.textContent = s.dimensions;
      settingPrice.textContent = formatNaira(s.price);
      settingLead.textContent = `${s.availability} · ${s.leadTime}`;
      settingEnquire.setAttribute(
        'href',
        enquiryHref({ intent: 'piece', about: `${s.name} Dining Setting`, from: 'dining' })
      );
    });
    return btn;
  });

  const settingsSection = createElement('section', { class: 'wdd-settings' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Three ways to gather']),
          createElement('h2', { class: 'yw-title' }, ['Everyday, Ceremony, Feast.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Start from a complete, balanced setting or build your own piece by piece below.',
        ]),
      ]),
      createElement('div', { class: 'wdd-tabs', role: 'group', 'aria-label': 'Choose dining setting' }, tabBtns),
      createElement('div', { class: 'wdd-settings__stage' }, [
        createElement('figure', { class: 'wdd-settings__media' }, [
          settingImg,
          createElement('p', { class: 'yw-caption' }, [
            'Concept setting · styling study (props & florals for reference)',
          ]),
        ]),
        createElement('div', { class: 'wdd-settings__panel' }, [
          settingName,
          settingPieces,
          settingStory,
          settingDims,
          createElement('div', { class: 'wdd-settings__price-row' }, [
            createElement('span', { class: 'wdd-settings__price-note' }, ['Indicative setting']),
            settingPrice,
          ]),
          settingLead,
          createElement('div', { class: 'wdd-settings__actions' }, [settingQvBtn, settingEnquire]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(settingsSection);

  /* ---------- Shop all dining pieces ---------- */
  const diningCards = diningPieces.map((p, i) =>
    pieceCard(p, {
      indexLabel: `D.0${i + 1}`,
      metaLine: p.isSetting ? p.pieces : String(p.provenance?.material || 'Solid timber').toLowerCase().replace(/^./, (c) => c.toUpperCase()),
      nameTag: 'p',
      dimsLine: p.isSetting ? p.dimensions : p.dimensions,
      className: p.isSetting ? 'wdd-shop-card--setting' : '',
      fromSlug: 'dining',
    })
  );

  const pairExtras = [sideConsole, pendant].filter(Boolean);
  const extraCards = pairExtras.map((p, i) =>
    pieceCard(p, {
      nameTag: 'p',
      indexLabel: i === 0 ? 'Companion · Storage' : 'Companion · Light',
      fromSlug: 'dining',
      roomUrl: p.room ? `/collections/${p.room}/` : '/collections/living-room/',
      roomLabel: p.room === 'lighting' ? 'Shop all Lighting' : 'Shop all Living & Storage',
    })
  );

  const shopSection = createElement('section', { class: 'wdd-shop yf-room--light', id: 'dining-shop' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Shop dining · Prices, sizes and lead times']),
          createElement('h2', { class: 'yw-title' }, ['The Dining Edit.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Indicative starting prices in NGN. Custom lengths, upholstery cloth and leg profiles quoted after a quick conversation with the workshop.',
        ]),
      ]),
      createElement('div', { class: 'yw-commerce-grid wdd-shop__grid' }, diningCards),
      createElement('div', { class: 'wdd-shop__companions' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['Complete the room · Storage and light']),
        createElement('div', { class: 'yw-commerce-grid yw-commerce-grid--2' }, extraCards),
      ]),
    ]),
  ]);
  mainEl.appendChild(shopSection);

  mountNextWorld(mainEl, 'dining');
  gentleReveal(settingsSection, '.wdd-tab', { y: 16, stagger: 0.08 });
  gentleReveal(shopSection, '.yw-card', { y: 24, stagger: 0.07 });

  return () => cleanups.forEach((fn) => fn());
}
