/**
 * Yankee Furniture — Admin Desk Data
 * Demo operating data for The Desk (admin). Inventory is derived from the
 * public PIECES catalogue so names, materials, sizes and prices always match
 * the storefront; orders, enquiries, customers and the activity record are
 * hand-written desk samples. Swap this module for API calls when a backend
 * lands — the views only read through the accessors below.
 */

import { PIECES } from './pieces.js';

/* ------------------------------------------------------------------ */
/* Inventory — derived from the public catalogue                       */
/* ------------------------------------------------------------------ */

export const INVENTORY_STATES = {
  bench: { label: 'On the bench', short: 'BENCH' },
  showroom: { label: 'In the showroom', short: 'SHOWROOM' },
  order: { label: 'Made to order', short: 'TO ORDER' },
  sold: { label: 'Sold', short: 'SOLD' },
};

function deriveInventoryState(piece, index) {
  const availability = piece.availability || '';
  if (availability.includes('Showroom')) {
    // Most showroom pieces stand for sale; a few have already been sold.
    return index % 4 === 1 ? 'sold' : 'showroom';
  }
  // Made-to-order pieces: some are already on the bench being made.
  return index % 3 === 0 ? 'bench' : 'order';
}

export const INVENTORY = PIECES.map((piece, index) => ({
  id: piece.id,
  name: piece.name,
  material: piece.provenance?.material || '—',
  maker: piece.provenance?.maker || 'YANKEE WORKSHOP',
  dimensions: piece.dimensions || '—',
  price: piece.price || 0,
  priceNote: piece.priceNote || 'From',
  leadTime: piece.leadTime || '—',
  image: piece.image,
  imageAlt: piece.imageAlt || piece.name,
  state: deriveInventoryState(piece, index),
}));

export function inventoryByState(state) {
  return INVENTORY.filter((item) => item.state === state);
}

export function inventoryCounts() {
  return Object.keys(INVENTORY_STATES).reduce((acc, key) => {
    acc[key] = inventoryByState(key).length;
    return acc;
  }, {});
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export const ORDER_STATES = [
  'Confirmed',
  'In the workshop',
  'Ready for delivery',
  'Delivered',
];

function pieceNameAt(index) {
  return PIECES[index % PIECES.length]?.name || 'Bespoke piece';
}

function piecePriceAt(index) {
  return PIECES[index % PIECES.length]?.price || 0;
}

export const ORDERS = [
  { id: 'YF-1042', client: 'Adaeze Okonkwo', pieceIndex: 0, value: piecePriceAt(0), state: 'In the workshop', placed: '12 Dec', channel: 'Showroom' },
  { id: 'YF-1041', client: 'Emeka Nwosu', pieceIndex: 1, value: piecePriceAt(1), state: 'Ready for delivery', placed: '09 Dec', channel: 'WhatsApp' },
  { id: 'YF-1040', client: 'Mrs. Bello', pieceIndex: 2, value: piecePriceAt(2), state: 'In the workshop', placed: '08 Dec', channel: 'Email' },
  { id: 'YF-1039', client: 'Chidi Eze', pieceIndex: 3, value: piecePriceAt(3), state: 'Confirmed', placed: '07 Dec', channel: 'Showroom' },
  { id: 'YF-1038', client: 'Halima Yusuf', pieceIndex: 4, value: piecePriceAt(4), state: 'Delivered', placed: '02 Dec', channel: 'Email' },
  { id: 'YF-1037', client: 'Tunde Bakare', pieceIndex: 5, value: piecePriceAt(5), state: 'Delivered', placed: '28 Nov', channel: 'WhatsApp' },
  { id: 'YF-1036', client: 'Ngozi Adeyemi', pieceIndex: 6, value: piecePriceAt(6), state: 'Delivered', placed: '24 Nov', channel: 'Showroom' },
];

export function orderPieceName(order) {
  return pieceNameAt(order.pieceIndex);
}

export function openOrders() {
  return ORDERS.filter((order) => order.state !== 'Delivered');
}

export function bookedValue() {
  return ORDERS.reduce((sum, order) => sum + (order.value || 0), 0);
}

export function advanceOrder(id) {
  const order = ORDERS.find((entry) => entry.id === id);
  if (!order) return null;
  const currentIndex = ORDER_STATES.indexOf(order.state);
  if (currentIndex < 0 || currentIndex >= ORDER_STATES.length - 1) return null;
  order.state = ORDER_STATES[currentIndex + 1];
  return order;
}

/* ------------------------------------------------------------------ */
/* Enquiries                                                           */
/* ------------------------------------------------------------------ */

export const ENQUIRIES = [
  { id: 'ENQ-231', subject: 'Bespoke dining table for ten', channel: 'WhatsApp', time: '09:41', state: 'New', excerpt: 'Walnut, seats ten, delivery to Ikeja before Christmas.' },
  { id: 'ENQ-230', subject: 'Owerri Sofa in emerald velvet', channel: 'Email', time: '08:15', state: 'New', excerpt: 'Asking about fabric options and the 5–7 week lead time.' },
  { id: 'ENQ-229', subject: 'Portrait commission — family of four', channel: 'Email', time: 'Yesterday', state: 'Replied', excerpt: 'Sent reference photos; awaiting size confirmation.' },
  { id: 'ENQ-228', subject: 'Showroom visit — Saturday morning', channel: 'Call', time: 'Yesterday', state: 'Booked', excerpt: 'Couple visiting from Abuja; interested in lighting.' },
  { id: 'ENQ-227', subject: 'Travertine coffee table, honed finish', channel: 'WhatsApp', time: 'Mon', state: 'Replied', excerpt: 'Quoted ₦1,250,000 with delivery inside Owerri.' },
  { id: 'ENQ-226', subject: 'Full living-room scheme, GRA', channel: 'Email', time: 'Mon', state: 'Booked', excerpt: 'Interior design consultation booked for Thursday.' },
];

export function newEnquiries() {
  return ENQUIRIES.filter((entry) => entry.state === 'New');
}

export function replyEnquiry(id) {
  const enquiry = ENQUIRIES.find((entry) => entry.id === id);
  if (!enquiry || enquiry.state !== 'New') return null;
  enquiry.state = 'Replied';
  return enquiry;
}

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export const CUSTOMERS = [
  { name: 'Adaeze Okonkwo', location: 'Owerri', orders: 3, totalSpent: 9200000, lastOrder: '12 Dec' },
  { name: 'Emeka Nwosu', location: 'Abuja', orders: 2, totalSpent: 4100000, lastOrder: '09 Dec' },
  { name: 'Mrs. Bello', location: 'Port Harcourt', orders: 4, totalSpent: 14750000, lastOrder: '08 Dec' },
  { name: 'Chidi Eze', location: 'Lagos', orders: 1, totalSpent: 2650000, lastOrder: '07 Dec' },
  { name: 'Halima Yusuf', location: 'Kano', orders: 2, totalSpent: 5300000, lastOrder: '02 Dec' },
  { name: 'Tunde Bakare', location: 'Ibadan', orders: 1, totalSpent: 1850000, lastOrder: '28 Nov' },
];

/* ------------------------------------------------------------------ */
/* Activity record (the strip at the foot of the desk)                 */
/* ------------------------------------------------------------------ */

export const ACTIVITY_RECORDS = [
  { subject: 'YF-1042', event: 'The Owerri Sofa moved to the workshop bench', time: '09:41' },
  { subject: 'ENQ-231', event: 'New WhatsApp enquiry — dining table for ten', time: '09:38' },
  { subject: 'YF-1041', event: 'Orbit Coffee Table marked ready for delivery', time: '08:52' },
  { subject: 'Showroom', event: 'Couple from Abuja booked a Saturday visit', time: '08:15' },
  { subject: 'YF-1038', event: 'Delivered to Halima Yusuf, Kano', time: 'Yesterday' },
  { subject: 'Bench', event: 'Kiln-dried walnut arrived from the timber yard', time: 'Yesterday' },
  { subject: 'ENQ-229', event: 'Portrait commission replied with size options', time: 'Mon' },
];

/* ------------------------------------------------------------------ */
/* Ledger figures for the overview page                                */
/* ------------------------------------------------------------------ */

export const LEDGER = {
  /** Seven-day enquiry counts for the small bar figure. */
  enquiryWeek: [3, 5, 2, 6, 4, 7, 5],
  enquiryWeekLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  showroomVisitsWeek: 47,
  footnotes: [
    'Sum of orders YF-1036 → YF-1042, POS export, 27 Dec.',
    'Bench register, updated at close of workshop, 26 Dec.',
    'Desk inbox count, unanswered at 09:00 WAT.',
    'Showroom door counter, week of 21–27 Dec.',
  ],
};
