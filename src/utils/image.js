/**
 * Yankee Furniture — Responsive Image Utilities
 * Unsplash is our image CDN and understands `w=` — derive a srcset from any
 * sized or unsized Unsplash URL. Non-Unsplash sources return undefined so
 * createElement skips the attribute entirely.
 */

const DEFAULT_WIDTHS = [480, 768, 1200, 1600];

/**
 * Builds a srcset string for an Unsplash URL.
 * @param {string} url
 * @param {number[]} [widths]
 * @returns {string|undefined}
 */
export function unsplashSrcset(url, widths = DEFAULT_WIDTHS) {
  if (typeof url !== 'string' || !url.includes('images.unsplash.com')) return undefined;
  return widths
    .map((w) => {
      const sized = /([?&])w=\d+/.test(url)
        ? url.replace(/([?&])w=\d+/, `$1w=${w}`)
        : `${url}${url.includes('?') ? '&' : '?'}w=${w}`;
      return `${sized} ${w}w`;
    })
    .join(', ');
}
