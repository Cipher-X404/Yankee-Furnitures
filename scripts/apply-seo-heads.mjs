/**
 * Yankee Furniture — SEO head upsert (run: node scripts/apply-seo-heads.mjs)
 * Injects per-page <title>, meta description, canonical, theme-color,
 * Open Graph / Twitter card tags, favicon and Organization JSON-LD into each
 * page shell. Idempotent: re-running replaces the previous injected block.
 *
 * NOTE: the site domain is a documented placeholder (matches the placeholder
 * contact email) until the real domain is confirmed — swap SITE here and in
 * public/robots.txt + public/sitemap.xml.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SITE = 'https://yankeefurnitures.ng';
const OG_IMAGE = `${SITE}/images/og-yankee.jpg`;
const OG_ALT = 'A warm room at dusk lit by copper lamplight — Yankee Furnitures & Design';

const PAGES = [
  {
    file: 'src/pages/index.html',
    route: '/',
    title: 'Yankee Furnitures & Design — Luxury Furniture & Interiors, Owerri',
    description:
      'Furniture with presence. Rooms with warmth — luxury furniture and bespoke interior design, made by hand in Owerri, Nigeria. Walk the house.',
  },
  {
    file: 'src/pages/collections/index.html',
    route: '/collections/',
    title: 'Collections — Six Rooms. One House. | Yankee Furnitures & Design',
    description:
      'Walk the Yankee floor plan: living room, dining, accent chairs, lighting, decor and interior design — six rooms under one roof in Owerri.',
  },
  {
    file: 'src/pages/collections/living-room/index.html',
    route: '/collections/living-room/',
    title: 'Living Room Furniture — Sit Down. Stay a While. | Yankee Furnitures',
    description:
      'The Living Alcove — sofas, chairs and comfort designed to hold a whole family. Made to order in Owerri, delivered across Nigeria.',
  },
  {
    file: 'src/pages/collections/dining/index.html',
    route: '/collections/dining/',
    title: 'Dining Tables & Chairs — Gather Around. | Yankee Furnitures',
    description:
      'The Gathering Table — dining tables that extend from everyday dinners to fourteen at Christmas. Made to order in Owerri, delivered nationwide.',
  },
  {
    file: 'src/pages/collections/accent-chairs/index.html',
    route: '/collections/accent-chairs/',
    title: 'Accent Chairs — Every Chair Has a Character. | Yankee Furnitures',
    description:
      'The Soloists — lounge, dining and occasional chairs, each with a voice of its own. Velvet, linen and wood, made in Owerri.',
  },
  {
    file: 'src/pages/collections/lighting/index.html',
    route: '/collections/lighting/',
    title: 'Lighting — The Room After Dark. | Yankee Furnitures & Design',
    description:
      'The Light Rooms — pendants, chandeliers, floor and table lamps that shape a room twice: once by day, once by lamplight.',
  },
  {
    file: 'src/pages/collections/decor/index.html',
    route: '/collections/decor/',
    title: 'Decor Objects — Small Things. Whole Rooms. | Yankee Furnitures',
    description:
      'The Vignette Shelf — trays, bowls, mirrors, candle holders and votives: the small things that finish whole rooms. Shop the look.',
  },
  {
    file: 'src/pages/collections/interior-design/index.html',
    route: '/collections/interior-design/',
    title: 'Interior Design — Rooms Drawn Around Your Life. | Yankee Furnitures',
    description:
      'Whole rooms, from the first sketch to the last lamp. Interior design in Owerri and beyond — one team, one house, start to finish.',
  },
  {
    file: 'src/pages/gallery/index.html',
    route: '/gallery/',
    title: 'Gallery — Every Frame Is a Room. | Yankee Furnitures & Design',
    description:
      'The contact sheet of the house — pieces, rooms and the light between them, photographed in and around Owerri.',
  },
  {
    file: 'src/pages/gallery/showroom/index.html',
    route: '/gallery/showroom/',
    title: 'Visit the Showroom — The Door Is Open. | Yankee Furnitures, Owerri',
    description:
      'The Yankee showroom on Egbu Road, Owerri — Mon–Sat, 9am–6pm. Sit in everything; nothing here is precious. Walk in or book a visit.',
  },
  {
    file: 'src/pages/gallery/completed-projects/index.html',
    route: '/gallery/completed-projects/',
    title: 'Completed Projects — Every Room Was Once Empty. | Yankee Furnitures',
    description:
      'Residencies — whole rooms drawn around real lives in Owerri. Read the client voices behind the furniture, from first sketch to placement.',
  },
  {
    file: 'src/pages/about/index.html',
    route: '/about/',
    title: 'About the Workshop — The Hands Behind the House. | Yankee Furnitures',
    description:
      'Yankee Furnitures & Design Ltd, founded 2016 in Owerri. Furniture made by hand from timber, brass, stone and cloth — and made to be repaired.',
  },
  {
    file: 'src/pages/contact/index.html',
    route: '/contact/',
    title: 'Contact — Leave a Note at the Desk. | Yankee Furnitures & Design',
    description:
      'Enquiries about pieces, whole rooms and showroom visits. A real person reads every note — usually the designer who would draw your room.',
  },
];

const BLOCK_MARKER_START = '<!-- SEO:START -->';
const BLOCK_MARKER_END = '<!-- SEO:END -->';

function jsonLd(page) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': ['Organization', 'FurnitureStore'],
    name: 'Yankee Furnitures & Design Ltd',
    url: `${SITE}/`,
    logo: `${SITE}/favicon.svg`,
    description: page.description,
    image: OG_IMAGE,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '24 Egbu Road',
      addressLocality: 'Owerri',
      addressRegion: 'Imo State',
      addressCountry: 'NG',
    },
    openingHours: 'Mo-Sa 09:00-18:00',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'hello@yankeefurnitures.ng',
    },
  });
}

function seoBlock(page) {
  return `${BLOCK_MARKER_START}
    <link rel="canonical" href="${SITE}${page.route}" />
    <meta name="theme-color" content="#0D0D0F" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Yankee Furnitures & Design" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:url" content="${SITE}${page.route}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:alt" content="${OG_ALT}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${page.title}" />
    <meta name="twitter:description" content="${page.description}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <script type="application/ld+json">${jsonLd(page)}</script>
    ${BLOCK_MARKER_END}`;
}

for (const page of PAGES) {
  let html = readFileSync(resolve(page.file), 'utf8');

  // Strip any previous injected block (idempotent re-runs)
  html = html.replace(
    new RegExp(`\\s*${BLOCK_MARKER_START}[\\s\\S]*?${BLOCK_MARKER_END}`),
    ''
  );

  // Unique title
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`);

  // Unique description (single-line meta, replaces any existing description tag)
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${page.description}" />`
  );

  // Inject the SEO block right after the description
  html = html.replace(
    /(<meta name="description"[^>]*\/>)/,
    `$1\n    ${seoBlock(page)}`
  );

  writeFileSync(resolve(page.file), html);
  console.log('seo ok:', page.file);
}
