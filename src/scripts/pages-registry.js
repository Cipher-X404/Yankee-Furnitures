/**
 * Yankee Furniture — Page Registry
 *
 * Maps a page namespace (the `data-barba-namespace` attribute on the page
 * container) to a lazily-imported page-entry module. Each page exports a
 * `mount()` function that runs the page's full mount (shell + content +
 * teardown). Mounting is explicit — it runs on every navigation, not only
 * on first load — so re-visiting a page re-mounts it correctly.
 */

export const PAGE_LOADERS = {
  home: () => import('@pages/home/home.js').then((m) => m.mount()),
  about: () => import('@pages/about/index.js').then((m) => m.mount()),
  collections: () => import('@pages/collections/collections.js').then((m) => m.mount()),
  'collections-living-room': () => import('@pages/collections/living-room/index.js').then((m) => m.mount()),
  'collections-dining': () => import('@pages/collections/dining/index.js').then((m) => m.mount()),
  'collections-accent-chairs': () => import('@pages/collections/accent-chairs/index.js').then((m) => m.mount()),
  'collections-lighting': () => import('@pages/collections/lighting/index.js').then((m) => m.mount()),
  'collections-decor': () => import('@pages/collections/decor/index.js').then((m) => m.mount()),
  'collections-paintings': () => import('@pages/collections/paintings/index.js').then((m) => m.mount()),
  'collections-interior-design': () => import('@pages/collections/interior-design/index.js').then((m) => m.mount()),
  gallery: () => import('@pages/gallery/index.js').then((m) => m.mount()),
  'gallery-showroom': () => import('@pages/gallery/showroom/index.js').then((m) => m.mount()),
  'gallery-completed-projects': () => import('@pages/gallery/completed-projects/index.js').then((m) => m.mount()),
  contact: () => import('@pages/contact/index.js').then((m) => m.mount()),
  'not-found': () => import('@pages/404/index.js').then((m) => m.mount()),
};

export const DEFAULT_PAGE_NAMESPACE = 'not-found';

export function getPageLoader(namespace) {
  return PAGE_LOADERS[namespace] || PAGE_LOADERS[DEFAULT_PAGE_NAMESPACE];
}
