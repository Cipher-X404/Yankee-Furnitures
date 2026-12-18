# 02 — Collections (`/collections/`) — "The Floor Plan"

> **Page job (one sentence):** Let the visitor *walk the house on paper* — six rooms drawn as an
> architectural floor plan — and enter the alcove that matches their life, with the PLACE door
> (Interior Design) always visible as the alternative to buying pieces.
>
> **Concept:** This page is not a product grid. It is a **floor plan**: an asymmetric arrangement
> of room-shaped tiles separated by copper hairlines (walls), each numbered like a room in the
> house. Hovering a room turns its light on. Clicking a room is a *threshold* — you enter the
> alcove. Stolen from: Cartier (alcoves as self-contained worlds), Anime.js v4 (bento as system,
> translated into an architectural plan), Siena (editorial structure), Bruno Simon (spatial
> wayfinding), Lando Norris (PIECE / PLACE dual identity — 5 piece-rooms + 1 place-door).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE PLAN ──► MATERIALS ──► WORKSHOP
(intro +      (6 rooms,    (wayfinding   (craft note
 plan diagram)  light on)    by material)   → About)
```

The visitor arrives from Home's PIECE door (or the Floor Plan overlay). They read one editorial
threshold, then the plan draws itself. Every interaction is *entering a room*, never *clicking
a card*.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay as Home (S0). The visitor may arrive via the overlay's COLLECTIONS group —
  in that case the overlay's preview image for Collections should match this page's hero
  image (already wired via `navigation.js` previewImage). No redesign. One refinement:
  when the overlay is opened *from* Collections, the COLLECTIONS group shows an "YOU ARE HERE"
  Syne marker. Small, but it makes the house feel continuous.

### S1 — Threshold (editorial intro + living plan diagram) — *new, the signature*
*Stolen from: Siena (editorial) + Bruno Simon (spatial wayfinding).*
- **Purpose:** One breath of orientation, then the map. The visitor learns the house has six
  rooms before they see a single product.
- **Layout (desktop):** Two-column threshold. Left (60%): Syne coordinate line
  (`02 · COLLECTIONS · THE FLOOR PLAN`), Cormorant headline *"Six rooms. One house."*
  (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Every Yankee piece belongs to a room. Walk the plan, enter the alcove that sounds like
  > your life — or let us design the whole house around you."*
  Right (40%): a **living SVG floor plan** — a minimal architectural outline of the house with
  six labelled zones (LIVING / DINING / CHAIRS / LIGHT / DECOR / DESIGN). Zones are real
  `<button>`s: hovering a zone lights it copper; hovering a plan tile (S2) lights the matching
  zone. The diagram and the grid are one system — two views of the same house.
- **Motion:** The plan *draws itself* on enter — hairlines scaleX/scaleY from 0 (walls being
  drawn), zone labels fade in staggered. Headline masked line-reveal. Nothing else moves.
- **Mobile:** Diagram stacks above the headline (or below — decide in build; recommended:
  headline first, diagram second, diagram height capped at ~40vh). Zones become a horizontal
  scroll strip of room chips.
- **A11y:** SVG is `aria-hidden`; zones are real buttons with visible labels. Keyboard focus
  on a zone lights the matching tile (same as hover). Focus ring: copper.
- **Copy lock:** Headline *"Six rooms. One house."* — approve or rewrite (see §9).

### S2 — The Plan (6 rooms, asymmetric grid) — *new, the core*
*Stolen from: Cartier (alcoves) + Anime.js (bento), translated into architecture.*
- **Purpose:** The six doors. Five are PIECE rooms (buy the object); one is the PLACE door
  (commission the room). The asymmetry is the point — a real floor plan is never a uniform grid.
- **Layout (desktop, 12-col plan):**
  - **Living Room** — large tile (7 cols × 2 rows). The protagonist room. Image: living vignette.
  - **Dining** — wide tile (5 cols × 1 row). The gathering room.
  - **Accent Chairs** — tall tile (4 cols × 2 rows). Portrait framing — soloists.
  - **Lighting** — tile (4 cols × 1 row). Darkest image; the lamp matters most here.
  - **Decor** — tile (4 cols × 1 row). Macro/texture image; smallest objects, closest camera.
  - **Interior Design** — **full-width bottom band (12 cols)**, visually distinct: off-white
    surface (or a full-room interior image with scrim), labelled `THE PLACE DOOR · COMMISSION`,
    Cormorant title *"The Room."*, link → `/collections/interior-design/`. It must *not* look
    like the other five — it is a service, not a shelf.
- **Tile anatomy (each PIECE room):**
  - Image (16:10 or portrait per tile), grayscale by default.
  - Syne label top-left: `ROOM 02.01 · LIVING` (+ piece count, e.g. `12 PIECES`).
  - Cormorant room name bottom-left (*"Living Room"*).
  - One Hanken line (the room's character, e.g. Living: *"Sofas and seating for slow evenings."*).
  - Copper arrow (↗) bottom-right. Whole tile is one `<a>`.
  - Copper hairline borders = walls. Tiles touch; there are no gaps — a plan has no gaps.
- **Motion:**
  - Enter: tiles clip-path reveal (ANIMATIONS.md §3.1), staggered 0.08s, walls draw in first.
  - Hover (fine pointer): tile image grayscale→color + scale 1.04; **all other tiles dim to
    55%** (the lamp chooses a room); matching SVG zone lights copper. 0.36s `ease-standard`.
  - Click: **threshold transition** — the tile's copper hairline expands to fill the viewport
    (0.65s `ease-in-out`), light shifts, then navigate. This is the shared threshold system
    (also used on Home's Two Doors) — build once, reuse everywhere.
- **Mobile:** Single-column corridor, Living first, Interior Design last. Tiles full-width,
  4:3 images, 56px+ tap targets. No dimming (touch has no hover) — instead, the tapped tile
  flashes its light before navigating.
- **A11y:** Real `<a>` per tile, descriptive `aria-label` ("Living Room — 12 pieces").
  Focus-visible: copper outline + image in colour (focus = light on). Reduced motion: no
  draw-in, no dimming, no threshold sweep — instant navigation.
- **Data:** All tile content from `src/data/collections.js` (extend schema — see §7).
  Never hardcode room copy in the component.

### S3 — Materials (wayfinding by material) — *new, interactive*
*Stolen from: Scout Motors (unified journey — story and commerce in one flow) + Cartier (materiality as narrative).*
- **Purpose:** A second way to walk the house — by *what things are made of*, not where they live.
  This is the luxury-materials logic (velvet, brass, marble) that furniture buyers actually think in.
- **Layout:** Horizontal strip of material chips (Syne labels): `VELVET · BRUSHED BRASS · MARBLE ·
  OAK · RATTAN · LINEN · STONE`. Each chip is a toggle button. Selecting a material **lights
  only the rooms that contain it** (others dim to 35%); selecting again clears. A one-line
  Hanken caption updates: *"Velvet lives in Living Room and Accent Chairs."*
- **Motion:** Chips slide in staggered on enter; dimming transitions 0.36s. No other motion.
- **Mobile:** Chips become a horizontally scrollable strip (scroll-snap). Caption wraps below.
- **A11y:** `aria-pressed` on chips; caption is `aria-live="polite"` so screen readers hear
  the result. Keyboard: chips are buttons, Tab through them.
- **Note:** Material→rooms mapping lives in `collections.js` (`materials: []` per room).
  No new pages needed. If a material matches zero rooms, the chip is disabled (never a dead end).

### S4 — Workshop (craft note → About) — *new, quiet*
*Stolen from: Resn (provenance narrative) + Terminal Industries (restraint).*
- **Purpose:** One breath of trust before the visitor leaves. Every room starts in the workshop.
- **Layout:** Off-white band (second light room on the page — the black→white→black rhythm
  from Home continues). Cormorant line: *"Every room starts in the workshop."* + one Hanken
  paragraph (Owerri workshop, hand-finishing, heirloom-grade) + text link → `/about/`
  (`Meet the makers →`).
- **Motion:** Masked line reveal on enter. Nothing else.
- **Mobile:** Stacked, statement scales down. Link is a full-width tap target.

### S5 — The Other Door (PLACE reminder) — *new, single line*
- **Purpose:** If the visitor wants pieces but not the whole house — or the whole house but
  not the pieces — this is the safety net. One line, one link, no competition with S2.
- **Layout:** Black band, centred: Cormorant *"Rather design the whole house?"* + link
  → `/collections/interior-design/` (`Commission the room →`). Or, if they arrived via the
  PLACE door, this band flips: *"Rather buy the pieces first?"* → `/collections/`. (Decide
  in build whether to do the flip — recommended: yes, it's cheap and feels intelligent.)
- **Motion:** Fade-up on enter. Nothing else.

### S6 — The Front Door (Footer) — *shared*
- Same footer as Home (S6). No page-specific footer. Build once in `footer.js`.

---

## 3. Motion choreography (Collections only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Plan diagram draw-in | Hairline scaleX/scaleY (walls drawn) | 0.9s, stagger 0.06s, `ease-out` |
| Headline | Masked line reveal (§4.2) | 0.8s, stagger 0.12s |
| Tiles enter | Clip-path reveal (§3.1) | 0.9s, stagger 0.08s |
| Hover: light on | Grayscale→color (§3.10) + others dim | 0.36s `ease-standard` |
| Threshold (click) | Hairline expand + light shift | 0.65s `ease-in-out`, then navigate |
| Material chips | Stagger slide-in + dim | 0.36s |
| Workshop line | Masked reveal (§4.4) | 0.8s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()`; scoped `gsap.context()` +
`pagehide` teardown; Lenis sync unchanged. The threshold transition must never trap the
visitor — if JS fails, tiles are plain links and navigation is instant.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1), section lines
  `clamp(2.25rem, 4.5vw, 3.75rem)`. 1.05 / −0.025em.
- **Room numbers / chips / counts:** Syne, uppercase, 0.16em, silver. Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S3 + S5 on black `#0D0D0F`; S4 (Workshop) on off-white `#F7F3EE` (text black);
  Interior Design band on off-white or full-room image + scrim. Copper `#E8A07A` = walls, lit
  states, focus rings, lamp. Amber `#F2B66D` only inside the lamp gradient. Silver `#B9B9C4`
  for secondary text. Nothing else gets colour.
- **Images:** Grayscale by default (the unlit room), colour when lit. This is the page's
  signature state change — protect it. No filters on the PLACE band (it is already lit).

## 5. Responsive behaviour

- **≥1024px:** Full plan as described (12-col asymmetric). Diagram + grid two-view system live.
- **640–1023px:** Plan becomes 2-col (Living spans 2). Diagram stacks above grid, capped height.
- **<640px:** Single-column corridor. Diagram → horizontal room-chip strip. Material chips →
  scroll-snap strip. PLACE band last, full-width. Lamp cursor off. All tiles 56px+ targets.
- **Touch:** No hover dimming; tap = light flash + threshold. Focus-visible still lights tiles
  for keyboard users.

## 6. Performance budget

- LCP: S1 headline + first tile image (eager). Diagram SVG is inline (no request).
- Tile images: `loading="lazy"` except Living Room (eager). `decoding="async"`. AVIF/WebP.
- No video, no 3D on this page. JS: GSAP + Lenis + page code only.
- Threshold transition: transform/opacity only, no layout thrash. 60fps or it doesn't ship.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/collections.js` — per room: `name`, `roomNumber` (02.01…), `pieceCount`,
       `characterLine`, `image`, `materials[]`, `provenance` (for later pages). Keep existing
       `id/slug/url` fields untouched.
2. [ ] New `src/components/collections/floor-plan.js` — S1 (headline + SVG diagram + zone buttons).
3. [ ] New `src/components/collections/plan-grid.js` — S2 (6 tiles, hover-light, dim-others).
4. [ ] New `src/components/collections/materials.js` — S3 (chips, filter-light, live caption).
5. [ ] New `src/components/collections/workshop-note.js` — S4 (off-white band → About).
6. [ ] New `src/components/collections/other-door.js` — S5 (PLACE/PIECE flip band).
7. [ ] Shared `src/animations/threshold.js` — hairline-expand transition (build here, reuse on
       Home Two Doors + all category pages). Plain-link fallback if JS fails.
8. [ ] `src/pages/collections/collections.js` — mount S1–S5 in order; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order from Home pattern.
9. [ ] Overlay "YOU ARE HERE" marker for COLLECTIONS group (S0 refinement).
10. [ ] `prefers-reduced-motion` pass — no draw-in, no dimming, instant navigation.
11. [ ] Mobile pass — corridor layout, chip strip, tap targets.
12. [ ] `npm run build` — verify `dist/collections/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor can name all six rooms after 10 seconds (plan diagram + grid agree).
- [ ] Hovering any tile lights its SVG zone; hovering any zone lights its tile. Both directions work.
- [ ] Material chips filter-light correctly; every chip matches ≥1 room; caption updates via `aria-live`.
- [ ] Every tile is a real link, keyboard-focusable, focus = light on. No hover-only content.
- [ ] Reduced motion: instant navigation, no draw-in, no dimming, all content readable.
- [ ] PLACE band is visually distinct from the five PIECE rooms at a glance.
- [ ] No colour outside the locked palette. No font outside the locked trio. No gaps between tiles.
- [ ] LCP is headline + Living image. No layout shift. 60fps during hover/dim.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Six rooms. One house."* or rewrite?
2. **Piece counts** — real counts per room (e.g. Living 12) or illustrative for now?
3. **Material list** — approve VELVET / BRASS / MARBLE / OAK / RATTAN / LINEN / STONE, or swap for your real materials?
4. **Plan diagram style** — minimal line-drawn SVG (recommended) or photographic plan with overlays?
5. **PLACE band surface** — off-white (recommended, matches Workshop rhythm) or full-room image + scrim?
6. **S5 flip** — implement the PIECE/PLACE context flip (recommended: yes)?

---

*Previous: [01 — Home](./01-home-index.md) · Next: **03 — Living Room ("The Living Alcove")**. Say "next" to plan it.*
