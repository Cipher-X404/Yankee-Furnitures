/**
 * Lighting World — "The Dark Room" (02.04)
 * Palette: deep cinema black, warm 2200K–2700K amber glow, Syne technical scales.
 * Signature interaction: live brightness + Kelvin colour-temperature simulator on a
 * reference room photograph (honestly labelled as an on-screen lighting study),
 * followed by the 5 fixtures in natural-ratio studio plates.
 */

import { createElement } from '@utils/dom.js';
import { formatNaira } from '@utils/format.js';
import { piecesByRoom, pieceById } from '@data/pieces.js';
import {
  localImg,
  pieceCard,
  enquiryLink,
  mountNextWorld,
  gentleReveal,
} from './shared.js';

const PRESETS = [
  { id: 'dinner', label: 'Intimate Dinner', level: 42, kelvin: 2300 },
  { id: 'evening', label: 'Owerri Evening', level: 68, kelvin: 2700 },
  { id: 'reading', label: 'Reading Light', level: 90, kelvin: 4000 },
];

/** Linear interpolation between two [r,g,b] colours. */
function mixRgb(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

function kelvinToRgb(kelvin) {
  const t = Math.min(1, Math.max(0, (kelvin - 2200) / (6000 - 2200)));
  // 2200K warm amber -> 4000K soft neutral -> 6000K cool daylight
  if (t < 0.5) return mixRgb([255, 138, 38], [255, 236, 214], t / 0.5);
  return mixRgb([255, 236, 214], [150, 198, 255], (t - 0.5) / 0.5);
}

export function initLightingWorld(mainEl) {
  const cleanups = [];
  const fixtures = piecesByRoom('lighting');
  const pendant = pieceById('solstice-pendant') || fixtures[0];

  /* ---------- Hero ---------- */
  const hero = createElement('section', { class: 'wlt-hero' }, [
    createElement('div', { class: 'container-shell wlt-hero__grid' }, [
      createElement('div', { class: 'wlt-hero__copy' }, [
        createElement('p', { class: 'yw-eyebrow' }, ['02.04 · Lighting · The dark room']),
        createElement('h1', { class: 'wlt-hero__title' }, ['Light is a material.']),
        createElement('p', { class: 'wlt-hero__body' }, [
          'Overhead brightness flattens a room. Warm brass pendants, low pools of 2700K light and small ' +
            'lamps on sideboards build depth — making timber look richer and faces look softer.',
        ]),
        createElement('div', { class: 'wlt-hero__ctas' }, [
          createElement('a', { href: '#lighting-fixtures', class: 'yw-btn yw-btn--amber' }, [
            'Shop 5 Fixtures',
          ]),
          createElement('a', { href: '#dimmer-room', class: 'yw-btn yw-btn--ghost-light' }, [
            'Try the Dimmer',
          ]),
        ]),
        createElement('div', { class: 'wlt-hero__kelvin-scale', 'aria-hidden': 'true' }, [
          createElement('span', {}, ['2200K WARM']),
          createElement('i', { class: 'wlt-kelvin-bar' }),
          createElement('span', {}, ['6000K COOL']),
        ]),
      ]),
      createElement('figure', { class: 'wlt-hero__lamp-stage' }, [
        createElement('div', { class: 'wlt-hero__glow', 'aria-hidden': 'true' }),
        localImg(
          pendant.image,
          pendant.imageAlt || 'Wide saucer-shaped brushed brass pendant glowing warmly',
          'wlt-hero__lamp',
          { loading: 'eager' }
        ),
        createElement('p', { class: 'wlt-hero__lamp-caption' }, [
          createElement('span', { class: 'wlt-badge' }, ['2700K WARM']),
          createElement('span', {}, [
            `${pendant.name} · ${formatNaira(pendant.price)}`,
          ]),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(hero);

  /* ---------- Interactive Dimmer + Kelvin Studio ---------- */
  const bedroomImg = localImg(
    '/images/rooms/light-room-bedroom.webp',
    'Reference bedroom scene illuminated by warm amber bedside lamps (for on-screen lighting study)',
    'wlt-lab__img',
    { loading: 'eager' }
  );
  const shadeLayer = createElement('div', { class: 'wlt-lab__shade', 'aria-hidden': 'true' });
  const washLayer = createElement('div', { class: 'wlt-lab__wash', 'aria-hidden': 'true' });

  const levelInput = createElement('input', {
    type: 'range',
    min: '5',
    max: '100',
    value: '55',
    step: '1',
    class: 'wlt-slider wlt-slider--level',
    id: 'light-level-range',
  });
  const kelvinInput = createElement('input', {
    type: 'range',
    min: '2200',
    max: '6000',
    step: '100',
    value: '2700',
    class: 'wlt-slider wlt-slider--kelvin',
    id: 'light-kelvin-range',
  });
  const levelReadout = createElement('output', { class: 'wlt-lab__readout', for: 'light-level-range' }, ['55%']);
  const kelvinReadout = createElement('output', { class: 'wlt-lab__readout', for: 'light-kelvin-range' }, ['2700K']);
  const moodTitle = createElement('h3', { class: 'wlt-lab__mood-title' }, ['Intimate dinner light']);
  const moodCopy = createElement('p', { class: 'wlt-lab__mood-copy' }, ['']);

  function updateLab() {
    const level = Number(levelInput.value);
    const kelvin = Number(kelvinInput.value);
    levelReadout.textContent = `${level}%`;
    kelvinReadout.textContent = `${kelvin}K`;

    // Dark veil reduces as brightness increases; room keeps a faint base legibility
    shadeLayer.style.opacity = String((1 - level / 100) * 0.88);
    const [r, g, b] = kelvinToRgb(kelvin);
    washLayer.style.backgroundColor = `rgba(${r}, ${g}, ${b}, 0.55)`;

    let title = 'Dinner conversation';
    let desc = 'Faces are warm and visible, corners fall away gently.';
    if (level < 25) {
      title = 'Candlelight hush';
      desc = 'Just a whisper of light — enough to see the outline of a room before sleep.';
    } else if (level < 50) {
      title = 'Deep evening rest';
      desc = 'Low pools of light instead of ceiling glare. Timber and textiles come forward.';
    } else if (level < 80) {
      title = kelvin < 3400 ? 'Intimate dinner light' : 'Easy evening living';
      desc = 'Balanced warmth for meals, music and unhurried conversation.';
    } else {
      title = 'Full task brightness';
      desc = 'Reading, styling and tidying — bright enough for detail without harshness.';
    }
    const kLabel =
      kelvin < 2600
        ? 'Warm amber — candle & sunset warmth'
        : kelvin < 3400
          ? 'Soft warm white — classic home comfort'
          : kelvin < 4600
            ? 'Neutral white — crisp reading & craft'
            : 'Cool daylight — detail work';
    moodTitle.textContent = `${title} · ${kelvin}K`;
    moodCopy.textContent = `${desc} ${kLabel}.`;
  }

  levelInput.addEventListener('input', updateLab);
  kelvinInput.addEventListener('input', updateLab);
  updateLab();

  const presetBtns = PRESETS.map((preset) => {
    const btn = createElement(
      'button',
      { type: 'button', class: 'wlt-preset', 'aria-pressed': 'false' },
      [preset.label]
    );
    btn.addEventListener('click', () => {
      levelInput.value = String(preset.level);
      kelvinInput.value = String(preset.kelvin);
      presetBtns.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)));
      updateLab();
    });
    return btn;
  });

  const labSection = createElement('section', { class: 'wlt-lab', id: 'dimmer-room' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Dimmer bench · Interactive study']),
          createElement('h2', { class: 'yw-title' }, ['See how dimming changes a room.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Adjust brightness and colour temperature to see why warm, dimmable sources change how a room feels at night.',
        ]),
      ]),
      createElement('div', { class: 'wlt-lab__grid' }, [
        createElement('figure', { class: 'wlt-lab__stage' }, [
          createElement('div', { class: 'wlt-lab__viewport' }, [bedroomImg, shadeLayer, washLayer]),
          createElement('p', { class: 'yw-caption' }, [
            'On-screen lighting study on a reference photograph — illustrates dimming & colour temperature only',
          ]),
        ]),
        createElement('div', { class: 'wlt-lab__panel' }, [
          createElement('div', { class: 'wlt-lab__control' }, [
            createElement('label', { for: 'light-level-range', class: 'wlt-lab__label' }, ['Brightness level']),
            levelReadout,
          ]),
          levelInput,
          createElement('div', { class: 'wlt-lab__control' }, [
            createElement('label', { for: 'light-kelvin-range', class: 'wlt-lab__label' }, ['Colour temperature']),
            kelvinReadout,
          ]),
          kelvinInput,
          createElement('div', { class: 'wlt-presets', role: 'group', 'aria-label': 'Lighting mood presets' }, presetBtns),
          createElement('div', { class: 'wlt-lab__mood' }, [moodTitle, moodCopy]),
          enquiryLink(
            { intent: 'room', about: 'a lighting plan for my rooms', from: 'lighting' },
            'Enquire about a lighting plan',
            'yw-btn yw-btn--amber'
          ),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(labSection);

  /* ---------- Fixture line-up (natural aspect studio plates) ---------- */
  const fixtureCards = fixtures.map((f, i) =>
    pieceCard(f, {
      className: 'wlt-card',
      indexLabel: `L.0${i + 1}`,
      badge: f.kelvin || '',
      metaLine: `${f.type || 'Fixture'} · ${f.material || ''}`,
      naturalMedia: true,
      fromSlug: 'lighting',
    })
  );

  const fixturesSection = createElement('section', { class: 'wlt-fixtures yf-room--light', id: 'lighting-fixtures' }, [
    createElement('div', { class: 'container-shell' }, [
      createElement('div', { class: 'yw-section-head' }, [
        createElement('div', {}, [
          createElement('p', { class: 'yw-eyebrow' }, ['Fixture shelf · 5 lamps']),
          createElement('h2', { class: 'yw-title' }, ['Pendants, floor lamps and sconces.']),
        ]),
        createElement('p', { class: 'yw-section-lead' }, [
          'Badges show the lamp’s colour temperature or key specification. Verify your ceiling drop height and wall wiring with an electrician before ordering.',
        ]),
      ]),
      createElement('div', { class: 'wlt-grid' }, fixtureCards),
      createElement('div', { class: 'wlt-scene-note' }, [
        localImg(
          '/images/rooms/light-room-dining.webp',
          'Concept dining setting bathed in warm amber pendant light',
          'wlt-scene-note__img'
        ),
        createElement('div', { class: 'wlt-scene-note__copy' }, [
          createElement('p', { class: 'yw-eyebrow' }, ['Hanging height notes']),
          createElement('h3', { class: 'wlt-scene-note__title' }, ['Low over the table, never in anyone’s eye line.']),
          createElement('ul', { class: 'wlt-tips' }, [
            createElement('li', {}, ['Dining tables: bottom of pendant 75–85cm above tabletop for 4–6 people.']),
            createElement('li', {}, ['Bedside lamps: bottom of shade roughly level with your shoulder when sitting up in bed.']),
            createElement('li', {}, ['Group lamps at three heights — floor, table, overhead — rather than one ceiling point.']),
          ]),
          enquiryLink(
            { intent: 'room', about: 'choosing pendant and lamp sizes', from: 'lighting' },
            'Get sizing advice from the studio',
            'yw-btn yw-btn--dark'
          ),
        ]),
      ]),
    ]),
  ]);
  mainEl.appendChild(fixturesSection);

  mountNextWorld(mainEl, 'lighting');
  gentleReveal(fixturesSection, '.wlt-card', { y: 24, stagger: 0.07 });

  return () => cleanups.forEach((fn) => fn());
}
