/**
 * Yankee Furnitures — SEO head upsert (run: node scripts/apply-seo-heads.mjs)
 * Injects per-page <title>, meta description, canonical, theme-color,
 * Open Graph / Twitter card tags, favicon and JSON-LD into all 14 page shells.
 * Idempotent: re-running replaces the previous injected block.
 *
 * Note: domain (`yankeefurnitures.ng`) and contact details are documented
 * placeholders until confirmed (matches SITE_CONFIG.siteUrl and contact block).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ARTWORKS } from '../src/data/artworks.js';

const SITE = 'https://yankeefurnitures.ng';
const OG_IMAGE = `${SITE}/images/og-yankee.jpg`;
const OG_ALT = 'Warm room at dusk with velvet furniture and framed artwork — Yankee Furnitures & Design';

const PAGES = [
  {
    file: 'src/pages/index.html',
    route: '/',
    title: 'Yankee Furnitures & Design — Furniture, Paintings & Interiors, Owerri',
    description:
      'Furniture, lighting, objects and original paintings — plus portraits painted to order and interior design, made by hand in Owerri, Nigeria. Browse all seven offerings.',
  },
  {
    file: 'src/pages/collections/index.html',
    route: '/collections/',
    title: 'Collections — Seven Offerings. One House. | Yankee Furnitures & Design',
    description:
      'Browse seven Yankee offerings: living room, dining, accent chairs, lighting, decor, Paintings & Portraits in The Salon, and interior design in Owerri.',
  },
  {
    file: 'src/pages/collections/living-room/index.html',
    route: '/collections/living-room/',
    title: 'Living Room Furniture — Sofas, Stone & Timber | Yankee Furnitures',
    description:
      'Shop the Living Room collection in Owerri: The Owerri Sofa, travertine coffee tables, side chairs, rugs and consoles — with indicative prices, dimensions and lead times.',
  },
  {
    file: 'src/pages/collections/dining/index.html',
    route: '/collections/dining/',
    title: 'Dining Tables, Chairs & Settings | Yankee Furnitures Owerri',
    description:
      'Dining tables extending from 240 to 360 cm and complete Everyday, Ceremony and Feast settings. Indicative NGN pricing, dimensions and lead times.',
  },
  {
    file: 'src/pages/collections/accent-chairs/index.html',
    route: '/collections/accent-chairs/',
    title: 'Accent Chairs — Four Distinct Silhouettes | Yankee Furnitures',
    description:
      'The Reader, The Host, The Window and The Quiet One — four accent chairs in leather, bouclé, rattan and velvet. Prices, dimensions and Quick View.',
  },
  {
    file: 'src/pages/collections/lighting/index.html',
    route: '/collections/lighting/',
    title: 'Lighting — Pendants, Floor & Table Lamps | Yankee Furnitures',
    description:
      'Pendants, chandeliers, floor lamps, table lamps and sconces in brass and opal glass. Try the dimmer room and shop with clear prices and lead times.',
  },
  {
    file: 'src/pages/collections/decor/index.html',
    route: '/collections/decor/',
    title: 'Decor & Objects — Nine Specimens for the Shelf | Yankee Furnitures',
    description:
      'Brass trays, stoneware vases, mirrors, candle holders, bowls, sculpture and linen — shop nine objects for your shelves with clear prices and dimensions.',
  },
  {
    file: 'src/pages/collections/paintings/index.html',
    route: '/collections/paintings/',
    title: 'Paintings & Portraits — The Salon | Yankee Furnitures, Owerri',
    description:
      'Original oil paintings and portraits painted from your photographs. All 11 works in The Salon, with dimensions and prices, and portrait commissions from your own photographs.',
    ld: 'salon',
  },
  {
    file: 'src/pages/collections/interior-design/index.html',
    route: '/collections/interior-design/',
    title: 'Interior Design — Rooms Drawn Around You | Yankee Furnitures',
    description:
      'Interior design in Owerri and nationwide: floor plans, custom furniture, lighting and original art delivered by one studio. Build your room brief.',
  },
  {
    file: 'src/pages/gallery/index.html',
    route: '/gallery/',
    title: 'Gallery — Furniture, Rooms & Original Paintings | Yankee Furnitures',
    description:
      'Browse Yankee furniture, lighting, decor, original paintings and design schemes in our filterable gallery — plus visit the showroom.',
  },
  {
    file: 'src/pages/gallery/showroom/index.html',
    route: '/gallery/showroom/',
    title: 'Visit the Showroom — 24 Egbu Road, Owerri | Yankee Furnitures',
    description:
      'Visit Yankee at 24 Egbu Road, Owerri — Mon–Sat, 9am–6pm. Sit furniture, see lighting and view original oil paintings and portraits in person.',
  },
  {
    file: 'src/pages/gallery/completed-projects/index.html',
    route: '/gallery/completed-projects/',
    title: 'Completed Projects & Design Schemes | Yankee Furnitures, Owerri',
    description:
      'Interior design directions and styling studies from Yankee Furnitures in Owerri — room schemes combining furniture, lighting and original paintings, and how we work on yours.',
  },
  {
    file: 'src/pages/about/index.html',
    route: '/about/',
    title: 'About the Workshop — Made by Hand in Owerri | Yankee Furnitures',
    description:
      'Yankee Furnitures & Design Ltd — furniture made by hand from timber, brass and cloth, alongside original paintings, portraits painted to order and interior design in Owerri, Nigeria.',
  },
  {
    file: 'src/pages/contact/index.html',
    route: '/contact/',
    title: 'Contact — The Switchboard & Desk | Yankee Furnitures, Owerri',
    description:
      'Reach the Yankee Furnitures desk by phone, WhatsApp, email or in person at 24 Egbu Road, Owerri (Mon–Sat 9am–6pm), or leave a pre-filled note at the console.',
  },
];

const BLOCK_MARKER_START = '<!-- SEO:START -->';
const BLOCK_MARKER_END = '<!-- SEO:END -->';

function jsonLd(page) {
  if (page.ld === 'salon') {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: page.title,
          description: page.description,
          url: `${SITE}${page.route}`,
        },
        {
          '@type': 'ItemList',
          name: 'The Salon — Paintings & Portraits',
          numberOfItems: ARTWORKS.length,
          itemListElement: ARTWORKS.map((art, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'VisualArtwork',
              name: art.title,
              artMedium: art.medium,
              artform: art.tagLabel,
              image: `${SITE}${art.image}`,
              width: `${art.widthCm} cm`,
              height: `${art.heightCm} cm`,
              creator: {
                '@type': 'Organization',
                name: 'Yankee Furnitures & Design Ltd',
              },
            },
          })),
        },
      ],
    });
  }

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

  html = html.replace(
    new RegExp(`\\s*${BLOCK_MARKER_START}[\\s\\S]*?${BLOCK_MARKER_END}`),
    ''
  );

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${page.description}" />`
  );

  html = html.replace(
    /(<meta name="description"[^>]*\/>)/,
    `$1\n    ${seoBlock(page)}`
  );

  writeFileSync(resolve(page.file), html);
  console.log('seo ok:', page.file);
}
