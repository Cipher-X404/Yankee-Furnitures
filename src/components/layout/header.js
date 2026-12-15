/**
 * Yankee Furniture — Shared Header Controller (Preparation Phase)
 * Manages the persistent header landmark mount without prescribing visual layout.
 */

import { createElement, qs } from '@utils/dom.js';

let initialized = false;

/**
 * Initializes the shared site header landmark if a mount point is present.
 */
export function initHeader() {
  if (initialized) return;

  const mount = qs('[data-component="header"]');
  if (mount && !mount.hasAttribute('data-initialized')) {
    mount.setAttribute('data-initialized', 'true');
  } else if (!mount) {
    const header = createElement('header', {
      'data-component': 'header',
      'data-initialized': 'true',
      role: 'banner',
    });
    document.body.prepend(header);
  }

  initialized = true;
}
