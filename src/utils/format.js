/**
 * Yankee Furniture — Display Formatting Utilities
 * Indicative NGN pricing is shown with the naira sign and en-NG grouping.
 */

/**
 * Formats a numeric amount as indicative NGN, e.g. 3850000 → "₦3,850,000".
 * @param {number|string} amount
 * @returns {string}
 */
export function formatNaira(amount) {
  const numeric = Number(amount) || 0;
  return `₦${numeric.toLocaleString('en-NG')}`;
}
