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
| `npm run build` | Builds all 18 HTML entries from `src/pages/` into `dist/` |
| `npm run preview` | Serves the built `dist/` directory locally (port 4173 by default) |
| `npm run desk:invite` | Mints a join code for a new desk keeper (see "The Desk") |

All 15 pages call `initPage({ pageId, onInit })` from `@scripts/main.js`. Shared shell mounting (`fullscreen-navigation` and footer) is handled by `src/components/layout/page-layout.js`; individual HTML files keep minimal `<main id="main-content">` markup so client-rendered pages load progressively.

## Routes (14 public + `/404/` + 3 admin = 18 HTML entries)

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
| The Desk — staff console (noindex) | `/admin/` | `src/pages/admin/index.html` | `components/admin/admin-shell.js` |
| The Desk — sign in (noindex) | `/admin/login/` | `src/pages/admin/login/index.html` | `components/admin/admin-auth-ui.js` |
| The Desk — redeem a join code (noindex) | `/admin/signup/` | `src/pages/admin/signup/index.html` | `components/admin/admin-auth-ui.js` |

## The Desk (staff admin)

`/admin/` is a staff console, built as standalone MPA entries so it never inherits
the public site's chrome or Barba navigation. It is **not** a security boundary —
the site has no back end of its own, so every check it makes is advisory and is
enforced only in the browser. The desk says so on its face; so should you when
you describe it to anyone.

**What it does enforce, client-side:**

- No open registration. A new keeper redeems a **join code** the owner issued;
  the code carries their role, so nobody picks their own authority.
- Passwords are stored as salted **PBKDF2-HMAC-SHA256** digests (210,000
  iterations), never in plaintext.
- Sign-in backs off and locks out after five failures.
- Sessions expire — 8 hours absolute, 1 hour idle — and are signed with a
  per-install secret, so a hand-edited `localStorage` session is refused.
- Roles map to **permissions**; the console shows only the entries a role
  holds, and every mutating action re-checks its permission.

**Roles.** `Owner` holds everything. `Workshop` reads the desk, inventory,
orders and enquiries, and may advance orders and reply. `Showroom` reads the
desk, enquiries and customers, and may reply.

### Issuing a join code

```bash
npm run desk:invite -- --role Workshop
npm run desk:invite -- --role Showroom --count 3
```

The tool prints a code and its SHA-256 hash. Put **only the hash** in `.env`:

```bash
VITE_DESK_INVITE_HASHES='{"<sha256hex>":"Workshop"}'
```

Rebuild so the desk learns it, and hand the code to the keeper out of band.
The code never enters the bundle — only its hash does, which cannot be
reversed into the code. With `VITE_DESK_INVITE_HASHES` unset, the join page
refuses every code.

> Issuing more codes **replaces** the allow-list unless you merge the hashes.
> Keep the previous ones or those keepers can no longer join.

**In a development build only**, the desk seeds a demo owner
(`desk@yankeefurnitures.ng` / `atelier-2026`) and a demo join code
(`DESK-DEMO-2026`). Both are stripped from production builds — verified absent
from `dist/`.

### Limits to keep in mind

- A join code can be redeemed once **per device**; a second device can redeem
  the same code, because there is no shared store to mark it spent.
- Revoking a key stops it signing in **on that device** only.
- Roles gate what is *shown*. The server must gate what is *allowed*.
- Everything is held in `localStorage`, readable by any script on the origin.

When a back end arrives, the server must own authentication, authorisation,
validation, rate limiting, sessions and CSRF. See the security audit notes.

## Security headers

`public/_headers` carries the response-header rules (CSP, HSTS,
`X-Content-Type-Options`, `frame-ancestors`, `Referrer-Policy`,
`Permissions-Policy`, cache rules). Netlify and Cloudflare Pages read it from
the publish root automatically. **Other hosts need the same rules in their own
syntax** — for nginx, for example:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com; img-src 'self' data: blob: https://images.unsplash.com; media-src 'self' blob: https://videos.pexels.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:; object-src 'none'" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

`style-src` needs `'unsafe-inline'` because the desk sets CSS custom properties
inline (the enquiry meter bars). Serve the CSP in
`Content-Security-Policy-Report-Only` first and watch for violations before
enforcing it. `public/robots.txt` keeps `/admin/` out of crawlers, and
`X-Robots-Tag` plus `Cache-Control: no-store` are set for `/admin/*`.

## Adding or Updating Routes

1. Create the folder and `index.html` + entry script under `src/pages/<route>/`.
2. Add the file to `PAGE_ENTRIES` and the route to `ROUTE_PATHS` in `vite.config.js`.
3. Add navigation metadata to `src/data/navigation.js` if it belongs in the menu and add its URL to `public/sitemap.xml` if it is a public canonical page.
4. Run `npm run build` to verify all entry points compile.
