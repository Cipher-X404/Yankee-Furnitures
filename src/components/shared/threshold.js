/**
 * Yankee Furniture — Shared Page Threshold (intro)
 * Every content page opens with a Syne coordinate, a Cormorant headline wall,
 * and one Hanken paragraph — the moment of stepping into the room.
 */

import { createElement } from '@utils/dom.js';

/**
 * Mounts a page threshold section.
 * @param {HTMLElement} parent
 * @param {{ eyebrow: string, headline: string, body: string, extra?: Node, aside?: Node, label?: string }} config
 *   `aside` renders the threshold as two columns (text | aside) — e.g. the Collections plan diagram.
 * @returns {() => void} Cleanup callback
 */
export function mountThreshold(parent, config) {
  const headlineEl = createElement('h1', { class: 'yf-threshold__headline' }, [config.headline]);
  const bodyEl = createElement('p', { class: 'yf-threshold__body' }, [config.body]);

  const textCol = createElement('div', { class: 'yf-threshold__text' }, [
    createElement('p', { class: 'yf-eyebrow' }, [config.eyebrow]),
    headlineEl,
    bodyEl,
  ]);
  if (config.extra) textCol.appendChild(config.extra);

  const innerChildren = config.aside
    ? [textCol, createElement('div', { class: 'yf-threshold__aside' }, [config.aside])]
    : [textCol];

  const section = createElement(
    'section',
    {
      class: `yf-room yf-threshold-section${config.aside ? ' yf-threshold-section--split' : ''}`,
      'aria-label': config.label || 'Introduction',
    },
    [createElement('div', { class: 'yf-threshold__inner container-shell' }, innerChildren)]
  );

  parent.appendChild(section);

  // Threshold title and intro copy are immediately readable — no pre-hidden masks.


  return () => {};
}
