# 09 — About (`/about/`) — "The Workshop"

> **Page job (one sentence):** Open the door of the workshop — the origin room of the house —
> so the visitor meets the hands and the beliefs behind every piece, and trusts the name on
> the label.
>
> **Concept:** The house has an origin room, and this is it. The page reads like the
> workshop's **daybook**: beliefs written plainly, the makers speaking in first person
> (the house's voice motif — on Accent Chairs the *objects* speak, here the *people* do),
> and a quiet **ledger** of facts stamped like a work record. Stolen from: craft/manufacture
> award sites (making-of narratives — Siena, Resn), Japanese craft-brand sites (reverence,
> whitespace, material honesty), documentary portrait sites (subject as character — same
> engine as The Soloists), ledger/archive aesthetics (outside-the-box: the page as a
> stamped daybook rather than a corporate "Our Story").

---

## 1. The journey (5 beats)

```
THRESHOLD ──► THE BELIEF ──► THE HANDS ──► THE LEDGER ──► THE HOUSE ──► VISIT
(intro)         (manifesto,      (makers speak,    (facts as a    (how the       (showroom +
                 expanded)        portraits)        stamped ledger) house works)   contact)
```

Pacing rule: **reverent and honest.** Durations 1.0–1.2s, few gestures, lots of quiet.
The page earns trust by slowing down and stating facts.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: ABOUT is marked current (top-level, outside COLLECTIONS).

### S1 — Threshold (intro) — *new*
*Stolen from: craft-brand threshold pages (one line, one image of the door).*
- **Purpose:** Open the workshop door.
- **Layout:** Syne coordinate (`04 · ABOUT · THE WORKSHOP`), Cormorant headline
  *"The hands behind the house."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Yankee Furnitures & Design Ltd began in Owerri with a simple conviction: a room is
  > not furnished, it is composed — by hands that know the material, for lives that will
  > use it every day."*
  Below: a single workshop photograph (hands at work or a bench under lamplight),
  grayscale→color on enter.
- **Motion:** Headline masked line-reveal (1.0s); photo clip-path reveal + grayscale→color
  (1.0s). Lamp cursor on.
- **Mobile:** Headline + paragraph + photo (4:3). No pin.
- **A11y:** Headline is the page `<h1>`. Photo `alt` describes the workshop scene.
- **Copy lock:** Headline *"The hands behind the house."* — approve or rewrite (see §9).

### S2 — The Belief (manifesto, expanded) — *new*
*Stolen from: manifesto pages on award sites (type as architecture — P5) + Siena (editorial).*
- **Purpose:** The values, said once, plainly. This is the home Manifesto's full verse —
  Home showed the wall; About reads it aloud.
- **Layout:** Three belief walls on off-white (the page's first light room — belief is read
  in daylight), one per viewport-ish block, Cormorant wall-scale:
  1. *"We don't sell furniture. We place it."*
  2. *"Materials age. Good materials age well."*
  3. *"Made here. Meant for here — and anywhere it's loved."*
  Each wall gets one Hanken paragraph beneath (max 60ch) expanding the thought — honesty
  about local making, repairability, and delivery.
- **Motion:** Masked line reveals (1.0s, stagger 0.15s), sequential — one wall at a time.
  **Note:** keep exact consistency with the Home S2 manifesto lines where they overlap —
  the first wall *is* the Home line; if the user rewrites, rewrite both (open decision).
- **Mobile:** Walls scale down (`clamp(2.25rem, 8vw, 3.25rem)`), stacked with breathing room.
- **A11y:** Walls are `<h2>`s; paragraphs real text.

### S3 — The Hands (makers speak) — *new, the signature*
*Stolen from: documentary portrait sites (subject as character) + the house's voice motif.*
- **Purpose:** The chairs speak on page 05; here the makers do. Human trust, first person.
- **Layout (desktop):** Three or four maker panels (alternating, portrait 3:4 + character
  block — structurally sibling to Accent Chairs' cast panels, deliberately):
  1. *The Founder* — Syne `THE FOUNDER · OWERRI` — voice: *"I started with one room and
     one stubborn idea: make it properly."*
  2. *The Cabinetmaker* — *"I've joined wood for twenty years. Grain tells you the truth."*
  3. *The Upholsterer* — *"I've cut velvet for twelve years. I know it by sound."*
  4. *The Finisher* — *"Brass forgives nothing. That's why I like it."*
  Each panel: portrait (grayscale→color on enter + parallax yPercent ±5), Syne role label,
  Cormorant name (or role-only if makers prefer), **first-person line** (Cormorant italic),
  one Hanken sentence of what they do.
- **Motion:** Panel enters → grayscale→color (1.0s) + parallax; voice masked reveal (1.0s).
  Sequential holds — one maker at a time.
- **Mobile:** Stacked panels (4:5 portraits). No parallax.
- **A11y:** Panels are `<article>`s; voice lines real text (the voices are content).
- **Data:** Makers inline in the component or `src/data/makers.js` if the user wants to
  rotate names later. Names are an open decision (privacy!).

### S4 — The Ledger (facts, stamped) — *new*
*Stolen from: ledger/archive aesthetics + Scout Motors (radical transparency).*
- **Purpose:** Trust in numbers — presented as a workshop ledger record, not a stat-counter
  flex. No count-up animations; the numbers are simply *stamped there*.
- **Layout:** A ledger strip (hairline-ruled grid, like a work record): 4–6 entries,
  Syne labels + Cormorant numbers:
  `FOUNDED · 2016` · `PIECES DELIVERED · 400+` · `HANDS · 12` · `MADE IN · OWERRI, NG`
  · `REPAIRABLE · ALWAYS` · `TYPICAL LEAD TIME · 6–10 WEEKS`
  (All illustrative — real figures are an open decision.) One footnote line beneath:
  *"Numbers updated as the workshop grows."*
- **Motion:** Entries fade up staggered 0.08s (0.6s). Hairlines draw (scaleX) 0.8s.
  **No count-ups** — the ledger is a record, not an animation.
- **Mobile:** 2-column ledger grid. Same treatment.
- **A11y:** Real text (never SVG text). Grid is a `<dl>` (label/value semantics).

### S5 — The House (how the house works) — *new*
*Stolen from: wayfinding pages (the map of the thing) + the house metaphor's payoff.*
- **Purpose:** Make the site's own architecture explicit — the visitor has walked rooms;
  now name the house. This section doubles as elegant navigation.
- **Layout:** One Hanken paragraph ("This site is a house. Every collection is a room…")
  + the **floor-plan recap**: a compact horizontal list of the six rooms as Syne links
  (`LIVING · DINING · CHAIRS · LIGHTING · DECOR · DESIGN`) each linking to its page,
  with the copper hairline under the hovered one. Plus two route lines: `THE VISIT →
  /gallery/showroom/` and `THE WORK → /gallery/completed-projects/`.
- **Motion:** Links fade-up stagger 0.08s. Hover 0.36s.
- **Mobile:** Wrap to 2×3 grid, 56px+ targets.
- **A11y:** Real nav list.

### S6 — Visit (see where it's made) — *new, dual CTA*
- **Purpose:** The one page with two warm doors — the workshop invites you in.
- **Layout:** Off-white band. Cormorant: *"See where it's made."* One Hanken line + primary
  link → `/gallery/showroom/` (`Visit the showroom →`). Secondary text link → `/contact/`
  (`Or write to us →`).
- **Motion:** Masked reveal on enter.

### S7 — The Front Door (Footer) — *shared*

---

## 3. Motion choreography (About only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Workshop photo | Clip-path (§3.1) + grayscale→color (§3.10) | 1.0s |
| Belief walls | Masked line reveal | 1.0s, stagger 0.15s, sequential |
| Maker panels | Grayscale→color + parallax + masked voice | 1.0s, sequential holds |
| Ledger | Fade-up + hairline scaleX | 0.6–0.8s, stagger 0.08s |
| House links / Visit | Fade-up / masked reveal | 0.6–1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** reverent — few gestures, everything stated plainly. No fast staggers.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()`; scoped `gsap.context()` +
`pagehide` teardown. No pins. (The page that tells the truth shouldn't show off.)

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.75rem, 6vw, 5rem)` (belief walls), `clamp(2.25rem, 4.5vw, 3.75rem)` (S6).
  1.05 / −0.025em. Voices in Cormorant *italic* (`clamp(1.75rem, 3vw, 2.5rem)`).
- **Roles / ledger labels / room links:** Syne, uppercase, 0.16em, silver. Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1 on black; **S2 on off-white** (`#F7F3EE`, text black — belief in daylight);
  S3–S5 on black; S6 on off-white. The page alternates dark/light like rooms opening off a
  corridor. Copper `#E8A07A` hairlines/lit/focus/lamp; amber `#F2B66D` in lamp gradient;
  silver `#B9B9C4` secondary. Nothing else gets colour.
- **Images:** Workshop photo + maker portraits grayscale→color on enter (people are *met*).

## 5. Responsive behaviour

- **≥1024px:** Alternating maker panels; ledger horizontal strip; belief walls wall-scale.
- **640–1023px:** Panels stack; ledger 2-col; walls shrink.
- **<640px:** All stacked; portraits 4:5; house links 2×3 grid; lamp cursor off; 56px+ targets.
- **Touch:** No hover gestures. Content complete.

## 6. Performance budget

- LCP: S1 headline (text) — workshop photo is below the fold line on mobile (lazy).
- Portraits (3–4) + workshop + ledger = ~6 images. AVIF/WebP, `decoding="async"`.
- No video, no 3D, no pins, no count-up libraries. JS: GSAP + Lenis + page code. 60fps.

## 7. Build checklist (in order)

1. [ ] Confirm with user: real founder/maker names + permission (open decision 2/3) —
       or ship role-only (`THE CABINETMAKER`). Optional `src/data/makers.js`.
2. [ ] New `src/components/about/threshold.js` — S1 (headline + workshop photo).
3. [ ] New `src/components/about/belief.js` — S2 (3 off-white belief walls).
4. [ ] New `src/components/about/hands.js` — S3 (maker panels, voices, parallax).
5. [ ] New `src/components/about/ledger.js` — S4 (`<dl>` ledger + hairlines, no count-ups).
6. [ ] New `src/components/about/house.js` — S5 (floor-plan recap links).
7. [ ] New `src/components/about/visit.js` — S6 (off-white dual CTA).
8. [ ] `src/pages/about/index.js` — mount S1–S6; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order.
9. [ ] Overlay current-state marker for About (S0 refinement).
10. [ ] `prefers-reduced-motion` pass — colour images, no parallax; content complete.
11. [ ] Mobile pass — stacked panels, 2-col ledger, 56px targets.
12. [ ] `npm run build` — verify `dist/about/index.html` + assets.

## 8. Acceptance criteria

- [ ] A visitor can name what the company believes and who makes the pieces after one scroll.
- [ ] Voices read as real people (or clearly role-only) — never lorem ipsum in production.
- [ ] Ledger numbers are real and sourced (or clearly illustrative pre-launch).
- [ ] Belief wall #1 matches the Home manifesto line exactly (consistency).
- [ ] Reduced motion: content complete — the page is honest without movement.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"The hands behind the house."* or rewrite?
2. **Real people** — use real maker names + first-person lines (with permission), or role-only labels?
3. **Ledger facts** — real figures (founded year, pieces delivered, hands, lead time)?
4. **Belief copy** — approve the three walls + the Home manifesto consistency?
5. **Workshop photos** — real workshop photography available? (Huge trust difference.)
6. **Visit CTA** — primary to Showroom (recommended) or to Contact?

---

*Previous: [08 — Interior Design](./08-interior-design.md) · Next: **10 — Gallery ("The Contact Sheet")**.*
