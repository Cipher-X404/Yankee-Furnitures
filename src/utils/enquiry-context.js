/**
 * Yankee Furniture — Enquiry Context Utilities
 * The house-metaphor payoff (13-contact.md): every "Enquire →" link across the
 * site passes context to the front desk via URL params, and the note card
 * on /contact/ pre-fills itself from them.
 *
 * Contract: ?intent=piece|room|visit|other &about=<piece name>&from=<room slug>
 */

const VALID_INTENTS = new Set(['piece', 'room', 'visit', 'other']);

/**
 * Builds a /contact/ URL with prefill context.
 * @param {{ intent?: string, about?: string, from?: string }} context
 * @returns {string} Route including query string (unresolved — pass through resolveRoute)
 */
export function buildEnquiryHref(context = {}) {
  const params = new URLSearchParams();
  if (context.intent && VALID_INTENTS.has(context.intent)) {
    params.set('intent', context.intent);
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
    intent: VALID_INTENTS.has(intent) ? intent : null,
    about: params.get('about'),
    from: params.get('from'),
  };
}
