# Yankee Furnitures & Design

Fifteen-entry multi-page website (14 public routes plus `/404/`) for **Yankee Furnitures & Design Ltd** (Owerri, Nigeria): furniture rooms, lighting, decor, a Paintings & Portraits Salon, interior design studio commissions, an archive gallery, showroom, completed design directions, and an enquiry switchboard.

All paintings are served from local WebP files in `public/images/art/` and rendered through a shared `framedArt()` moulding-and-mat component (`src/components/collection-worlds/shared.js`) at natural ratio, never cover-cropped, never stretched, and never filtered grayscale. Room and studio photography lives locally in `public/images/rooms/`. Fonts are self-hosted via `@fontsource` (Cormorant Garamond, Hanken Grotesk, Syne, Anton) and bundled Remix Icon; Naira prices (`₦`) use Hanken Grotesk with tabular lining numerals.

## Technology Stack

- **HTML5** — multi-page static entry documents in `src/pages/`
- **Vite** — multi-page development server, bundler and static production build (`vite.config.js` with `appType: 'mpa'`)
- **Tailwind CSS v4** (`@tailwindcss/vite`) plus modular brand and page stylesheets in `src/styles/`
- **Vanilla JavaScript (ES Modules)** — page entry controllers and DOM components
- **GSAP & ScrollTrigger** — scroll choreography and reveals (guarded by `prefers-reduced-motion`)
- **Lenis** — smooth scrolling synchronised with GSAP's ticker
- **Remix Icon** — icon font and glyphs

## Folder Structure

```text
├── public/                          # Static files served from "/"
│   ├── images/
│   │   ├── art/                     # 11 Salon painting WebPs (full-resolution)
│   │   │   └── thumbs/              # 640px WebP srcset variants for wall/plate previews
│   │   ├── rooms/                   # 58 local room, product and studio WebPs
│   │   ├── hero-mansion-poster.jpg   # Home hero poster (eager, LCP-friendly)
│   │   └── og-yankee.jpg            # Open Graph share image
│   ├── videos/                      # Hero walkthrough films (deferred until scroll/intent)
│   ├── 404.html                     # Static host fallback forwarding to /404/
│   ├── favicon.svg, icon-512.png, apple-touch-icon.png
│   ├── robots.txt, sitemap.xml, site.webmanifest
├── src/
│   ├── assets/images/branding/      # YF emblem SVG
│   ├── animations/                  # GSAP config, Lenis/ScrollTrigger sync, hero choreography
│   ├── components/
│   │   ├── about/                   # About sheet, making, belief/stations, floor-plan links
│   │   ├── collection-worlds/       # 6 product/painting worlds + Interior Design + shared UI/QV
│   │   ├── collections/hub.js       # /collections/ hub (7 offerings, material filters)
│   │   ├── contact/                 # Contact switchboard, console and record sheet
│   │   ├── gallery/                 # Gallery marquee hero, filterable archive wall & lightbox
│   │   ├── hero/                    # Home mansion hero
│   │   ├── home/                    # Home sections (craft, editions, Salon band, directory, residency, materials, showroom)
│   │   ├── layout/                  # Shared page layout orchestrator and YANKEE footer
│   │   ├── navigation/              # Fullscreen navigation overlay & collapsed top bar
│   │   ├── projects/                # Completed Projects register and direction study
│   │   ├── shared/                  # Preloader, custom cursor, threshold intro
│   │   └── showroom/                # Showroom visitor sections
│   ├── data/                        # Site config, rooms/offerings registry, artworks, pieces, projects, media dimensions
│   ├── pages/                       # Vite MPA root — 15 HTML entries and their page entry scripts
│   ├── scripts/                     # Global runtime bootstrap and page initializer
│   ├── styles/                      # main.css token layers, page CSS, worlds CSS, polish.css (last)
│   └── utils/                       # DOM, path resolver, enquiry context, accessibility, device/motion helpers
├── ANIMATIONS.md                    # Motion reference notes
├── package.json
└── vite.config.js
```

## Install, Develop, Build, Preview

1. Node.js 20+ (`npm install`).
2. Commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite MPA dev server with trailing-slash route normalization |
| `npm run build` | Builds all 15 HTML entries from `src/pages/` into `dist/` |
| `npm run preview` | Serves the built `dist/` directory locally (port 4173 by default) |

All 15 pages call `initPage({ pageId, onInit })` from `@scripts/main.js`. Shared shell mounting (`fullscreen-navigation` and footer) is handled by `src/components/layout/page-layout.js`; individual HTML files keep minimal `<main id="main-content">` markup so client-rendered pages load progressively.

## Routes (14 public + `/404/` = 15 HTML entries)

Collection indices (`COLLECTION_ROOMS` in `src/data/rooms.js`) skip `02.06` by design and keep Salon (`02.07`) before Interior Design (`02.08`, `isPlace: true` — a studio/service place, not a fixed-furniture catalogue).

| Page | URL | HTML entry | Data / main component |
| --- | --- | --- | --- |
| Home | `/` | `src/pages/index.html` | `src/pages/home/home.js` (mansion hero + Home sections + `#home-salon`) |
| Collections Hub | `/collections/` | `src/pages/collections/index.html` | `src/components/collections/hub.js` |
| Living Room (`02.01`) | `/collections/living-room/` | `src/pages/collections/living-room/index.html` | `collection-worlds/living-world.js` |
| Dining (`02.02`) | `/collections/dining/` | `src/pages/collections/dining/index.html` | `collection-worlds/dining-world.js` |
| Accent Chairs (`02.03`) | `/collections/accent-chairs/` | `src/pages/collections/accent-chairs/index.html` | `collection-worlds/chairs-world.js` |
| Lighting (`02.04`) | `/collections/lighting/` | `src/pages/collections/lighting/index.html` | `collection-worlds/lighting-world.js` |
| Decor (`02.05`) | `/collections/decor/` | `src/pages/collections/decor/index.html` | `collection-worlds/decor-world.js` |
| Paintings & Portraits — The Salon (`02.07`) | `/collections/paintings/` | `src/pages/collections/paintings/index.html` | `collection-worlds/salon-world.js` |
| Interior Design (`02.08`, `isPlace`) | `/collections/interior-design/` | `src/pages/collections/interior-design/index.html` | `collection-worlds/interior-world.js` |
| About | `/about/` | `src/pages/about/index.html` | `components/about/*` (matter, making, belief, house) |
| Gallery | `/gallery/` | `src/pages/gallery/index.html` | `edge-blur-marquee-hero.js` + `contact-sheet.js` |
| Showroom | `/gallery/showroom/` | `src/pages/gallery/showroom/index.html` | `components/showroom/visitor.js` |
| Completed Projects | `/gallery/completed-projects/` | `src/pages/gallery/completed-projects/index.html` | `components/projects/{register,essay}.js` (design directions & styling studies) |
| Contact | `/contact/` | `src/pages/contact/index.html` | `switchboard.js`, `console.js` (`#the-console`), `record-sheet.js` |
| Not Found (noindex, excluded from sitemap) | `/404/` | `src/pages/404/index.html` | `src/pages/404/index.js` |

## Adding or Updating Routes

1. Create the folder and `index.html` + entry script under `src/pages/<route>/`.
2. Add the file to `PAGE_ENTRIES` and the route to `ROUTE_PATHS` in `vite.config.js`.
3. Add navigation metadata to `src/data/navigation.js` if it belongs in the menu and add its URL to `public/sitemap.xml` if it is a public canonical page.
4. Run `npm run build` to verify all entry points compile.
