/**
 * Yankee Furniture — Shared Enquire Band (the page's one warm CTA)
 * Off-white "light room" band with a single action. Used on every PIECE/PLACE
 * room page (03–12). Links carry enquiry context to the front desk (13-contact).
 */

import { createElement } from '@utils/dom.js';
import { withMotionGuard } from '@animations/animation-utils.js';
import { gsap } from '@animations/gsap-config.js';
import { splitWordsToMasks } from '@utils/text.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';

/**
 * Mounts the shared enquire band.
 * @param {HTMLElement} parent
 * @param {{
 *   title: string,
 *   line: string,
 *   primary: { label: string, href?: string, enquiry?: { intent?: string, about?: string, from?: string } },
 *   secondary: { label: string, href: string },
 *   label?: string,
 * }} config
 * @returns {() => void} Cleanup callback
 */
export function mountEnquireBand(parent, config) {
  const href = config.primary.enquiry
    ? buildEnquiryHref(config.primary.enquiry)
    : config.primary.href;

  const titleEl = createElement('h2', { class: 'yf-enquire__title' }, [config.title]);

  const section = createElement(
    'section',
    { class: 'yf-enquire yf-room yf-room--light', 'aria-label': config.label || 'Enquire' },
    [
      createElement('div', { class: 'yf-enquire__inner container-shell' }, [
        titleEl,
        createElement('p', { class: 'yf-enquire__line' }, [config.line]),
        createElement('div', { class: 'yf-enquire__actions' }, [
          createElement(
            'a',
            {
              href: resolveRoute(href),
              class: 'yf-enquire__primary',
              'data-cursor-magnetic': 'true',
            },
            [config.primary.label, ' →']
          ),
          createElement(
            'a',
            { href: resolveRoute(config.secondary.href), class: 'yf-enquire__secondary' },
            [config.secondary.label]
          ),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  withMotionGuard(
    () => {
      const wordEls = splitWordsToMasks(titleEl);
      gsap.set(wordEls, { yPercent: 110 });
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: 'top 78%', once: true } })
        .to(wordEls, { yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.1 });
    },
    () => {}
  );

  return () => {};
}
