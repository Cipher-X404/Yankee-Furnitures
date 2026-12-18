# Yankee Furniture

Multi-page web application infrastructure for **Yankee Furniture**, a luxury furniture and interior design studio.

This repository currently contains the initialized development environment, multi-page Vite architecture, centralized Tailwind CSS v4 design system, and GSAP + Lenis motion foundation.

---

## Technology Stack

- **HTML5** — semantic multi-page document entries
- **Tailwind CSS v4** (`@tailwindcss/vite`) — CSS-first design tokens and utility compilation
- **Vite** — Multi-Page Application (MPA) dev server, module bundler, and production build system
- **Vanilla JavaScript (ES Modules)** — modular page initialization, DOM helpers, and shared components
- **GSAP & ScrollTrigger** — timeline and scroll-driven animation infrastructure
- **Lenis** — smooth scrolling synchronized with GSAP's ticker and ScrollTrigger
- **Remix Icon** — unified icon font system

---

## Folder Structure

```text
yankee-furniture/
├── public/                     # Static assets served directly from "/"
│   ├── favicon/
│   ├── fonts/
│   ├── icons/
│   ├── images/
│   └── videos/
├── src/
│   ├── animations/             # GSAP config, ScrollTrigger & Lenis sync, transition hooks
│   ├── assets/                 # Bundled media & font assets
│   │   ├── fonts/
│   │   ├── images/
│   │   │   ├── branding/
│   │   │   ├── furniture/
│   │   │   ├── interiors/
│   │   │   ├── projects/
│   │   │   └── showroom/
│   │   └── videos/
│   ├── components/             # Reusable vanilla JS component controllers
│   │   ├── layout/             # Header, footer, shared page-layout orchestrator
│   │   ├── navigation/         # Fullscreen navigation, navigation groups & data adapter
│   │   └── shared/             # Preloader & custom cursor infrastructure hooks
│   ├── data/                   # Central site config, 15-page route registry & data schemas
│   ├── pages/                  # Vite MPA root: 13 independent HTML + JS entry points
│   │   ├── index.html          # /
│   │   ├── home/
│   │   ├── collections/        # /collections/ and category + interior-design subpages
│   │   ├── about/              # /about/
│   │   ├── gallery/            # /gallery/, showroom, completed-projects
│   │   └── contact/            # /contact/
│   ├── scripts/                # Global runtime bootstrap and page initializer
│   ├── styles/                 # Tailwind CSS v4 entry, @theme tokens, typography, utilities
│   └── utils/                  # DOM, device/motion, accessibility, and path-resolver helpers
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## Installation

1. Ensure **Node.js** (v20+ recommended) and **npm** are installed.
2. Install dependencies:

```bash
npm install
```

3. Optionally copy `.env.example` to `.env` and adjust values for your deployment environment.

---

## Development & Build Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite MPA development server with HMR and trailing-slash normalization |
| `npm run build` | Builds all 15 HTML entry points, CSS, JS chunks, and assets into `dist/` |
| `npm run preview` | Serves the production `dist/` directory locally for verification |

---

## Multi-Page Architecture (MPA)

Vite is configured in `vite.config.js` with `appType: 'mpa'` and `root` set to `src/pages/`.

- **Clean Production URLs:** Every route maps to an `index.html` inside `src/pages/` (e.g., `src/pages/collections/living-room/index.html` builds directly to `dist/collections/living-room/index.html` and is served at `/collections/living-room/`).
- **Trailing-Slash Strategy:** All directory routes end with `/`. A lightweight Vite middleware redirects non-trailing-slash visits (e.g., `/collections` -> `/collections/`) in both `dev` and `preview`.
- **Path Aliases & Asset Resolution:** Use `@styles/*`, `@scripts/*`, `@components/*`, `@animations/*`, `@data/*`, `@utils/*`, and `@assets/*` in JS imports, and `resolveRoute()` / `resolvePublicAsset()` from `src/utils/path-resolver.js` for internal links and `/public` assets so nested routes always resolve reliably.
- **Shared Layout & Navigation:** Individual HTML files contain only minimal semantic markup (`<main id="main-content">`). Shared landmarks (`header`, `footer`, `fullscreen-navigation`) are mounted and wired via `src/components/layout/page-layout.js`.

### Website Pages

| Group | Page | URL | Entry HTML |
| --- | --- | --- | --- |
| Home | Home | `/` | `src/pages/index.html` |
| Collections | Collections | `/collections/` | `src/pages/collections/index.html` |
| Collections | Living Room | `/collections/living-room/` | `src/pages/collections/living-room/index.html` |
| Collections | Dining | `/collections/dining/` | `src/pages/collections/dining/index.html` |
| Collections | Accent Chairs | `/collections/accent-chairs/` | `src/pages/collections/accent-chairs/index.html` |
| Collections | Lighting | `/collections/lighting/` | `src/pages/collections/lighting/index.html` |
| Collections | Decor | `/collections/decor/` | `src/pages/collections/decor/index.html` |
| Collections | Interior Design | `/collections/interior-design/` | `src/pages/collections/interior-design/index.html` |
| About | About | `/about/` | `src/pages/about/index.html` |
| Gallery | Gallery | `/gallery/` | `src/pages/gallery/index.html` |
| Gallery | Showroom | `/gallery/showroom/` | `src/pages/gallery/showroom/index.html` |
| Gallery | Completed Projects | `/gallery/completed-projects/` | `src/pages/gallery/completed-projects/index.html` |
| Contact | Contact | `/contact/` | `src/pages/contact/index.html` |

---

## Adding Future Pages

1. Create a folder under `src/pages/<route-path>/` with `index.html` and `index.js` (calling `initPage({ pageId: '...' })` from `@scripts/main.js`).
2. Register the HTML entry in `PAGE_ENTRIES` and route path in `ROUTE_PATHS` inside `vite.config.js`.
3. Add the route metadata to `NAVIGATION_GROUPS` and `PAGES_REGISTRY` in `src/data/navigation.js`.
4. Run `npm run build` to verify the new page appears in `dist/`.

---

## Design Direction

The site's creative direction — award-winning research, the 13-page design map, and per-page
design-flow plans — lives in [`docs/design/`](docs/design/README.md). Start with
[`00-award-research.md`](docs/design/00-award-research.md) (what we stole from Cartier,
Lando Norris, Siena Film Foundation, Terminal Industries and others), then
[`01-home-index.md`](docs/design/01-home-index.md) for the Home page plan.

---

## Animation Architecture

- **GSAP & ScrollTrigger (`src/animations/gsap-config.js`):** Registers `ScrollTrigger` idempotently and tracks scoped `gsap.context()` instances so page cleanup reverts animations cleanly without duplicates.
- **Lenis Smooth Scrolling (`src/animations/scroll-animations.js`):** Initializes Lenis when `prefers-reduced-motion` is not enabled and the page actually overflows vertically. Synchronizes `lenis.on('scroll', ScrollTrigger.update)` and drives `lenis.raf(time * 1000)` through `gsap.ticker` with `lagSmoothing(0)`.
- **Navigation & Page Transition Hooks (`navigation-animations.js`, `page-transitions.js`):** Prepared lifecycle interfaces integrated with scroll locking and focus management.
