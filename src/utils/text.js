/**
 * Yankee Furniture — Text Splitting Utilities
 * Word-mask primitives for masked line/word reveals (ANIMATIONS.md §4).
 * Splits an element's text into `<span class="yf-word-mask">` wrappers
 * without touching hero internals (hero uses its own yf-hero-word classes).
 */

import { createElement } from './dom.js';

/**
 * Splits the text content of an element into word masks.
 * Each word becomes `<span class="yf-word-mask"><span class="yf-word">word</span></span>`.
 * Whitespace between words is preserved as plain text nodes.
 * @param {HTMLElement} el
 * @returns {HTMLElement[]} The inner word elements (`.yf-word`)
 */
export function splitWordsToMasks(el) {
  if (!el) return [];

  const words = el.textContent.trim().split(/\s+/).filter(Boolean);
  const frag = document.createDocumentFragment();
  const wordEls = [];

  words.forEach((word, index) => {
    const inner = createElement('span', { class: 'yf-word' }, [word]);
    wordEls.push(inner);
    frag.appendChild(createElement('span', { class: 'yf-word-mask' }, [inner]));
    if (index < words.length - 1) {
      frag.appendChild(document.createTextNode(' '));
    }
  });

  el.textContent = '';
  el.appendChild(frag);
  return wordEls;
}
