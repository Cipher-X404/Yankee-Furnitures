/**
 * Yankee Furniture — Collections S8: The Invitation & Return
 * Offers the Place Door (whole-house interior commission) with practical studio
 * terms directly beside the action, plus a clean return jump to the catalog.
 */

import { createElement, on } from '@utils/dom.js';
import { resolveRoute } from '@utils/path-resolver.js';
import { SITE_CONFIG } from '@data/site-config.js';
import { gsap } from '@animations/gsap-config.js';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

/**
 * Mounts Section 8 (Whole-House Commission & Return).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountCommissionReturn(parent) {
  const returnBtn = createElement(
    'button',
    { type: 'button', class: 'yfc-btn yfc-btn--ghost' },
    ['Return to the piece catalog ↑']
  );

  const section = createElement(
    'section',
    {
      class: 'yf-room yfc-commission',
      'aria-label': 'Commission an entire room or return to the catalog',
    },
    [
      createElement('div', { class: 'container-shell yfc-commission__grid' }, [
        createElement('div', { class: 'yfc-commission__main' }, [
          createElement('h2', { class: 'yfc-commission__title' }, [
            'Rather draw the whole house around your life?',
          ]),
          createElement('p', { class: 'yfc-commission__copy' }, [
            'Start with a floor plan and a conversation. Our Owerri studio coordinates custom dimensions, timber finishes, lighting plans, and white-glove installation across Nigeria.',
          ]),
          createElement('div', { class: 'yfc-commission__actions' }, [
            createElement(
              'a',
              {
                href: resolveRoute('/collections/interior-design/'),
                class: 'yfc-btn yfc-btn--primary',
                'data-threshold-link': 'true',
                'data-cursor-magnetic': 'true',
              },
              ['Commission the room →']
            ),
            createElement(
              'a',
              {
                href: resolveRoute('/contact/'),
                class: 'yfc-btn yfc-btn--ghost',
              },
              ['Book a showroom visit']
            ),
            returnBtn,
          ]),
        ]),
        createElement('dl', { class: 'yfc-commission__terms' }, [
          createElement('div', {}, [
            createElement('dt', {}, ['Showroom']),
            createElement('dd', {}, [SITE_CONFIG.contact.addressCopy]),
          ]),
          createElement('div', {}, [
            createElement('dt', {}, ['Hours']),
            createElement('dd', {}, [SITE_CONFIG.contact.hours]),
          ]),
          createElement('div', {}, [
            createElement('dt', {}, ['Build schedule']),
            createElement('dd', {}, ['3–6 weeks for made-to-order pieces']),
          ]),
          createElement('div', {}, [
            createElement('dt', {}, ['Direct line']),
            createElement('dd', {}, [SITE_CONFIG.contact.email]),
          ]),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  const offReturn = on(returnBtn, 'click', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      document.getElementById('catalog')?.scrollIntoView();
      return;
    }
    gsap.to(window, {
      duration: 1.1,
      ease: 'power3.inOut',
      scrollTo: { y: '#catalog', offsetY: 72 },
    });
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from(section.querySelector('.yfc-commission__grid'), {
      autoAlpha: 0,
      y: 28,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        once: true,
      },
    });
  });

  return () => {
    offReturn();
    mm.revert();
  };
}
