# 03 — Living Room (`/collections/living-room/`) — "The Living Alcove"

> **Page job (one sentence):** Make the visitor *sit down* — slow the scroll, warm the light,
> and let one sofa carry the whole room while the ensemble, the comfort specs, and the
> provenance quietly prove it belongs in their life.
>
> **Concept:** The warmest room in the house, and the slowest page on the site. This is the
> alcove where the visitor stops browsing and starts imagining evenings. The sofa is the
> protagonist; everything else is supporting cast. Stolen from: Cartier (alcove as a
> self-contained world, contemplative pacing), Apple AirPods Pro (scroll-controlled product
> close-ups — the object turns as you scroll), Resn (provenance as narrative), Iventions
> (spotlit installation), Scout Motors (story → spec → enquire in one flow).

---

## 1. The journey (5 beats)

```
THRESHOLD ──► THE PROTAGONIST ──► THE ENSEMBLE ──► COMFORT ──► PROVENANCE ──► ENQUIRE
(intro)        (hero sofa,        (supporting      (specs as     (maker ·      (bring it
                scroll close-up)   pieces)          tactile rows)  material ·    home)
                                                                hands · year)
```

Pacing rule for this page: **everything moves 30% slower than elsewhere.** Durations 1.0–1.2s,
easing `ease-out`, no fast staggers. The room should feel like sitting down, not walking through.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: when opened from Living Room, the COLLECTIONS group shows
  "YOU ARE HERE" (same marker as Collections S0), and the Living Room sub-link is marked
  current. The house stays continuous.

### S1 — Threshold (intro + full-bleed vignette) — *new*
*Stolen from: Siena (editorial) + Cartier (alcove entry).*
- **Purpose:** The visitor steps into the warmest room. One editorial breath, then the vignette.
- **Layout:** Syne coordinate (`02.01 · LIVING ROOM · THE LIVING ALCOVE`), Cormorant headline
  *"Sit down. Stay a while."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Sofas, seating and tables for slow mornings and unhurried evenings — tailored
  > upholstery, warm brushed brass, and proportions that invite you in."*
  Below: full-bleed living vignette (the room, not a product cutout) with a soft bottom scrim.
- **Motion:** Headline masked line-reveal; vignette **mask expansion** on enter (ANIMATIONS.md
  §3.9) — the room grows from a frame to full-bleed as you scroll into it. Lamp cursor on.
- **Mobile:** Headline first, vignette 4:3 full-width. No pin.
- **A11y:** Vignette `alt` describes the room ("Yankee living room vignette with velvet sofa
  and brass side table"). Headline is the page `<h1>`.
- **Copy lock:** Headline *"Sit down. Stay a while."* — approve or rewrite (see §9).
  (Note: hero ch.4 already says *"Designed to / Be Lived In."* — this page's headline must
  not repeat it. The two lines are a pair: hero promises, alcove invites.)

### S2 — The Protagonist (hero sofa, scroll-controlled close-up) — *new, the signature*
*Stolen from: Apple AirPods Pro (scroll drives the close-up) + Iventions (spotlit installation).*
- **Purpose:** One piece, held like a spotlight. The visitor studies the sofa the way they'd
  run a hand over it in the showroom.
- **Layout:** Large image (16:10) pinned for ~1.5 screens while scroll **zooms into detail**:
  full sofa → fabric texture → stitching → brass leg. Three Syne detail labels fade in at each
  zoom stop (`VELVET · HAND-STITCHED`, `BRUSHED BRASS LEG`, `SEAT DEPTH 62CM`). Beside/below:
  Cormorant piece name (*"The Owerri Sofa"*), provenance line
  (`MAKER: YANKEE WORKSHOP · MATERIAL: VELVET, BRUSHED BRASS · YEAR: 2024`), one Hanken
  sentence, and the enquiry link (`Enquire about this piece →` → `/contact/`).
- **Motion:** Scrubbed scale (1.0 → 1.6) + focal-point shift across the image, labels crossfade
  at zoom stops. Pinned section, scrub 1.2. **One strong pinned moment only** — the rest of
  the page never pins.
- **Mobile:** No pin. Image is a swipeable 3-frame detail strip (full / texture / leg) with
  dots. Labels become captions under each frame. Same content, no scroll-jacking.
- **A11y:** Detail labels are real text (not image captions). Swipe strip has buttons +
  `aria-roledescription="carousel"`. Reduced motion: static full image + all labels visible.
- **Data:** Piece data from `src/data/collections.js` (extend: `heroPiece` per room) or a new
  `src/data/pieces.js` if pieces outgrow the room schema — decide in build (recommended:
  `pieces.js`, one entry per piece, referenced by room).

### S3 — The Ensemble (supporting pieces) — *new*
*Stolen from: Siena (photo-driven storytelling) + Cartier (each object its own world).*
- **Purpose:** The room is never one piece. Coffee table, side chairs, rug, console — the
  supporting cast that makes the protagonist belong.
- **Layout (desktop):** **Horizontal scroll strip** — vertical scroll translates to horizontal
  movement (GSAP pin + translateX, existing pattern). 4–5 ensemble pieces, each a panel:
  image (grayscale→color on enter), Cormorant name, Syne provenance line, one Hanken sentence,
  enquiry link. Panels are room-proportioned (varied widths — a plan, not a grid).
- **Motion:** Horizontal scrub; each panel's image reveals grayscale→color as it enters.
  Progress hairline at the bottom (copper fill = position in the room).
- **Mobile:** Vertical stack (no horizontal pin on touch). Same panels, full-width, staggered
  grayscale→color on enter. The horizontal moment is desktop-only — mobile gets the corridor.
- **A11y:** Horizontal strip is a real list (`<ul>`), keyboard navigable; progress hairline
  is decorative (`aria-hidden`). Reduced motion: vertical stack, no pin.
- **Note:** Ensemble pieces link to `/contact/` for enquiry (no product pages exist yet).
  Never link to a dead page.

### S4 — Comfort (specs as tactile rows) — *new*
*Stolen from: Scout Motors (radical transparency — specs as story, not tables).*
- **Purpose:** Answer the only question that matters for a sofa — *is it comfortable?* —
  without a spec table. Comfort is proven through touch-words and macro images.
- **Layout:** Four quiet editorial rows (alternating image/text on desktop, stacked on mobile):
  1. *Seat depth* — `62CM` — "Deep enough to curl up in."
  2. *Frame* — "Kiln-dried hardwood, hand-joined."
  3. *Cushion* — "Feather-wrapped foam, tailored by hand."
  4. *Fabric* — "Velvet that catches the light."
  Each row: macro image (texture/leg/stitch), Syne spec label, Cormorant line, one Hanken sentence.
- **Motion:** Rows reveal masked (type) + clip-path (image) on enter, staggered 0.15s.
  **Hidden gesture:** hovering a row shifts its image to the macro crop (scale 1.08, focal
  shift) — the room rewards curiosity. Fine-pointer only.
- **Mobile:** Stacked rows, macro images full-width. No hover gesture (tap = nothing; content
  is already complete).
- **A11y:** Spec labels are real text. Rows are `<article>`s, not hover-dependent.
- **Data:** Comfort specs live with the hero piece in `pieces.js` (`comfort: [{label, line, note}]`).

### S5 — Provenance (maker · material · hands · year) — *new, narrative*
*Stolen from: Resn / Getty (history as scroll story).*
- **Purpose:** The quiet proof. Four beats, told slowly — the Resn lesson: narrative beats tables.
- **Layout:** Four numbered beats (Syne `01–04`), each: Cormorant beat title + one Hanken
  sentence. Example:
  1. *Cut* — "Velvet cut by hand in the Owerri workshop."
  2. *Joined* — "Frame joined, not glued — built to be repaired, not replaced."
  3. *Finished* — "Brass brushed, stitched, and inspected under lamplight."
  4. *Delivered* — "Placed in your room, and left to grow richer with the years."
- **Motion:** Beats reveal in sequence on scroll (masked type, 0.2s stagger). A copper
  vertical hairline draws down the side as you progress (scroll-linked scaleY) — the provenance
  line, literally.
- **Mobile:** Same beats stacked; hairline becomes a top progress line. No pin.
- **A11y:** Ordered list semantics (`<ol>`). Hairline decorative.

### S6 — Enquire (bring it home) — *new, single CTA*
*Stolen from: Scout Motors (unified journey ends in action).*
- **Purpose:** One warm action. No competing buttons.
- **Layout:** Off-white band (the page's light room). Cormorant: *"Bring this room home."*
  One Hanken line (lead time, made-to-order, delivery in Owerri and beyond) + one primary
  link → `/contact/` (`Start an enquiry →`). Secondary text link → `/gallery/showroom/`
  (`Or sit in it first →`).
- **Motion:** Masked reveal on enter. Nothing else.
- **Mobile:** Stacked, primary link full-width.

### S7 — Next Room (the plan continues) — *new*
- **Purpose:** The house continues. The visitor never hits a dead end.
- **Layout:** Three room links as quiet editorial rows (Syne `02.02 · DINING →`, etc.):
  Dining, Accent Chairs, Lighting. Each row: room number, Cormorant name, arrow. Whole row
  is a link. Hover: row lights (copper name + arrow slides).
- **Motion:** Fade-up stagger on enter. Hover 0.36s.
- **Mobile:** Same rows, 56px+ targets.

### S8 — The Front Door (Footer) — *shared*
- Same footer as Home/Collections. No page-specific footer.

---

## 3. Motion choreography (Living Room only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, stagger 0.15s, `ease-out` |
| Vignette | Mask expansion (§3.9) | Scroll-scrubbed, ~1.2s equivalent |
| Protagonist zoom | Scrubbed scale + focal shift (§5 pattern) | Scroll-linked, scrub 1.2, ONE pin only |
| Ensemble | Horizontal translateX + grayscale→color (§3.10) | Scroll-linked; images 1.0s on enter |
| Comfort rows | Masked type + clip-path (§3.1) | 0.9s, stagger 0.15s |
| Provenance hairline | Scroll-linked scaleY | Scroll-linked |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** every duration on this page is ≥1.0s. If it feels fast, it's wrong.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()`; scoped `gsap.context()` +
`pagehide` teardown; Lenis sync unchanged. The single pin must release cleanly on mobile
and reduced-motion (no pin at all in those cases).

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S2/S6). 1.05 / −0.025em.
- **Room numbers / spec labels / provenance:** Syne, uppercase, 0.16em, silver. Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S5 + S7 on black `#0D0D0F`; S6 (Enquire) on off-white `#F7F3EE` (text black).
  The page is the darkest of the PIECE rooms except Lighting — warmth comes from the lamp
  and the copper, not from light surfaces. Copper `#E8A07A` = hairlines, lit states, focus,
  lamp. Amber `#F2B66D` only inside the lamp gradient. Silver `#B9B9C4` secondary text.
- **Images:** Ensemble + comfort images grayscale by default, colour when lit/entered.
  Protagonist + vignette are colour from the start (the room is already lit — you're inside it).

## 5. Responsive behaviour

- **≥1024px:** Full walk. Protagonist pinned zoom. Ensemble horizontal. Comfort rows alternate.
- **640–1023px:** Protagonist pin shortened (~1 screen). Ensemble horizontal with shorter panels.
  Comfort rows stack.
- **<640px:** No pin anywhere. Protagonist = swipeable detail strip. Ensemble = vertical stack.
  Comfort rows stacked. Provenance hairline → top line. Lamp cursor off. All links 56px+.
- **Touch:** No hover gestures (macro shift, row-light). Tap equivalents or nothing — content
  is complete without them.

## 6. Performance budget

- LCP: S1 headline + vignette (eager). Protagonist image `loading="lazy"` (below fold).
- Zoom images: use one high-res image with `object-position` shifts (no 3 separate downloads),
  or 3 crops with the first eager and the rest lazy. Decide in build; never 3 full downloads.
- No video, no 3D. JS: GSAP + Lenis + page code only.
- Horizontal pin: transform-only translateX. 60fps or it doesn't ship.

## 7. Build checklist (in order)

1. [ ] New `src/data/pieces.js` — one entry per piece: `id`, `room`, `name`, `provenance`
       (maker/material/year), `story`, `image`, `comfort[]` (S4), `details[]` (S2 zoom stops).
       Seed with the Owerri Sofa + 4 ensemble pieces. Reference by room from `collections.js`.
2. [ ] New `src/components/living-room/threshold.js` — S1 (headline + vignette mask expansion).
3. [ ] New `src/components/living-room/protagonist.js` — S2 (pinned zoom desktop / swipe strip mobile).
4. [ ] New `src/components/living-room/ensemble.js` — S3 (horizontal pin desktop / stack mobile).
5. [ ] New `src/components/living-room/comfort.js` — S4 (tactile rows + macro hover gesture).
6. [ ] New `src/components/living-room/provenance.js` — S5 (4 beats + drawing hairline).
7. [ ] New `src/components/living-room/enquire.js` — S6 (off-white CTA band).
8. [ ] New `src/components/living-room/next-room.js` — S7 (3 room rows).
9. [ ] `src/pages/collections/living-room/index.js` — mount S1–S7 in order; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. MatchMedia for pin vs stack.
10. [ ] Overlay current-state marker for Living Room sub-link (S0 refinement).
11. [ ] `prefers-reduced-motion` pass — no pin, no zoom, no horizontal; all content in order.
12. [ ] Mobile pass — detail strip, stacked ensemble, 56px targets.
13. [ ] `npm run build` — verify `dist/collections/living-room/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor can describe the sofa (name, material, one comfort fact) after one scroll.
- [ ] Desktop: zoom stops land on real details (fabric / stitching / leg), labels match the crop.
- [ ] Mobile: no pin, no horizontal scroll; detail strip swipes; ensemble stacks.
- [ ] Every piece links to a real page (`/contact/` or `/gallery/showroom/`). No dead links.
- [ ] Reduced motion: static images, all labels visible, no pin — content complete.
- [ ] Page feels slower than Collections (durations ≥1.0s). The room is calm.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline + vignette. No layout shift. 60fps during zoom + horizontal scrub.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Sit down. Stay a while."* or rewrite?
2. **Hero piece** — is "The Owerri Sofa" a real product? Real name/materials/year, or illustrative?
3. **Ensemble** — which 4–5 supporting pieces (coffee table, chairs, rug, console)? Real or illustrative?
4. **Comfort specs** — real seat depth / frame / cushion / fabric facts, or illustrative?
5. **Zoom technique** — one high-res image + focal shifts (recommended) or 3 separate crops?
6. **Enquiry destination** — `/contact/` with prefilled context (recommended) or a plain link?

---

*Previous: [02 — Collections](./02-collections.md) · Next: **04 — Dining ("The Gathering Table")**. Say "next" to plan it.*
