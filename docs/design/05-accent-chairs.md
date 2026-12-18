# 05 — Accent Chairs (`/collections/accent-chairs/`) — "The Soloists"

> **Page job (one sentence):** Introduce the chairs as a *cast* — each one a solo performance
> with a name, a voice, and a role — so the visitor chooses a character, not a SKU.
>
> **Concept:** The page is a **playbill**. Every accent chair is a soloist: portrait framing,
> one chair per screen, first-person character copy (*"I was made for lamplight and long
> chapters."*). The chairs talk. The visitor doesn't compare specs — they cast the role.
> Stolen from: Cartier (each object its own self-contained world), Siena (editorial portrait
> storytelling), fashion/portrait award sites (the subject as character), Resn (provenance
> as narrative), Scout Motors (story → spec → enquire in one flow).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE CAST ──► THE PAIRINGS ──► ENQUIRE
(intro +      (one chair     (each soloist      (choose your
 cast list)     per screen,    in its natural    soloist)
               chairs speak)  setting)
```

Pacing rule: **one chair at a time.** Each panel is a full screen with a hold — the visitor
meets one character, reads their line, then moves to the next. No grids, no comparisons,
no "view all". The slowness is the casting process.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: COLLECTIONS shows "YOU ARE HERE"; Accent Chairs sub-link marked current.

### S1 — Threshold (intro + cast list) — *new*
*Stolen from: Siena (editorial) + playbill logic.*
- **Purpose:** Set the premise in one breath: these are characters, not products.
- **Layout:** Syne coordinate (`02.03 · ACCENT CHAIRS · THE SOLOISTS`), Cormorant headline
  *"Every chair has a character."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Accent chairs are the soloists of a room — one seat, one statement. Meet the cast,
  > and choose the character your home has been waiting for."*
  Below: a **cast list** — the chair names as a quiet Syne index (`01 THE READER · 02 THE HOST ·
  03 THE WINDOW · 04 THE QUIET ONE`), each an anchor link that scrolls to that chair's panel.
  The cast list is the page's table of contents *and* its promise.
- **Motion:** Headline masked line-reveal; cast list fades up staggered 0.08s. Nothing else.
- **Mobile:** Cast list wraps into a 2×2 grid of tap targets (56px+). Anchors scroll smoothly
  (Lenis `scrollTo`).
- **A11y:** Cast list is a real `<nav>` with anchor links. Headline is the page `<h1>`.
- **Copy lock:** Headline *"Every chair has a character."* — approve or rewrite (see §9).
  Chair names/lines are the page's most important copy — see S2.

### S2 — The Cast (one chair per screen, chairs speak) — *new, the signature*
*Stolen from: Cartier (each world self-contained) + portrait award sites (subject as character).*
- **Purpose:** Each chair gets a full screen, a portrait, a name, and a voice. The visitor
  reads the character line and *feels* the chair before they see a single spec.
- **Layout (per chair, desktop):** Full-height panel (min-height 100vh), two columns:
  - **Portrait image** (3:4, tall) on one side — grayscale→color on enter, parallax
    (yPercent ±6) while the panel crosses the viewport. Copper hairline frame.
  - **Character block** on the other side: Syne label (`SOLOIST 01 · THE READER`),
    Cormorant name (*"The Reader"*), **first-person character line** (Cormorant italic,
    ~clamp 1.75–2.5rem), one Hanken sentence (the role), quiet spec row
    (`W 68CM · D 72CM · VELVET`), provenance line
    (`MAKER: YANKEE WORKSHOP · YEAR: 2024`), enquiry link (`Enquire →` → `/contact/`).
  - Panels alternate image side (left/right) — the cast takes the stage in turn.
- **The cast (copy direction — approve/rewrite in §9):**
  1. *The Reader* — *"I was made for lamplight and long chapters."* — Role: the reading corner.
  2. *The Host* — *"I face the room. I start the conversation."* — Role: the conversation pit.
  3. *The Window* — *"I sit where the light lands at four."* — Role: the window seat.
  4. *The Quiet One* — *"I don't match. I belong."* — Role: the unexpected corner.
  (4 chairs recommended; 5th optional — *The Elder* — *"I've been sat in for years. I have stories."*)
- **Motion:** Panel enters → image grayscale→color (1.0s) + parallax; character line masked
  reveal (1.0s, `ease-out`); spec row fades up. Sequential holds — one chair at a time.
- **Mobile:** Stacked per panel: portrait (4:5) → name → character line → role → specs →
  enquiry. Panels remain full-screen-ish (min-height auto, generous padding). No parallax on touch.
- **A11y:** Each panel is an `<article>` with a real heading. Character lines are real text
  (screen readers read the chair's voice — that's the point). Cast-list anchors match panel ids.
- **Data:** Chairs in `src/data/pieces.js` (`room: 'accent-chairs'`, fields: `name`, `voice`
  (character line), `role`, `specs`, `provenance`, `image`, `setting` (for S3)).

### S3 — The Pairings (each soloist in its natural setting) — *new*
*Stolen from: hospitality staging (the object in context) + Siena (photo storytelling).*
- **Purpose:** A soloist needs a stage. Each chair shown *in situ* — the corner it was born for.
  This answers "where would it live?" without a single measurement.
- **Layout:** Four quiet editorial rows (alternating image/text desktop, stacked mobile):
  1. *The Reader* — "By the lamp, with the books." (reading-corner image)
  2. *The Host* — "Facing the sofa, starting the evening." (conversation image)
  3. *The Window* — "Where the four o'clock light lands." (window image)
  4. *The Quiet One* — "The corner that needed a secret." (unexpected-corner image)
  Each row: in-situ image (grayscale→color on enter), Syne pairing label
  (`THE READER · READING CORNER`), Cormorant line, one Hanken sentence, link back to the
  chair's panel (anchor) or enquiry.
- **Motion:** Rows reveal clip-path (image) + masked (type) on enter, 1.0s, sequential holds.
  **Hidden gesture:** hovering a row lifts its image (scale 1.05) and warms the hairline.
  Fine-pointer only.
- **Mobile:** Stacked rows, full-width images. No hover gesture.
- **A11y:** Rows are `<article>`s. Links are real anchors/links. No hover dependency.
- **Data:** `setting` field per chair in `pieces.js` (image + line + note).

### S4 — Enquire (choose your soloist) — *new, single CTA*
*Stolen from: Scout Motors (unified journey ends in action).*
- **Purpose:** One warm action — the casting decision.
- **Layout:** Off-white band (the page's light room). Cormorant: *"Choose your soloist."*
  One Hanken line (made-to-order, fabric options, lead time) + primary link → `/contact/`
  (`Start an enquiry →`). Secondary text link → `/gallery/showroom/`
  (`Or meet the cast in person →`).
- **Motion:** Masked reveal on enter. Nothing else.
- **Mobile:** Stacked, primary link full-width.

### S5 — Next Room (the plan continues) — *new*
- **Purpose:** The house continues.
- **Layout:** Three room links as quiet editorial rows (Syne `02.01 · LIVING →`, etc.):
  Living Room, Dining, Lighting. Whole row is a link. Hover: copper name + arrow slides.
- **Motion:** Fade-up stagger on enter. Hover 0.36s.
- **Mobile:** Same rows, 56px+ targets.

### S6 — The Front Door (Footer) — *shared*
- Same footer as Home/Collections/Living Room/Dining. No page-specific footer.

---

## 3. Motion choreography (Accent Chairs only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Cast list | Fade-up stagger | 0.6s, stagger 0.08s |
| Chair panels | Grayscale→color (§3.10) + parallax + masked voice | 1.0s, sequential holds |
| Pairing rows | Clip-path (§3.1) + masked type | 1.0s, sequential holds |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** one chair at a time. Panels hold; nothing competes. No fast staggers.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()`; scoped `gsap.context()` +
`pagehide` teardown; Lenis sync unchanged. No pins on this page at all (panels are tall
enough to hold attention without pinning) — the only page so far with zero pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S4). Character lines in Cormorant *italic*,
  `clamp(1.75rem, 3vw, 2.5rem)` — the voice. 1.05 / −0.025em.
- **Soloist numbers / spec rows / pairing labels:** Syne, uppercase, 0.16em, silver. Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S3 + S5 on black `#0D0D0F`; S4 (Enquire) on off-white `#F7F3EE` (text black).
  Copper `#E8A07A` = hairlines, lit states, focus, lamp. Amber `#F2B66D` inside the lamp
  gradient. Silver `#B9B9C4` secondary text. Nothing else gets colour.
- **Images:** Portrait + pairing images grayscale by default, colour when entered/lit.
  No colour images on this page start lit — every chair is *met*, not *seen*.

## 5. Responsive behaviour

- **≥1024px:** Full cast. Panels alternate sides. Pairings alternate.
- **640–1023px:** Panels stack (image above character block). Pairings stack.
- **<640px:** Stacked panels, 4:5 portraits, cast list 2×2. Lamp cursor off. All links 56px+.
- **Touch:** No hover gestures (image lift, row-light). Content complete without them.

## 6. Performance budget

- LCP: S1 headline + cast list (text-first; first portrait `loading="lazy"`).
- Portraits: 3:4 crops, AVIF/WebP, `decoding="async"`. Pairing images lazy.
- No video, no 3D, no pins. JS: GSAP + Lenis + page code only.
- Parallax: transform-only. 60fps or it doesn't ship.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/pieces.js` (from 03) — add 4 accent chairs (`room: 'accent-chairs'`:
       `name`, `voice`, `role`, `specs`, `provenance`, `image`, `setting`).
2. [ ] New `src/components/accent-chairs/threshold.js` — S1 (headline + cast-list nav).
3. [ ] New `src/components/accent-chairs/cast.js` — S2 (full-height chair panels, alternating).
4. [ ] New `src/components/accent-chairs/pairings.js` — S3 (in-situ rows).
5. [ ] New `src/components/accent-chairs/enquire.js` — S4 (off-white CTA band).
6. [ ] New `src/components/accent-chairs/next-room.js` — S5 (3 room rows).
7. [ ] `src/pages/collections/accent-chairs/index.js` — mount S1–S5 in order; one
       `gsap.context()`; keep `refreshScrollTriggers()` + `initSmoothScroll()` order.
       Anchor scrolling via Lenis `scrollTo`.
8. [ ] Overlay current-state marker for Accent Chairs sub-link (S0 refinement).
9. [ ] `prefers-reduced-motion` pass — no parallax, no grayscale animation; all content in order.
10. [ ] Mobile pass — stacked panels, 2×2 cast list, 56px targets.
11. [ ] `npm run build` — verify `dist/collections/accent-chairs/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor can name at least two chairs (and their lines) after one scroll.
- [ ] Cast-list anchors land on the correct panels (desktop + mobile).
- [ ] Every chair links to a real page (`/contact/` or `/gallery/showroom/`). No dead links.
- [ ] Reduced motion: colour images, no parallax — content complete, voices readable.
- [ ] Page feels like a cast, not a catalogue (one chair at a time, no grids/comparisons).
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline + cast list. No layout shift. 60fps during parallax.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Every chair has a character."* or rewrite?
2. **The cast** — approve the four names + first-person lines (Reader / Host / Window / Quiet One), or rewrite in your voice? Add a 5th (*The Elder*)?
3. **Real chairs** — are these real products? Real names/specs/year, or illustrative?
4. **Portraits** — do you have 4 portrait-framed chair photos (3:4), or should we crop lifestyle shots?
5. **Pairings** — real in-situ photos per chair, or curated interiors for now?
6. **Enquiry destination** — `/contact/` with prefilled chair context (recommended) or plain link?

---

*Previous: [04 — Dining](./04-dining.md) · Next: **06 — Lighting ("The Light Rooms")**. Say "next" to plan it.*
