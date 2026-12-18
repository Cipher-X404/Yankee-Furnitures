# 00 — Award-Winning Research: What We Stole and Why

> Research synthesis for **Yankee Furnitures & Design**. Every pattern below was taken from a real
> award-winning site (Awwwards / FWA / CSS Design Awards), then translated — not copied — into
> Yankee's stack: Vite MPA + Tailwind v4 + GSAP ScrollTrigger + Lenis + vanilla JS.
> Sources are linked so you can open the live sites and judge for yourself.

---

## 1. Winners studied

| Site | Award | Studio | What we stole |
|---|---|---|---|
| **Cartier Watches & Wonders 2025** | Awwwards SOTD + SOTM, FWA of the Day, CSSDA WOTD | Immersive Garden + 60fps + Mooders | **The Alcove.** Six self-contained 3D "rooms", one per watch. Contemplative pacing, hidden gestures, sound as a narrative layer. → Yankee's core metaphor: *each collection is a room you enter, not a grid you scan.* |
| **Lando Norris (landonorris.com)** | Awwwards **Site of the Year 2025** + Users' Choice, SOTD, FWA | OFF+BRAND | **Dual identity + speed as behaviour.** The whole IA splits into *On Track / Off Track*. Motion itself feels fast — transitions, scroll rhythm — instead of just showing fast pictures. → Yankee splits into **PIECE / PLACE** (object vs. room). |
| **Siena Film Foundation (siena.film)** | Awwwards SOTD + SOTM (Mar 2025) | Niccolò Miranda / G-NS | **Editorial typography in a filmic structure.** Filmstrip slider, dual-menu editorial nav, parallax photo storytelling. → Yankee's Gallery becomes a **contact sheet**, not a masonry grid. |
| **Terminal Industries** | Awwwards SOTD + SOTM (Sep 2025), CSSDA WOTD | REJOUICE + PROPAGANDE | **Type-driven restraint.** Two colours, huge whitespace, scroll-driven story. Proof that luxury = confidence, not decoration. → Yankee's whitespace discipline. |
| **Bruno Simon Portfolio** | Awwwards SOTM (Jan 2026), FWA FOTY | Bruno Simon | **Spatial navigation.** You *drive* through the site; there are no conventional menus. → Yankee: **scroll = walking through the house.** |
| **Messenger (messenger.abeto.co)** | Awwwards Developer SOTY 2025 | abeto | **A living world, not a page.** Visitors are participants in a scene. → Yankee's cursor becomes **a lamp** that lights the room as you move. |
| **Scout Motors** | Awwwards E-commerce of the Year 2025 | — | **One unified journey.** Configure → heritage story → checkout in a single scroll, no template pages. → Yankee's Collections: *story → spec → enquire* in one flow. |
| **Getty Provenance Index (Resn)** | Awwwards SOTD | Resn | **Provenance as a 90-screen scroll story.** Who owned what, when, how it changed hands. → Each Yankee piece gets a **provenance line** (maker · material · hands · year). |
| **Iventions** | CSSDA Website of the Month (Oct 2025), Awwwards SOTD | Iventions | **Spotlit installations.** Each project lit like a gallery piece; GSAP paces a guided walkthrough. → Yankee's Showroom + Completed Projects. |
| **Mat Voyce** | Awwwards SOTD, GSAP SOTY nominee | Mat Voyce | **Kinetic type.** Letters stretch, snap, recombine on scroll. → Yankee headlines in Cormorant at architectural scale. |
| **Anime.js v4** | Awwwards SOTD + SOTM (May 2025) | Julian Garnier | **Bento as system.** Modular asymmetric tiles, each demoing one capability. → Yankee's Collections index as a **floor plan**, not a dashboard. |
| **By-Kin / Unseen Studio / Obys** | SOTD + Developer Award + FWA (multiple) | — | **Rhythm and restraint.** A confident grid that breaks at exactly the right moments; transitions that feel like camera moves. → Yankee's section pacing. |

Non-furniture sites deliberately outnumber furniture sites in this list. Furniture award-winners
(RIGAS, ELEMENT, Props, Monolith) were also reviewed — they confirm the category patterns
(3D configurators, AR try-in-room, video showcases) but they all look like *furniture websites*.
Yankee will not look like a furniture website. It will look like a house.

---

## 2. The seven patterns we steal (and how they become Yankee)

### P1 — The Alcove (from Cartier)
A collection is not a category page. It is an **alcove**: a self-contained world with its own
light, pacing, and material. You *enter* it. Hidden gestures reward curiosity (hover a seam,
the light shifts; scroll slowly, a detail appears). **Yankee rule:** every collection page must
feel like stepping into a different room of the same house.

### P2 — Dual Identity: PIECE / PLACE (from Lando Norris)
The entire site is organised around one distinction:
- **PIECE** — the object. Furniture as crafted thing: material, proportion, maker, provenance.
- **PLACE** — the room. Interior as lived space: light, shadow, ritual, life.

Home, navigation, and every collection page speak both registers. The visitor always knows
whether they are looking at an *object* or a *room*. This is the information architecture spine.

### P3 — Scroll = Walking (from Bruno Simon + Cartier)
There is no "browse". Scrolling moves you through the house. The existing mansion hero already
does this (5 chapters, scroll-scrubbed video) — we extend the same grammar site-wide:
chapter HUDs, room numbers, thresholds between sections.

### P4 — The Lamp Cursor (from Messenger + luxury cinematic practice)
The cursor is not a pointer. It is **a lamp**: a warm radial glow (copper/amber, already built
as the hero spotlight) that follows the hand and reveals detail in dark sections. On Lighting
it becomes the product itself. On touch devices it simply doesn't exist — the room is already lit.

### P5 — Type as Architecture (from Siena + Mat Voyce + Terminal Industries)
Cormorant Garamond at architectural scale (clamp up to ~5.5rem+, masked line reveals, letter-spacing
settle), Syne for coordinates/labels, Hanken Grotesk for body. Headlines are *walls*, not
headings. Copy is short, confident, and never fills the room. Whitespace is the luxury signal.

### P6 — Provenance Scroll (from Resn / Getty)
Every piece carries a one-line provenance: *maker · material · hands · year*. On product and
project pages this unfolds as a slow scroll story — the Resn lesson is that history told as
narrative beats history told as a spec table.

### P7 — Filmstrip / Contact Sheet (from Siena)
Gallery is a **contact sheet**: dense, calm, photographic. Hover reveals the frame title.
Lightbox is a **darkroom**: black, single image, filmstrip at the bottom. No masonry chaos.

---

## 3. Principles (the Yankee design law)

1. **The house is the interface.** Every page is a room. Every transition is a threshold.
2. **Slow luxury.** Motion is contemplative (Cartier pacing), never frantic. Fast in, slow out.
3. **One accent, used like light.** Copper `#E8A07A` / amber `#F2B66D` on near-black `#0D0D0F`
   and off-white `#F7F3EE`. Silver `#B9B9C4` for secondary text. Nothing else.
4. **Hidden gestures, never hidden content.** Delight is discoverable; information is always reachable.
5. **Sound is a layer, never a default.** Optional ambient room-tone toggle (Mooders lesson),
   off by default, never autoplays, fully respects `prefers-reduced-motion`.
6. **Performance is craft.** 60fps on mid-range devices or it doesn't ship. Heavy media loads
   after the first screen is usable; poster-first, video-second (already the hero pattern).
7. **Mobile is a reconsideration, not a resize.** Touch replaces hover intentionally; the lamp
   cursor simply vanishes and the room stays lit.

## 4. What we deliberately will NOT do

- No scroll hijacking on text-heavy sections (NN/g research: extreme frustration).
- No autoplay sound. No autoplay video with sound. No infinite marquee walls.
- No template product grids, no "Shop Now" banners, no generic hero + 3-cards + testimonials.
- No heavy 3D that crashes Safari on a mid-range phone. 3D/AR is a later phase, not the foundation.
- No generic copy. Every headline must survive being read aloud in the showroom.

## 5. Mapping to the existing build

| Existing asset | Role in the new direction |
|---|---|
| `src/data/hero-scenes.js` (5 chapters) | Act 1 of Home — already the "walk". Extended, not replaced. |
| `src/components/hero/mansion-hero.js` + `hero.css` | The Arrival. Spotlight cursor lives here first. |
| `fullscreen-navigation.js` (opens by default) | The **Floor Plan / Index**. Becomes the site's directory of rooms. |
| `theme.css` tokens (black/copper/amber/silver/off-white) | The material palette. Locked. |
| `typography.css` (Cormorant / Hanken / Syne) | The architectural type system. Locked. |
| `ANIMATIONS.md` (cursor modes, clip-path, masked type, scroll video) | The motion vocabulary. Each page picks 2–3, never all. |
| GSAP ScrollTrigger + Lenis sync | The walking engine. Pinned sections + scrubbed timelines. |

---

## 6. Roadmap

Full 13-page map with per-page concepts: **[docs/design/README.md](./README.md)**.
Production order: Home first (this turn), then one page per turn, in the order listed there.
