/**
 * Yankee Furniture — Shared Footer Controller (Preparation Phase)
 * Manages the persistent footer landmark mount without prescribing visual layout.
 */

import { createElement, qs } from '@utils/dom.js';

let initialized = false;

/**
 * Initializes the shared site footer landmark if a mount point is present.
 */
export function initFooter() {
  if (initialized) return;

  const mount = qs('[data-component="footer"]');
  if (mount && !mount.hasAttribute('data-initialized')) {
    mount.setAttribute('data-initialized', 'true');
  } else if (!mount) {
    const footer = createElement('footer', {
      'data-component': 'footer',
      'data-initialized': 'true',
      role: 'contentinfo',
    });
    document.body.appendChild(footer);
  }

  initialized = true;
}
