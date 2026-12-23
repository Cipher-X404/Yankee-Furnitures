/**
 * Yankee Furniture — Room Price Hints
 * Single helper used by the Collections hub and the home room directory to show
 * an honest "From ₦X" for a room — computed from the same piece records, never
 * invented. Interior Design has no per-piece price (quoted per project).
 */

import { formatNaira } from '@utils/format.js';
import { piecesByRoom } from '@data/pieces.js';
import { ARTWORKS } from '@data/artworks.js';

/** Min indicative price across a non-place room's products. Returns null when none exist. */
export function roomPriceMin(roomId) {
  if (roomId === 'interior-design') return null;
  if (roomId === 'paintings') {
    // Originals only for the "from" hint — commissions are priced per canvas.
    const originals = ARTWORKS.filter((a) => a.availability !== 'Painted to Commission');
    const prices = originals.map((a) => a.price).filter((n) => typeof n === 'number');
    return prices.length ? Math.min(...prices) : null;
  }
  const prices = piecesByRoom(roomId)
    .map((p) => p.price)
    .filter((n) => typeof n === 'number');
  return prices.length ? Math.min(...prices) : null;
}

/**
 * Short honest price line for a room.
 * e.g. "From ₦480,000" · or "Quoted per project" for Interior Design · null when unknown.
 */
export function roomPriceHint(roomId) {
  if (roomId === 'interior-design') return 'Quoted per project';
  const min = roomPriceMin(roomId);
  return min !== null ? `From ${formatNaira(min)}` : null;
}
