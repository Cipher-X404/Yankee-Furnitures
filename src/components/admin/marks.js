/**
 * Yankee Furniture — The Desk · Marks
 * The desk draws its own signs. The site's webfonts are latin subsets and
 * carry neither the naira sign (U+20A6) nor the arrows the site uses, so
 * both are drawn here as SVG in `currentColor` — an N with two crossbars
 * for money, a struck line and chevron for direction. Sized in `em` so
 * they track whatever they sit beside. The literal characters stay in the
 * DOM for screen readers.
 */

/**
 * The naira sign: an N with two crossbars.
 * @param {object} [options]
 * @param {string} [options.className]
 * @returns {string} SVG markup
 */
export function nairaSignSVG({ className = 'yf-naira__sign' } = {}) {
  return `<svg class="${className}" viewBox="0 0 24 24" width="0.6em" height="0.6em" aria-hidden="true" focusable="false"><path d="M4.2 20V4l15.6 16V4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"/><path d="M2.6 9.4h18.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/><path d="M2.6 14.6h18.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>`;
}

/**
 * A struck arrow for actions that lead somewhere.
 * @param {object} [options]
 * @param {string} [options.className]
 * @returns {string} SVG markup
 */
export function arrowSVG({ className = 'yf-arrow' } = {}) {
  return `<svg class="${className}" viewBox="0 0 20 12" width="1.05em" height="0.63em" aria-hidden="true" focusable="false"><path d="M1 6h15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/><path d="M12.5 1.5 18 6l-5.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"/></svg>`;
}

/**
 * Formats an amount with the drawn naira sign.
 * @param {number|string} amount
 * @param {object} [options]
 * @param {string} [options.className]
 * @returns {string} HTML markup
 */
export function moneyHTML(amount, { className = '' } = {}) {
  const numeric = Number(amount) || 0;
  const figures = numeric.toLocaleString('en-NG');
  return `<span class="yf-money${className ? ` ${className}` : ''}">${nairaSignSVG()}<span class="visually-hidden">₦</span><span class="yf-money__amount">${figures}</span></span>`;
}
