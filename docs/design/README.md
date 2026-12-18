# Yankee Furnitures & Design — Design Direction

> **Concept: THE HOUSE IS THE INTERFACE.**
> The whole site is one continuous house in Owerri. Scrolling is walking. Each page is a room.
> Each collection is an alcove you enter, not a grid you scan. The cursor is a lamp.
> Type is architecture. Everything is organised around one distinction — **PIECE** (the object)
> and **PLACE** (the room).

Research behind this direction: **[00-award-research.md](./00-award-research.md)** (Cartier,
Lando Norris, Siena Film Foundation, Terminal Industries, Bruno Simon, Scout Motors, Resn,
Iventions, Mat Voyce, Anime.js, By-Kin/Unseen/Obys).

---

## The 13-page map

| # | Page | Route | Room name | One-line concept | Status |
|---|---|---|---|---|---|
| 01 | **Home** | `/` | The Arrival | Scroll-driven mansion walk (existing 5-chapter hero) → Manifesto → Two Doors (Piece/Place) → Alcove Index → Provenance → Showroom invitation → Front Door footer | ✅ Planned — [01-home-index.md](./01-home-index.md) |
| 02 | **Collections** | `/collections/` | The Floor Plan | Asymmetric plan-grid; each tile is a room; hover = light on; click = enter the alcove | ✅ Planned — [02-collections.md](./02-collections.md) |
| 03 | **Living Room** | `/collections/living-room/` | The Living Alcove | Warmest room, longest dwell; the sofa is the protagonist; comfort specs + provenance | ✅ Planned — [03-living-room.md](./03-living-room.md) |
| 04 | **Dining** | `/collections/dining/` | The Gathering Table | Horizontal table-scroll; pieces arranged as place settings; ceremony pacing | ✅ Planned — [04-dining.md](./04-dining.md) |
| 05 | **Accent Chairs** | `/collections/accent-chairs/` | The Soloists | One chair per screen, portrait framing, character copy; each chair a solo performance | ✅ Planned — [05-accent-chairs.md](./05-accent-chairs.md) |
| 06 | **Lighting** | `/collections/lighting/` | The Light Rooms | Darkest page; the lamp cursor becomes the product; day/night toggle | ✅ Planned — [06-lighting.md](./06-lighting.md) |
| 07 | **Decor** | `/collections/decor/` | The Vignette Shelf | Wunderkammer cabinet of niches; lamp lights museum labels; shop-the-look hand-off to rooms | ✅ Planned — [07-decor.md](./07-decor.md) |
| 08 | **Interior Design** | `/collections/interior-design/` | The Invitation | PLACE pillar; architect's working drawing; annotated callouts; 5-sheet process | ✅ Planned — [08-interior-design.md](./08-interior-design.md) |
| 09 | **About** | `/about/` | The Workshop | The origin room; belief walls; makers speak (voice motif); stamped ledger of facts | ✅ Planned — [09-about.md](./09-about.md) |
| 10 | **Gallery** | `/gallery/` | The Contact Sheet | Photographer's contact sheet; frames expose grayscale→color; prints with captions | ✅ Planned — [10-gallery.md](./10-gallery.md) |
| 11 | **Showroom** | `/gallery/showroom/` | Open House | Arrival as ritual (Arrive/Sit/Talk); foil-edged visitor card; real practical info | ✅ Planned — [11-showroom.md](./11-showroom.md) |
| 12 | **Completed Projects** | `/gallery/completed-projects/` | The Residents | Residency register; client voices (voice motif); one expanded photo essay | ✅ Planned — [12-completed-projects.md](./12-completed-projects.md) |
| 13 | **Contact** | `/contact/` | The Front Desk | The form is a note card; prefilled context from every enquiry link; response promise | ✅ Planned — [13-contact.md](./13-contact.md) |

**Production order:** 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12 → 13.
All 13 pages are now planned. Each `NN-page-name.md` in this folder holds the full design
flow, build checklist, acceptance criteria, and open decisions. Resolve each page's §9
open decisions at build time.

---

## Shared systems (locked across all pages)

- **Palette:** black `#0D0D0F` · copper `#E8A07A` · amber `#F2B66D` · silver `#B9B9C4` · off-white `#F7F3EE` (see `src/styles/theme.css`).
- **Type:** Cormorant Garamond (display walls) · Hanken Grotesk (body) · Syne (coordinates/labels) (see `src/styles/typography.css`).
- **Motion:** GSAP ScrollTrigger + Lenis; masked type reveals, clip-path image reveals, scrubbed timelines. Vocabulary in `ANIMATIONS.md`.
- **Navigation:** fullscreen overlay = the Floor Plan (room directory). Collapsed topbar shows room number + MENU | Logo | CART.
- **Cursor:** the Lamp (spotlight). Fine-pointer only; invisible on touch.
- **Thresholds:** page/section changes feel like passing through a doorway (copper hairline + light shift).
- **Guardrails:** `prefers-reduced-motion` respected everywhere; no scroll hijack on text; no autoplay sound; 60fps budget; poster-first media.
