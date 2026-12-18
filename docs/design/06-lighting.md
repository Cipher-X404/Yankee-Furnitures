# 06 — Lighting (`/collections/lighting/`) — "The Light Rooms"

> **Page job (one sentence):** Put the lamp in the visitor's hand and make them the light
> source — a near-dark page where glow reveals the fixtures, scroll dims the room from
> daylight to candlelight, and light itself becomes the product.
>
> **Concept:** The darkest page on the site — and the only one where the lamp cursor is not
> a garnish but **the mechanic**. Everywhere else the lamp warms what's already visible;
> here the page is nearly black and the visitor's cursor *is* the light. Content exists in
> the dark; the visitor reveals it. The signature scroll moment turns scroll into a **dimmer
> switch**: one room, three exposures (daylight → lamplight → candlelight). Stolen from:
> Iventions (spotlit installation), museum/gallery spotlight microsites (light reveals
> exhibits), darkroom/photography award sites (exposure as interaction), Cartier (hidden
> gestures + contemplative pacing), Scout Motors (story → spec → enquire in one flow).

---

## 1. The journey (5 beats)

```
THRESHOLD ──► THE DARK ROOM ──► THE DIMMER ──► THE FIXTURES ──► PROVENANCE ──► ENQUIRE
(intro,        (lamp reveals a      (scroll = light   (the pieces,    (blown ·       (light your
 lamp lit)      wall of fixtures)    switch)           specs as glow)  turned · lit)   rooms)
```

Pacing rule: **things emerge from darkness.** Reveals are slower (1.2s), softer (opacity +
glow, not hard slides). Nothing pops. Nothing is fully lit at once.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: COLLECTIONS shows "YOU ARE HERE"; Lighting sub-link marked current.
- **Note:** the overlay is full-brightness off-white/black — the one place on this page
  where the light is on. Stepping into the plan feels like stepping into the hallway.

### S1 — Threshold (intro) — *new*
*Stolen from: museum spotlight intros (the exhibit is dark; you bring the light).*
- **Purpose:** Hand the visitor the lamp and set the premise.
- **Layout:** Syne coordinate (`02.04 · LIGHTING · THE LIGHT ROOMS`), Cormorant headline
  *"The room after dark."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Light is the last thing you notice and the first thing you feel. Pendants, chandeliers,
  > floor and table lamps — pieces that shape a room twice: once by day, once by lamplight."*
  Below: a single dim vignette (a room at dusk, barely visible). The lamp cursor's glow is
  **amplified on this page** — larger radius (360px), and it acts as a reveal mask: the
  vignette is only visible inside the glow (radial-gradient mask following the cursor).
  A quiet Syne hint, twice faded: `MOVE THE LIGHT` (fine-pointer only).
- **Motion:** Headline masked line-reveal — but revealed *by* the lamp (mask follows cursor
  during the reveal, then settles). Vignette lives in darkness; the visitor lights it.
- **Mobile (touch fallback):** No cursor. Instead, the vignette is lit by a **slowly drifting
  ambient glow** (CSS keyframe, 12s loop, off-screen origin) — the room breathes light.
  Headline fully visible. Hint text becomes `SCROLL TO DIM THE ROOMS`.
- **A11y:** Headline is the page `<h1>`. Vignette `alt` describes it. Screen readers get
  full content regardless of the mask (mask is purely visual, `aria-hidden`).
- **Copy lock:** Headline *"The room after dark."* — approve or rewrite (see §9).

### S2 — The Dark Room (lamp reveals the fixtures) — *new, the signature*
*Stolen from: Iventions (spotlit installation) + museum exhibit reveals.*
- **Purpose:** A wall of fixtures exists in near-darkness. The visitor walks the light along
  it and each fixture **ignites** as the glow reaches it — and stays lit (light, once lit,
  stays). This is the page's slowest, most deliberate moment.
- **Layout (desktop):** A wide wall (full-bleed, ~140vh tall region) holding 5 fixture
  silhouettes (floor lamp, pendant cluster, chandelier, table lamp, wall sconce) in
  near-black. The lamp cursor's glow reveals them via a radial mask. As the glow crosses a
  fixture: it ignites (grayscale→warm colour + glow bloom 0.8s), its label fades in below
  (`SOLSTICE PENDANT · BRUSHED BRASS · 2700K`) and **stays**. A quiet Syne counter tracks
  progress (`03 / 05 LIT`). When all five are lit, a final line fades in: Cormorant
  *"Five ways to change a room."*
- **Ignition logic (build):** each fixture has a "lit" state; pointer distance to fixture
  center < threshold → add `.is-lit` (irreversible). IntersectionObserver fallback: on
  scroll-past without hover (keyboard/touch), fixture ignites when its zone crosses 60%
  viewport — so the mechanic never blocks content.
- **Motion:** Ignition 0.8s (opacity + brightness + blur-to-sharp). Labels fade 0.6s.
  No staggers — ignition is user-paced. The counter ticks softly.
- **Mobile:** The wall becomes a vertical sequence; each fixture ignites on scroll-into-view
  (the drift-glow from S1 continues as the ambient light). Same counter, same final line.
- **A11y:** Fixtures are a real `<ul>`; labels are real text and visible in DOM always
  (mask/opacity is visual only). Keyboard: fixtures are focusable; focusing ignites them.
  Reduced motion: **all fixtures lit from the start**, full colour, no mask — content complete.
- **Data:** Fixtures in `src/data/pieces.js` (`room: 'lighting'`, fields: `name`, `type`,
  `material`, `kelvin`, `provenance`, `image`, `litImage` (colour/glow crop)).

### S3 — The Dimmer (scroll = light switch) — *new, the concept made literal*
*Stolen from: photography exposure sites (same frame, different light) + Cartier (one world
transforming).*
- **Purpose:** *"Every room is two rooms."* Prove it: one room, three lights. Scroll dims
  the room from daylight to lamplight to candlelight — the visitor's thumb is the dimmer.
- **Layout:** One pinned section (~2 screens). A single room photographed **three times**
  (identical framing, three exposures: daylight / lamplight / candlelight) stacked and
  crossfaded by scroll progress. A Syne time-stamp rail on the side crossfades with them:
  `14:00 · DAYLIGHT` → `19:00 · LAMPLIGHT` → `22:00 · CANDLELIGHT`. Over the top, one
  Cormorant line stays constant: *"Every room is two rooms."* Beneath (after unpin):
  one Hanken paragraph — the shape of the fixture matters more than its watts; we sell
  the shape of light.
- **Motion:** Scrubbed opacity crossfade (3 layers), scrub 1.2, one pin (the page's only).
  Time-stamp labels crossfade at the thirds. Constant headline never moves — the room
  changes around the words.
- **Mobile:** No pin. Three stacked frames with the time-stamp captions (`14:00 / 19:00 / 22:00`),
  each full-width. The dimmer becomes a *sequence* — same story, no scroll-jacking.
- **A11y:** All three exposures in DOM; captions are real text. Reduced motion: three
  stacked frames, no crossfade, no pin.
- **Data/asset note (needs user):** this section **requires three matched-exposure photos
  of the same room**. If unavailable: alternative is one photo with CSS filter simulation
  (warmth/brightness layering) — visually weaker; decide in §9.

### S4 — The Fixtures (pieces, specs as glow) — *new*
*Stolen from: Scout Motors (specs as story) + AirPods (spec as poetry).*
- **Purpose:** The range in full — but specs presented as *glow*, never as a table.
- **Layout:** Four editorial rows (alternating image/text desktop, stacked mobile):
  1. *The Pendant* — `2700K` — "Warm as late sun. Hung low over tables."
  2. *The Chandelier* — `12 ARMS` — "A constellation you can dim."
  3. *The Floor Lamp* — `HEIGHT 168CM` — "A pool of light that follows the chair."
  4. *The Table Lamp* — `OPAL GLASS` — "Small suns for shelves and bedside tables."
  Each row: product image (lit crop — this section is *lit*, the point made), Cormorant name,
  Syne spec, one Hanken sentence, enquiry link (`Enquire →` → `/contact/`).
- **Motion:** Rows emerge from darkness (opacity + brightness 0→1, 1.2s) — not slides.
  **Hidden gesture:** hovering a row *pulses its glow* (soft radial gradient breathing once,
  1.5s). Fine-pointer only.
- **Mobile:** Stacked rows. No hover; tap does nothing — content complete.
- **A11y:** Spec values are real text with units (`2700 kelvin`). Rows are `<article>`s.
- **Data:** Fixture rows reference `pieces.js` entries (`type`, `kelvin`/`arms`/`height`,
  `story`, `image`).

### S5 — Provenance (blown · turned · wired · lit) — *new, narrative*
*Stolen from: Resn / Getty (history as scroll story).*
- **Purpose:** The quiet proof — light is made by hand like everything else here.
- **Layout:** Four numbered beats (Syne `01–04`), each: Cormorant title + one Hanken sentence:
  1. *Blown* — "Glass blown by hand — no two orbs identical."
  2. *Turned* — "Brass turned and brushed until it glows without light."
  3. *Wired* — "Wired safe, dimmable, built for decades of evenings."
  4. *Lit* — "Switched on in the workshop before it ships. It has already been someone's evening."
- **Motion:** Beats fade up from darkness (opacity 0→1 + slight brightness, 1.0s, 0.2s
  stagger). A copper hairline draws down the side (scroll-linked scaleY) — the filament.
- **Mobile:** Stacked; hairline becomes a top progress line. No pin.
- **A11y:** Ordered list semantics. Hairline decorative.

### S6 — Enquire (light your rooms) — *new, single CTA*
*Stolen from: Scout Motors (unified journey ends in action).*
- **Purpose:** One warm action — and the one moment the CTA band is genuinely bright.
- **Layout:** Off-white band — after the dark page, this band is *blinding* by design
  (the lights come on at the end of the walk). Cormorant: *"Light your rooms."*
  One Hanken line (made-to-order, dimmer compatibility, electrician referral in Owerri) +
  primary link → `/contact/` (`Start an enquiry →`). Secondary text link → `/gallery/showroom/`
  (`Or see them glow in person →`).
- **Motion:** Masked reveal on enter. Nothing else — the brightness is the effect.
- **Mobile:** Stacked, primary link full-width.

### S7 — Next Room (the plan continues) — *new*
- **Purpose:** The house continues.
- **Layout:** Three room links as quiet editorial rows (Syne `02.05 · DECOR →`, etc.):
  Decor, Living Room, Dining. Whole row is a link. Hover: copper name + arrow slides.
- **Motion:** Fade-up stagger on enter. Hover 0.36s.
- **Mobile:** Same rows, 56px+ targets.

### S8 — The Front Door (Footer) — *shared*
- Same footer as the other rooms. No page-specific footer.

---

## 3. Motion choreography (Lighting only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked reveal lit by the lamp | 1.2s, `ease-out` |
| Vignette / fixtures | Radial mask follows cursor; ignition states | User-paced; ignition 0.8s |
| Dimmer | Scrubbed 3-layer opacity crossfade | Scroll-linked, scrub 1.2, ONE pin |
| Fixture rows | Emerge (opacity + brightness) | 1.2s, sequential |
| Provenance | Fade-up from darkness + hairline scaleY | 1.0s, stagger 0.2s |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | **Reveal mask** (radius 360px on this page) | Lerp follow, 0.4s opacity |

**Pacing law:** reveals are 1.2s and soft (opacity/glow), never hard slides. The page
emerges; it never snaps.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — **the dark-room mask is
disabled entirely under reduced motion; everything renders fully lit**. Scoped
`gsap.context()` + `pagehide` teardown; Lenis sync unchanged. Pin releases on mobile.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S3 constant line / S6). 1.05 / −0.025em.
- **Time-stamps / specs / fixture labels / counter:** Syne, uppercase, 0.16em, silver.
  Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S5 + S7 on black `#0D0D0F` — the truest black page in the house.
  S6 (Enquire) on off-white `#F7F3EE` — deliberately blinding after the dark walk.
  Copper `#E8A07A` = hairlines, lit states, focus, lamp. **Amber `#F2B66D` gets its one
  real job here** — inside the glow gradient itself (light is amber). Silver `#B9B9C4`
  secondary text. Nothing else gets colour.
- **Images:** Dark-room fixtures near-invisible until lit (CSS brightness/opacity). Dimmer
  exposures are colour (they *are* light). S4 fixture rows are the lit crops.

## 5. Responsive behaviour

- **≥1024px:** Lamp-mask reveal (360px radius). Dark Room = hover-ignition wall.
  Dimmer pinned crossfade.
- **640–1023px:** Lamp-mask present but radius 280px. Wall zones ignite on scroll.
  Dimmer pin shortened (~1.2 screens).
- **<640px:** **No cursor mask.** Drifting ambient glow (CSS, 12s) reveals the wall;
  fixtures ignite on scroll-into-view. Dimmer = 3 stacked frames. Lamp cursor off.
  All links 56px+.
- **Touch:** Ignition via scroll (IntersectionObserver), never hover. Content complete.

## 6. Performance budget

- LCP: S1 headline (text) — the vignette is masked/dark and non-blocking.
- Dimmer: 3 matched-exposure images — lazy-load 2nd and 3rd; preload none (they're below fold).
- Dark Room: 5 fixtures × (dark + lit) = 10 images max — use `picture`/AVIF, dark variants
  can be CSS-dimmed versions of the lit file (one download per fixture where possible).
- No video, no 3D. JS: GSAP + Lenis + page code only. Mask = CSS `mask-image` with a
  pointer-driven custom property (`--lamp-x/--lamp-y`), rAF-throttled. 60fps or it doesn't ship.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/pieces.js` (from 03) — add 5 lighting fixtures (`room: 'lighting'`:
       `name`, `type`, `material`, `kelvin`/spec, `provenance`, `image`, `litImage`).
2. [ ] Extend the lamp cursor: `--lamp-x/--lamp-y` custom properties + reveal-mask mode
       (larger radius), scoped to the Lighting page only. Reuse `custom-cursor.js` core.
3. [ ] New `src/components/lighting/threshold.js` — S1 (headline + dark vignette + hint).
4. [ ] New `src/components/lighting/dark-room.js` — S2 (ignition wall, counter, final line).
5. [ ] New `src/components/lighting/dimmer.js` — S3 (pinned 3-exposure crossfade + time rail).
6. [ ] New `src/components/lighting/fixtures.js` — S4 (emerge rows + glow pulse gesture).
7. [ ] New `src/components/lighting/provenance.js` — S5 (4 beats + filament hairline).
8. [ ] New `src/components/lighting/enquire.js` — S6 (off-white "lights on" CTA band).
9. [ ] New `src/components/lighting/next-room.js` — S7 (3 room rows).
10. [ ] `src/pages/collections/lighting/index.js` — mount S1–S7 in order; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. MatchMedia for pin/mask.
11. [ ] Overlay current-state marker for Lighting sub-link (S0 refinement).
12. [ ] `prefers-reduced-motion` + no-hover passes — everything fully lit, no mask, no pin.
13. [ ] Mobile pass — drifting glow, scroll-ignition, stacked dimmer, 56px targets.
14. [ ] `npm run build` — verify `dist/collections/lighting/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor with a mouse can ignite all 5 fixtures and sees the counter reach `05 / 05 LIT`.
- [ ] Ignition is irreversible — lit fixtures stay lit while scrolling back up.
- [ ] Keyboard/touch users get every fixture ignited by scroll; no content is ever unreachable.
- [ ] Dimmer: three exposures crossfade cleanly; time-stamps match (`14:00 / 19:00 / 22:00`).
- [ ] Reduced motion: page is fully lit from the start — zero darkness, zero mask. Content complete.
- [ ] The page is measurably the darkest page on the site, and S6 the brightest moment.
- [ ] No colour outside the locked palette (amber lives only inside the glow). No font outside the trio.
- [ ] Mask follows cursor with no jank (rAF-throttled custom properties). 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"The room after dark."* or rewrite? (Alternate: *"Every room is two rooms."*)
2. **The five fixtures** — real products (names, kelvin, materials)? Or illustrative?
3. **Dimmer assets** — can you shoot three matched exposures of one room (daylight / lamplight / candlelight)? If not: approve the CSS-filter fallback (weaker) or cut the section?
4. **Ignition mechanic** — "light once, stays lit" (recommended) or "only lit while hovered"?
5. **Glow radius/strength** — design call: 360px reveal radius on desktop OK, or subtler/bolder?
6. **Enquiry destination** — `/contact/` with prefilled fixture context (recommended) or plain link?

---

*Previous: [05 — Accent Chairs](./05-accent-chairs.md) · Next: **07 — Decor ("The Vignette Shelf")**. Say "next" to plan it.*
