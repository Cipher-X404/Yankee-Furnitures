/**
 * Yankee Furniture — Central Site Configuration & SEO Conventions
 */

export const SITE_CONFIG = {
  brandName: 'Yankee Furnitures & Design Ltd',
  shortBrandName: 'Yankee Furniture',
  locationLabel: 'OWERRI, NG',
  titleTemplate: '%s | Yankee Furnitures & Design',
  defaultTitle: 'Yankee Furnitures & Design',
  defaultDescription: '',
  locale: 'en_US',
  lang: 'en',
  trailingSlash: true,
  features: {
    smoothScroll: true,
    customCursor: true,
    preloader: false,
    pageTransitions: false,
  },
  socialLinks: [
    { id: 'instagram', label: 'INSTAGRAM', url: '#' },
    { id: 'facebook', label: 'FACEBOOK', url: '#' },
  ],
  icons: {
    menuOpen: 'ri-menu-line',
    menuClose: 'ri-close-line',
    arrowRight: 'ri-arrow-right-line',
    arrowUpRight: 'ri-arrow-right-up-line',
    chevronDown: 'ri-arrow-down-s-line',
  },
  /**
   * Contact block — PLACEHOLDER DETAILS (open decision 3): clearly-fake phone
   * pattern and a sample email until real ones are confirmed. Never presented
   * as verified.
   */
  contact: {
    email: 'hello@yankeefurnitures.ng',
    phoneDisplay: '+234 800 000 0000',
    phoneHref: 'tel:+2348000000000',
    whatsappDisplay: '+234 800 000 0001',
    whatsappHref: 'https://wa.me/2348000000001',
    addressLines: ['24 Egbu Road', 'Owerri, Imo State', 'Nigeria'],
    addressCopy: '24 Egbu Road, Owerri, Imo State, Nigeria',
    hours: 'Mon–Sat, 9AM–6PM',
  },
  legal: {
    copyright: '© 2026 Yankee Furnitures & Design Ltd. All rights reserved.',
  },
};
