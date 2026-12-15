/**
 * Yankee Furniture — Navigation Group Renderer Utility (Preparation Phase)
 * Provides a reusable vanilla JS mechanism to bind navigation group links
 * without duplicating markup across HTML files.
 */

import { createElement } from '@utils/dom.js';
import { getPrimaryNavigationGroups, getGroupSubLinks } from './navigation-data.js';

/**
 * Builds semantic `<a>` list items for a navigation group list.
 * @param {Array<{ id: string, label: string, href: string, isActive: boolean }>} items
 * @returns {DocumentFragment}
 */
export function buildNavigationListFragment(items = []) {
  const fragment = document.createDocumentFragment();

  items.forEach((item) => {
    const linkAttrs = {
      href: item.href,
      'data-nav-id': item.id,
    };

    if (item.isActive) {
      linkAttrs['aria-current'] = 'page';
    }

    const link = createElement('a', linkAttrs, [item.label]);
    const listItem = createElement('li', { 'data-nav-item': item.id }, [link]);
    fragment.appendChild(listItem);
  });

  return fragment;
}

/**
 * Populates a target container with the 4 primary navigation groups.
 * @param {HTMLElement | null} container
 */
export function mountPrimaryNavigationGroups(container) {
  if (!container) return;
  container.replaceChildren(buildNavigationListFragment(getPrimaryNavigationGroups()));
}

/**
 * Populates a target container with sub-links for a specific group page.
 * @param {HTMLElement | null} container
 * @param {string} groupId
 */
export function mountGroupSubLinks(container, groupId) {
  if (!container) return;
  container.replaceChildren(buildNavigationListFragment(getGroupSubLinks(groupId)));
}
