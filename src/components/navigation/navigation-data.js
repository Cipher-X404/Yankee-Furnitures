/**
 * Yankee Furniture — Navigation Component Data Adapter
 * Resolves central navigation definitions into route-aware view models.
 */

import { NAVIGATION_GROUPS, PAGES_REGISTRY } from '@data/navigation.js';
import { getCurrentPath, isActiveRoute, resolveRoute } from '@utils/path-resolver.js';

/**
 * Returns the primary navigation links with resolved URLs, font style, and sublinks.
 */
export function getPrimaryNavigationGroups() {
  return NAVIGATION_GROUPS.map((group) => ({
    id: group.id,
    index: group.index,
    label: group.label,
    href: resolveRoute(group.url),
    initialFont: group.initialFont || 'sans',
    previewImage: group.previewImage,
    previewAlt: group.previewAlt,
    isActive: isActiveRoute(group.url, group.url === '/'),
    subLinks: group.subLinks.map((sub) => ({
      ...sub,
      href: resolveRoute(sub.url),
      isActive: isActiveRoute(sub.url, true),
    })),
  }));
}

/**
 * Returns sub-links belonging to a dedicated navigation group page.
 * @param {string} groupId
 */
export function getGroupSubLinks(groupId) {
  const group = getPrimaryNavigationGroups().find((item) => item.id === groupId);
  return group ? group.subLinks : [];
}

/**
 * Returns registry metadata for the given page ID or current pathname.
 * @param {string} [pageId]
 */
export function getPageMetadata(pageId) {
  if (pageId && PAGES_REGISTRY[pageId]) {
    return PAGES_REGISTRY[pageId];
  }

  const currentPath = getCurrentPath();
  return (
    Object.values(PAGES_REGISTRY).find((entry) => entry.url === currentPath) || PAGES_REGISTRY.home
  );
}
