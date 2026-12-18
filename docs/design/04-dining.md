# 04 — Dining (`/collections/dining/`) — "The Gathering Table"

> **Page job (one sentence):** Make the visitor *gather* — a measured, processional scroll
> where the table extends as they read, three place settings prove the range, and the specs
> arrive as courses.
>
> **Concept:** The ceremony room of the house. Living Room is where you *sit down*; Dining is
> where you *gather*. The table is the protagonist — and it **extends** as you scroll, the way
> a real dining table grows leaves for guests. Stolen from: Cartier (alcove world + contemplative
> pacing), hospitality-interior sites (Martin Brudnizki, Roman and Williams — rooms staged for
> ritual), wine/vineyard award sites (ceremony as pacing), Resn (provenance narrative),
> Scout Motors (story → spec → enquire in one flow).

---

## 1. The journey (5 beats)

```
THRESHOLD ──► THE TABLE ──► THE SETTINGS ──► COURSES ──► PROVENANCE ──► ENQUIRE
(intro)        (protagonist,  (3 complete      (specs as      (forest to    (set your
                extends)        place settings)   courses)        table)        table)
```

Pacing rule: **processional.** Measured steps with holds between them — like courses arriving.
Durations 1.0–1.2s, but with *pauses*: each beat completes before the next begins. No fast
staggers anywhere on this page.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: COLLECTIONS shows "YOU ARE HERE"; Dining sub-link marked current.

### S1 — Threshold (intro + full-bleed gathering vignette) — *new*
*Stolen from: Siena (editorial) + hospitality staging (the room set for ritual).*
- **Purpose:** The visitor arrives at a set table. One editorial breath, then the room.
- **Layout:** Syne coordinate (`02.02 · DINING · THE GATHERING TABLE`), Cormorant headline
  *"Gather around."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Tables, chairs and sideboards for the meals that become memories — solid timber,
  > honest joinery, and room for everyone who matters."*
  Below: full-bleed dining vignette (long table, warm pendant light, set places) with a soft
  bottom scrim.
- **Motion:** Headline masked line-reveal; vignette mask expansion on enter (ANIMATIONS.md
  §3.9). Lamp cursor on — warmest glow on the site (amber-weighted).
- **Mobile:** Headline first, vignette 4:3 full-width. No pin.
- **A11y:** Vignette `alt` describes the scene ("Yankee dining room with long timber table
  and pendant lights"). Headline is the page `<h1>`.
- **Copy lock:** Headline *"Gather around."* — approve or rewrite (see §9).

### S2 — The Table (protagonist, extends as you scroll) — *new, the signature*
*Stolen from: Apple (scroll drives the product) + Cartier (the object as world).*
- **Purpose:** One table, held like a centrepiece. The visitor watches it grow — the way it
  will grow in their home when guests arrive.
- **Layout:** Long image (21:9) pinned for ~1.5 screens while scroll **extends the table**:
  6 seats → 8 seats → 10 seats (scaleX on the image + Syne seat-count labels crossfading:
  `SEATS 6 · 240CM` → `SEATS 8 · 300CM` → `SEATS 10 · 360CM`). Beside/below: Cormorant piece
  name (*"The Gathering Table"*), provenance line
  (`MAKER: YANKEE WORKSHOP · MATERIAL: SOLID OAK · YEAR: 2024`), one Hanken sentence, enquiry
  link (`Enquire about this piece →` → `/contact/`).
- **Motion:** Scrubbed scaleX (1.0 → 1.35) with focal shift along the table's length; seat-count
  labels crossfade at each stop. Pinned, scrub 1.2. **One pinned moment only.**
- **Mobile:** No pin. Image is a swipeable 3-frame strip (6 / 8 / 10 seats) with dots; labels
  become captions. Same content, no scroll-jacking.
- **A11y:** Labels are real text. Strip has buttons + `aria-roledescription="carousel"`.
  Reduced motion: static full image + all labels visible.
- **Data:** Piece data from `src/data/pieces.js` (created in 03 — extend with the table entry:
  `details[]` = the three seat-count stops).

### S3 — The Settings (three complete place settings) — *new*
*Stolen from: hospitality staging (a setting, not a product) + Siena (photo storytelling).*
- **Purpose:** A dining room is never one piece — it's a *setting*. Three complete settings
  prove the range: everyday, ceremony, feast. This is deliberately different from Living
  Room's piece-by-piece ensemble — here the unit is the **setting**, not the object.
- **Layout:** Three full panels (stacked vertically, alternating image side on desktop):
  1. *Everyday* — "For Tuesday. Oak, linen, and light." (table + 4 chairs + sideboard)
  2. *Ceremony* — "For the people who matter. Marble, brass, and candlelight."
  3. *Feast* — "For twelve. The table extended, the room full."
  Each panel: full setting image (grayscale→color on enter), Cormorant setting name, Syne
  piece list (`TABLE · 4 CHAIRS · SIDEBOARD`), one Hanken sentence, enquiry link.
- **Motion:** Panels reveal with clip-path (ANIMATIONS.md §3.1) + grayscale→color (§3.10),
  1.0s, sequential (no stagger — processional holds). Image parallax (yPercent ±8) inside
  each panel while it crosses the viewport.
- **Mobile:** Stacked panels, full-width images, same sequence. No parallax on touch.
- **A11y:** Each panel is an `<article>` with a real heading. Piece lists are real text.
- **Data:** Settings in `pieces.js` (`settings[]` per room: name, pieces, line, image).

### S4 — Courses (specs served as courses) — *new*
*Stolen from: Scout Motors (specs as story) + the dining metaphor itself.*
- **Purpose:** Answer the practical questions (how long? how many? what timber?) as *courses* —
  the metaphor does the memorising.
- **Layout:** Four courses, each a quiet editorial row (alternating image/text desktop, stacked mobile):
  1. *Course 01 — The Extension* — "Leaves slide away. 240cm becomes 360cm in seconds."
  2. *Course 02 — The Seats* — "Sculpted chairs, upholstered by hand. No one leaves early."
  3. *Course 03 — The Surface* — "Solid oak, oiled — stains wipe, scratches soften."
  4. *Course 04 — The Light* — "Pendants hung low. Faces lit, food glowing."
  Each row: macro/detail image, Syne course label, Cormorant line, one Hanken sentence.
- **Motion:** Rows reveal masked (type) + clip-path (image) on enter, 1.0s, sequential holds.
  **Hidden gesture:** hovering a row warms its image (scale 1.06 + copper hairline sweep).
  Fine-pointer only.
- **Mobile:** Stacked rows, full-width images. No hover gesture.
- **A11y:** Course labels are real text (`Course 01 — The Extension` as heading). Rows are
  `<article>`s. No hover dependency.
- **Data:** Courses in `pieces.js` (`courses[]` on the hero piece: label, line, note, image).

### S5 — Provenance (forest to table) — *new, narrative*
*Stolen from: Resn / Getty (history as scroll story).*
- **Purpose:** The quiet proof, told as a journey from timber to table.
- **Layout:** Four numbered beats (Syne `01–04`), each: Cormorant beat title + one Hanken sentence:
  1. *Chosen* — "Timber selected board by board in the workshop."
  2. *Joined* — "Mortise and tenon — no screws where hands can reach."
  3. *Oiled* — "Finished with oil, not lacquer. It will age, not peel."
  4. *Gathered* — "Placed, levelled, and left for the first meal."
- **Motion:** Beats reveal in sequence (masked type, 0.2s stagger). Copper hairline draws down
  the side as you progress (scroll-linked scaleY) — the grain line, literally.
- **Mobile:** Stacked; hairline becomes a top progress line. No pin.
- **A11y:** Ordered list semantics. Hairline decorative.

### S6 — Enquire (set your table) — *new, single CTA*
*Stolen from: Scout Motors (unified journey ends in action).*
- **Purpose:** One warm action.
- **Layout:** Off-white band (the page's light room). Cormorant: *"Set your table."*
  One Hanken line (made-to-order lead time, extension options, delivery) + primary link
  → `/contact/` (`Start an enquiry →`). Secondary text link → `/gallery/showroom/`
  (`Or gather in it first →`).
- **Motion:** Masked reveal on enter. Nothing else.
- **Mobile:** Stacked, primary link full-width.

### S7 — Next Room (the plan continues) — *new*
- **Purpose:** The house continues.
- **Layout:** Three room links as quiet editorial rows (Syne `02.01 · LIVING →`, etc.):
  Living Room, Accent Chairs, Lighting. Whole row is a link. Hover: copper name + arrow slides.
- **Motion:** Fade-up stagger on enter. Hover 0.36s.
- **Mobile:** Same rows, 56px+ targets.

### S8 — The Front Door (Footer) — *shared*
- Same footer as Home/Collections/Living Room. No page-specific footer.

---

## 3. Motion choreography (Dining only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Vignette | Mask expansion (§3.9) | Scroll-scrubbed, ~1.2s equivalent |
| Table extension | Scrubbed scaleX + focal shift | Scroll-linked, scrub 1.2, ONE pin only |
| Settings panels | Clip-path (§3.1) + grayscale→color (§3.10) + parallax | 1.0s, sequential holds |
| Courses | Masked type + clip-path | 1.0s, sequential holds |
| Provenance hairline | Scroll-linked scaleY | Scroll-linked |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | Spotlight (§1), amber-weighted | Lerp follow, 0.35s opacity |

**Pacing law:** processional — each beat completes before the next begins. No fast staggers.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()`; scoped `gsap.context()` +
`pagehide` teardown; Lenis sync unchanged. Pin releases cleanly on mobile / reduced-motion.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S2/S6). 1.05 / −0.025em.
- **Room numbers / course labels / piece lists:** Syne, uppercase, 0.16em, silver. Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S5 + S7 on black `#0D0D0F`; S6 (Enquire) on off-white `#F7F3EE` (text black).
  Warmth from the amber-weighted lamp + copper, not from light surfaces. Copper `#E8A07A` =
  hairlines, lit states, focus, lamp. Amber `#F2B66D` inside the lamp gradient. Silver
  `#B9B9C4` secondary text. Nothing else gets colour.
- **Images:** Settings + course images grayscale by default, colour when entered/lit.
  Protagonist + vignette are colour from the start (the table is already set).

## 5. Responsive behaviour

- **≥1024px:** Full walk. Table pinned extension. Settings alternate. Courses alternate.
- **640–1023px:** Pin shortened (~1 screen). Settings + courses stack.
- **<640px:** No pin anywhere. Table = swipeable 3-frame strip. Settings/courses stacked.
  Provenance hairline → top line. Lamp cursor off. All links 56px+.
- **Touch:** No hover gestures (warm image, row-light). Content complete without them.

## 6. Performance budget

- LCP: S1 headline + vignette (eager). Table image `loading="lazy"` (below fold).
- Extension images: one high-res 21:9 image + focal shifts (no 3 downloads), or 3 crops with
  first eager, rest lazy. Decide in build; never 3 full downloads.
- No video, no 3D. JS: GSAP + Lenis + page code only.
- Parallax: transform-only. 60fps or it doesn't ship.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/pieces.js` (from 03) — add the Gathering Table (`details[]` = 3 seat-count
       stops), `settings[]` (Everyday/Ceremony/Feast), `courses[]` (4 courses).
2. [ ] New `src/components/dining/threshold.js` — S1 (headline + vignette mask expansion).
3. [ ] New `src/components/dining/table.js` — S2 (pinned extension desktop / swipe strip mobile).
4. [ ] New `src/components/dining/settings.js` — S3 (3 setting panels + parallax).
5. [ ] New `src/components/dining/courses.js` — S4 (course rows + hover warm gesture).
6. [ ] New `src/components/dining/provenance.js` — S5 (4 beats + drawing hairline).
7. [ ] New `src/components/dining/enquire.js` — S6 (off-white CTA band).
8. [ ] New `src/components/dining/next-room.js` — S7 (3 room rows).
9. [ ] `src/pages/collections/dining/index.js` — mount S1–S7 in order; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. MatchMedia for pin vs strip.
10. [ ] Overlay current-state marker for Dining sub-link (S0 refinement).
11. [ ] `prefers-reduced-motion` pass — no pin, no extension, no parallax; all content in order.
12. [ ] Mobile pass — swipe strip, stacked settings/courses, 56px targets.
13. [ ] `npm run build` — verify `dist/collections/dining/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor can state the table's range (6→10 seats, lengths) after one scroll.
- [ ] Desktop: extension stops land on real seat counts, labels match the crop.
- [ ] Mobile: no pin; strip swipes; settings/courses stack in order.
- [ ] Every piece/setting links to a real page (`/contact/` or `/gallery/showroom/`). No dead links.
- [ ] Reduced motion: static images, all labels visible, no pin — content complete.
- [ ] Page feels processional (sequential holds, no fast staggers). Distinct from Living Room's slowness.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline + vignette. No layout shift. 60fps during extension + parallax.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Gather around."* or rewrite?
2. **Hero piece** — is "The Gathering Table" real? Real timber/lengths/year, or illustrative?
3. **Settings** — are Everyday/Ceremony/Feast real configurations? Real piece lists, or illustrative?
4. **Courses** — real extension/seat/surface/light facts, or illustrative?
5. **Extension technique** — one high-res image + focal shifts (recommended) or 3 separate crops?
6. **Enquiry destination** — `/contact/` with prefilled context (recommended) or plain link?

---

*Previous: [03 — Living Room](./03-living-room.md) · Next: **05 — Accent Chairs ("The Soloists")**. Say "next" to plan it.*
