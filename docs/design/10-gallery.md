# 10 — Gallery (`/gallery/`) — "The Contact Sheet"

> **Page job (one sentence):** Let the visitor browse the house like a photographer's
> contact sheet — dense, calm frames that develop to colour on inspection, with each
> frame leading to the piece or room it shows.
>
> **Concept:** The gallery is a **contact sheet** — the photographer's grid of frames,
> numbered, greyscale, waiting to be chosen. Hovering a frame *exposes* it (grayscale→
> colour + slight scale); clicking pulls the **print** (expanded view with caption,
> provenance, and a link to the room or piece). Density with calm — the Siena filmstrip
> lesson, translated to the darkroom. Stolen from: Magnum-style photography contact sheets
> (frames, numbers, the ritual of selection), darkroom aesthetics (exposure = colour),
> Siena (filmic, dense but calm), P7 Filmstrip/Contact Sheet (from research),
> Cartier (the chosen frame becomes its own world).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE SHEET ──► THE PRINTS ──► BY ROOM ──► VISIT/ENQUIRE
(intro)        (contact sheet,    (expanded frames     (filter by      (the sheet
                frames exposed)    with captions)        room)           ends in action)
```

Pacing rule: **dense but calm.** The grid is packed; the motion is quiet. The visitor's
eye does the walking — the page holds still.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: GALLERY marked current; sub-links Showroom / Completed Projects.

### S1 — Threshold (intro) — *new*
*Stolen from: darkroom intros (the sheet lies on the table under safelight).*
- **Purpose:** Frame the metaphor: choosing from a contact sheet is how rooms get chosen.
- **Layout:** Syne coordinate (`05 · GALLERY · THE CONTACT SHEET`), Cormorant headline
  *"Every frame is a room."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"A contact sheet of the house — pieces, rooms, and the light between them. Look closely;
  > the frames develop."*
  Below: the first strip of the sheet peeking in (like Collections' floor-plan edge).
- **Motion:** Headline masked line-reveal (1.0s); sheet edge fades up (0.8s). Lamp cursor on.
- **Mobile:** Headline + paragraph. No pin.
- **A11y:** Headline is the page `<h1>`.
- **Copy lock:** Headline *"Every frame is a room."* — approve or rewrite (see §9).

### S2 — The Sheet (contact-sheet grid) — *new, the signature*
*Stolen from: Magnum contact sheets + darkroom exposure.*
- **Purpose:** The browse. Many frames, calm grid, the ritual of selection.
- **Layout (desktop):** Full-bleed contact sheet — frames grouped in **strips** (rows of 3–4
  frames with varied widths, hairline gaps, a copper hairline "film edge" with tiny Syne
  strip codes (`STRIP 03 · MAY 2024`) along the top of each strip). ~16–20 frames total.
  Each frame: image (grayscale + slightly dim by default), Syne frame number in the corner
  (`FRAME 023`), and on hover: **exposure** — grayscale→colour, scale 1.02, frame number
  turns copper, caption fades in at the frame's bottom (`THE OWERRI SOFA · LIVING · 2024`).
- **Selection (the print):** click/tap a frame → it becomes a **print**: the frame expands
  (shared-element scale toward the viewport centre) into a detail panel — full image,
  caption (Cormorant name + Syne provenance line), one Hanken line, and two links:
  `See the room →` (room page) and `Enquire →` (contact with prefilled context).
  Close returns to the sheet at the same scroll position. Only one print open at a time.
- **Motion:** Exposure on hover 0.6s (grayscale→colour is the whole effect — slow exposure,
  not a flashy zoom). Print open/close: shared-element scale 0.9s (ANIMATIONS.md §2.3 family).
  Strips fade up on enter staggered 0.1s.
- **Mobile:** 2 frames per strip (uniform). Exposure on scroll-into-view (frames develop as
  you reach them — the darkroom metaphor without hover). Tap = print (full-screen overlay,
  swipe to next/prev frame with dots).
- **A11y:** Frames are buttons in a real `<ul>`. Print panel is a dialog (`role="dialog"`,
  focus trap, ESC/close button). Captions real text. Reduced motion: **all frames in colour
  from the start**, print opens with a plain fade — no shared-element scale.
- **Data:** Frames in `src/data/gallery.js` (new file): `id`, `image`, `caption`, `room`,
  `piece` (id into `pieces.js` or null), `date`, `strip`. ~16–20 seed frames.

### S3 — By Room (filter-lighting) — *new*
*Stolen from: Collections S4's material filter (in-house consistency) + archive filters.*
- **Purpose:** The sheet is big; the visitor may want only their room.
- **Layout:** Quiet chip row above the sheet (sticky under the topbar on desktop): `ALL ·
  LIVING · DINING · CHAIRS · LIGHTING · DECOR · PROJECTS`. Selecting a chip **filters** the
  sheet (non-matching frames dim to 25% but stay in place — the sheet never reflows; the
  filter is *light*, not surgery). Aria-live announces `12 FRAMES · LIVING`.
- **Motion:** Dim/light transition 0.4s (opacity + brightness). Chips copper when active.
- **Mobile:** Same chips (horizontal scroll row, 56px targets). Same no-reflow behaviour.
- **A11y:** Chips are `aria-pressed` buttons; `aria-live` region announces the count.
  Filtering never removes frames from the DOM (focus order preserved).

### S4 — Visit/Enquire (the sheet ends in action) — *new, single CTA*
- **Layout:** Off-white band. Cormorant: *"See them in the light."* One Hanken line +
  primary link → `/gallery/showroom/` (`Visit the showroom →`). Secondary text link
  → `/contact/` (`Or enquire about a frame →`, generic prefill).
- **Motion:** Masked reveal on enter.

### S5 — The Front Door (Footer) — *shared*

---

## 3. Motion choreography (Gallery only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Strips | Fade-up stagger | 0.6s, stagger 0.1s |
| Exposure (hover/scroll) | Grayscale→colour + scale 1.02 | 0.6s |
| Print open/close | Shared-element scale (§2.3 family) | 0.9s |
| Filter | Opacity/brightness dim-light | 0.4s |
| Enquire | Masked reveal | 1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** dense but calm — the grid holds still; only light moves.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — all frames colour, print
opens plain. Scoped `gsap.context()` + `pagehide` teardown. No pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S4). Frame names in Cormorant (`clamp(1.5rem, 2.5vw, 2rem)`).
  1.05 / −0.025em.
- **Frame numbers / strip codes / captions / filters:** Syne, uppercase, 0.16em, silver.
  Copper when exposed/active.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S3 on black `#0D0D0F` (the darkroom); S4 on off-white `#F7F3EE` (lights
  on). Copper `#E8A07A` = film edges, exposed numbers, focus, lamp. Amber `#F2B66D` in the
  lamp gradient. Silver `#B9B9C4` secondary. Nothing else gets colour.
- **Images:** The sheet is the one place where grayscale *is* the aesthetic — frames are
  developed, not "unlit". Colour = exposed.

## 5. Responsive behaviour

- **≥1024px:** 3–4 frames per strip, varied widths. Hover exposure + print overlay.
- **640–1023px:** 2–3 per strip. Exposure on scroll + hover. Print overlay.
- **<640px:** 2 per strip, uniform. Exposure on scroll-into. Print = full-screen with swipe.
  Filter row horizontally scrollable. Lamp cursor off. All targets 56px+.
- **Touch:** No hover; scroll exposure + tap-to-print are the equivalents. Complete content.

## 6. Performance budget

- LCP: S1 headline (text). Sheet frames lazy below fold; the first strip eager.
- ~16–20 frames — AVIF/WebP thumbnails for the sheet (≤800px) + full-size only loaded
  when a print opens (progressive enhancement). Never load 20 full-size images.
- No video, no 3D, no pins. JS: GSAP + Lenis + page code. 60fps on shared-element scale.

## 7. Build checklist (in order)

1. [ ] New `src/data/gallery.js` — frames (`id`, `image`, `caption`, `room`, `piece`, `date`,
       `strip`); seed ~16–20 frames across 5 strips; captions reference real pieces/rooms.
2. [ ] New `src/components/gallery/threshold.js` — S1 (headline + sheet edge).
3. [ ] New `src/components/gallery/contact-sheet.js` — S2 (strips, frame numbers, exposure,
       film-edge codes) + S3 filter state (dim-light, no reflow).
4. [ ] New `src/components/gallery/print.js` — expanded print overlay (shared-element scale,
       focus trap, swipe on mobile, context-prefilled enquiry links).
5. [ ] New `src/components/gallery/visit.js` — S4 (off-white CTA).
6. [ ] `src/pages/gallery/index.js` — mount S1–S4; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. Overlay current marker.
7. [ ] `prefers-reduced-motion` pass — all frames colour, plain print open.
8. [ ] Mobile pass — 2-col strips, scroll exposure, swipe prints, 56px targets.
9. [ ] Performance pass — thumbnail/full-size split; verify no 20-full-size loads.
10. [ ] `npm run build` — verify `dist/gallery/index.html` + assets.

## 8. Acceptance criteria

- [ ] The sheet reads as a contact sheet — strips, frame codes, exposure ritual — not a masonry grid.
- [ ] Exposure works on hover (fine-pointer) AND scroll-into (touch) AND keyboard focus.
- [ ] Prints open/close with focus returned to the originating frame; ESC works.
- [ ] Filter dims non-matching frames without reflow; `aria-live` announces counts.
- [ ] Every print's room/enquiry links land on real pages. No dead links.
- [ ] Reduced motion: all frames colour; prints plain; content complete.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] Sheet thumbnails only at rest; full-size on demand. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Every frame is a room."* or rewrite?
2. **Real photography** — can you supply 16–20 finished frames? (This page lives or dies on photo quality.)
3. **Frame captions** — real piece names/dates, or illustrative?
4. **Strip grouping** — by date (photo-essay feel, recommended) or by room?
5. **Print links** — both "See the room" + "Enquire", or enquiry only where no room matches?
6. **Enquiry destination** — `/contact/` with prefilled frame context (recommended) or plain link?

---

*Previous: [09 — About](./09-about.md) · Next: **11 — Showroom ("Open House")**.*
