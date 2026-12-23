/**
 * Yankee Furniture — Completed Projects S6: Closing Commission Spread
 * Invites visitors to start their own residency alongside Owerri studio terms
 * and clean return links to the Gallery & Collections.
 */

import { createElement } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { buildEnquiryHref } from '@utils/enquiry-context.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { gsap } from '@animations/gsap-config.js';

/**
 * Mounts Section 6 (Closing Commission Spread).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountCommissionClose(parent) {
  const section = createElement(
    'section',
    {
      class: 'yf-room yfr-close',
      'aria-label': 'Start a residency commission',
    },
    [
      createElement('div', { class: 'container-shell yfr-close__grid' }, [
        createElement('div', { class: 'yfr-close__main' }, [
          createElement('p', { class: 'yfr-kicker' }, ['Next Commission']),
          createElement('h2', { class: 'yfr-close__title' }, [
            'The next room on this reel can be yours.',
          ]),
          createElement('p', { class: 'yfr-close__copy' }, [
            'Bring us an empty shell, a floor plan, or a single room that needs warmth. We measure daylight first, build every major frame in Owerri, and install down to the final lamp.',
          ]),
          createElement('div', { class: 'yfr-close__actions' }, [
            createElement(
              'a',
              {
                href: resolveRoute(buildEnquiryHref({ intent: 'room', from: 'completed-projects' })),
                class: 'yfr-btn yfr-btn--copper',
                'data-cursor-magnetic': 'true',
              },
              ['Book a consultation']
            ),
            createElement(
              'a',
              { href: resolveRoute('/gallery/'), class: 'yfr-btn yfr-btn--ghost' },
              ['Back to Gallery']
            ),
            createElement(
              'a',
              { href: resolveRoute('/collections/'), class: 'yfr-btn yfr-btn--ghost' },
              ['Explore Collections']
            ),
          ]),
        ]),
        createElement('dl', { class: 'yfr-close__terms' }, [
          createElement('div', {}, [createElement('dt', {}, ['Studio']), createElement('dd', {}, [SITE_CONFIG.contact.addressCopy])]),
          createElement('div', {}, [createElement('dt', {}, ['Hours']), createElement('dd', {}, [SITE_CONFIG.contact.hours])]),
          createElement('div', {}, [createElement('dt', {}, ['Typical span']), createElement('dd', {}, ['6–11 weeks from drawing to placement'])]),
          createElement('div', {}, [createElement('dt', {}, ['Email']), createElement('dd', {}, [SITE_CONFIG.contact.email])]),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from(section.querySelector('.yfr-close__grid'), {
      autoAlpha: 0,
      y: 26,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        once: true,
      },
    });
  });

  return () => mm.revert();
}
