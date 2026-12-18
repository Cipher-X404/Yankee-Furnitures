/**
 * Yankee Furniture — Enquiry Context Utilities
 * The house-metaphor payoff (13-contact.md): every "Enquire →" link across the
 * site passes context to the front desk via URL params, and the note card
 * on /contact/ pre-fills itself from them.
 *
 * Contract: ?intent=piece|room|visit|else &about=<piece name>&from=<room slug>
 * ('other' is accepted as a legacy alias for 'else'.)
 */

const VALID_INTENTS = new Set(['piece', 'room', 'visit', 'else']);
const INTENT_ALIASES = { other: 'else' };

/** Normalizes an intent id ('other' → 'else'), returning null when invalid. */
function normalizeIntent(intent) {
  const canonical = INTENT_ALIASES[intent] ?? intent;
  return VALID_INTENTS.has(canonical) ? canonical : null;
}

/**
 * Builds a /contact/ URL with prefill context.
 * @param {{ intent?: string, about?: string, from?: string }} context
 * @returns {string} Route including query string (unresolved — pass through resolveRoute)
 */
export function buildEnquiryHref(context = {}) {
  const params = new URLSearchParams();
  const intent = normalizeIntent(context.intent);
  if (intent) {
    params.set('intent', intent);
  }
  if (context.about) {
    params.set('about', context.about);
  }
  if (context.from) {
    params.set('from', context.from);
  }
  const query = params.toString();
  return query ? `/contact/?${query}` : '/contact/';
}

/**
 * Parses the current URL's enquiry context.
 * @param {string} [search=window.location.search]
 * @returns {{ intent: string|null, about: string|null, from: string|null }}
 */
export function parseEnquiryContext(search) {
  const params = new URLSearchParams(
    search ?? (typeof window !== 'undefined' ? window.location.search : '')
  );
  const intent = params.get('intent');
  return {
    intent: normalizeIntent(intent),
    about: params.get('about'),
    from: params.get('from'),
  };
}
