# 07 — Decor (`/collections/decor/`) — "The Vignette Shelf"

> **Page job (one sentence):** Present the smallest objects in the house like museum
> specimens in a cabinet of curiosities — then show them finishing real rooms, so the
> visitor sees how small things compose whole spaces.
>
> **Concept:** The page is a **Wunderkammer** — a cabinet of curiosities. Decor pieces
> (vases, trays, mirrors, candle holders, sculptures, bowls) live in a wall of niches;
> the lamp cursor lights one niche at a time and a museum label slides up. Then the
> vignettes: the same objects staged in real rooms with hotspots — shop-the-look, but
> the "look" hands off to the room pages. Stolen from: museum/Wunderkammer object sites
> (specimen-in-niche presentation), Cartier (macro object storytelling, hidden gestures),
> Yabu Pushelberg (collage hover-reveal, shop-the-look), jewelry macro sites (specimen
> lighting), Siena (editorial pacing).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE CABINET ──► THE VIGNETTES ──► ENQUIRE
(intro)        (niches + museum   (objects in rooms,   (finish the
                labels, lamp lit)  hotspot hand-off)     room)
```

Pacing rule: **precious and close.** The camera is at its closest on this page — macro
durations 0.9–1.2s, tiny movements, everything unhurried. Small things deserve slow eyes.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: COLLECTIONS shows "YOU ARE HERE"; Decor sub-link marked current.

### S1 — Threshold (intro) — *new*
*Stolen from: museum threshold intros + Siena (editorial).*
- **Purpose:** Set the premise: small things are not afterthoughts.
- **Layout:** Syne coordinate (`02.05 · DECOR · THE VIGNETTE SHELF`), Cormorant
  headline *"Small things. Whole rooms."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Vases, trays, mirrors and lights — the objects that finish a room. Chosen the way
  > we choose everything: by hand, by material, by the way they hold the light."*
  Below: the top edge of the cabinet (first row of niches peeking in, inviting the scroll).
- **Motion:** Headline masked line-reveal (1.0s). Cabinet edge fades up (0.8s). Lamp cursor on.
- **Mobile:** Headline + paragraph; cabinet edge below. No pin.
- **A11y:** Headline is the page `<h1>`.
- **Copy lock:** Headline *"Small things. Whole rooms."* — approve or rewrite (see §9).

### S2 — The Cabinet (niches + museum labels) — *new, the signature*
*Stolen from: Wunderkammer/museum object sites + Cartier (macro, specimen lighting).*
- **Purpose:** Each object gets the reverence of a museum specimen. The visitor browses a
  cabinet, not a catalogue.
- **Layout (desktop):** A wall of **niches** — an irregular grid (CSS grid with varied
  spans: tall, wide, square) of ~9 objects, each in its own hairline-framed niche on black.
  Objects sit in grayscale/dim by default. The lamp cursor lights the hovered niche
  (warmth + colour + a soft glow). On hover: a **museum label** slides up inside the niche
  (Syne `SPECIMEN 03 · BRUSHED BRASS` + Cormorant name *"The Orbit Tray"* + one quiet
  Hanken line). Click/tap: the object **pulls forward** (scale 1.12 + full colour + the
  label expands with `material · year` provenance + enquiry link). Click again to return.
- **Ignition discipline (borrowed from Lighting):** objects the visitor has lit *stay lit*
  (slightly — a warm tint) while scrolling — the cabinet remembers where the light has been.
- **Motion:** Niche light-in 0.8s; label slide 0.5s; pull-forward 0.9s (scale + brightness).
  No staggers — the visitor paces the cabinet themselves.
- **Mobile:** Cabinet becomes a 2-column mosaic (varied row heights). Labels always visible
  (no hover). Tap = pull-forward inline (accordion, not modal). No lamp; scroll-into-view
  lights each niche once.
- **A11y:** Objects are a real `<ul>`; labels are real text in the DOM. Pull-forward is a
  button (`aria-expanded`). Reduced motion: all niches lit, labels visible, no scale.
- **Data:** Objects in `src/data/pieces.js` (`room: 'decor'`: `name`, `type`, `material`,
  `specimen` (label no.), `label` (museum line), `provenance`, `image`).

### S3 — The Vignettes (objects in rooms, hotspot hand-off) — *new*
*Stolen from: Yabu Pushelberg (collage hover-reveal, shop-the-look) + editorial styling pages.*
- **Purpose:** The point of decor is the room it finishes. Three staged vignettes show the
  objects *composing* a space — and hand the visitor to that room's page. This is the PIECE
  → PLACE hand-off made physical (and the reverse: each hotspot can lead to the object).
- **Layout:** Three full-bleed vignettes (living corner / dining sideboard / bedroom shelf),
  each with 2–3 **hotspots** (small copper rings on the objects). Hover a hotspot (fine-pointer):
  a label card appears (Cormorant object name + Syne `IN THE LIVING ROOM →` link to the room
  page + `THE ORBIT TRAY →` link to the enquiry for that object). Below each vignette: one
  Cormorant styling line (*"A tray, a bowl, and the light does the rest."*) + one Hanken sentence.
- **Motion:** Vignette enters clip-path (§3.1, 1.0s). Hotspot rings breathe subtly (2s loop).
  Label cards fade+lift 0.4s. Hidden gesture: hovering the vignette (not a hotspot) gently
  shifts the image focal point (scale 1.03) — the room leans in.
- **Mobile:** Hotspots become tappable numbered dots (`1 2 3`) with the label cards appearing
  below the image on tap. Whole vignette also links to the room page.
- **A11y:** Hotspots are buttons with descriptive labels (`The Orbit Tray on the sideboard`).
  Label cards are real text. No hover dependency.
- **Data:** Vignettes reference objects by id + target room (`living-room`, `dining`).

### S4 — Enquire (finish the room) — *new, single CTA*
*Stolen from: Scout Motors (unified journey ends in action).*
- **Purpose:** One warm action.
- **Layout:** Off-white band (the page's light room). Cormorant: *"Finish the room."*
  One Hanken line (small pieces ship fast; combine with a room order) + primary link
  → `/contact/` (`Start an enquiry →`). Secondary text link → `/gallery/showroom/`
  (`Or hold them in your hands →`).
- **Motion:** Masked reveal on enter. Nothing else.
- **Mobile:** Stacked, primary link full-width.

### S5 — Next Room (the plan continues) — *new*
- **Layout:** Three room links as quiet editorial rows (Syne `02.04 · LIGHTING →`, etc.):
  Lighting, Interior Design, Gallery. Whole row is a link. Hover: copper name + arrow slides.
- **Motion:** Fade-up stagger on enter. Hover 0.36s. Mobile: 56px+ targets.

### S6 — The Front Door (Footer) — *shared*
- Same footer as the other rooms. No page-specific footer.

---

## 3. Motion choreography (Decor only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Niche lighting | Opacity + brightness (from Lighting's emerge language) | 0.8s |
| Museum labels | Slide-up + fade | 0.5s |
| Pull-forward | Scale + brightness + label expand | 0.9s |
| Vignettes | Clip-path (§3.1) + focal lean-in | 1.0s |
| Hotspot cards | Fade + lift | 0.4s |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** precious, close, unhurried — 0.9–1.2s minimums; no fast staggers.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — all niches lit, all labels
visible, no scale. Scoped `gsap.context()` + `pagehide` teardown. No pins on this page.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(1.75rem, 3vw, 2.5rem)` (styling lines / labels). 1.05 / −0.025em.
- **Specimen numbers / materials / hotspot labels:** Syne, uppercase, 0.16em, silver.
  Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S3 + S5 on black `#0D0D0F`; S4 (Enquire) on off-white `#F7F3EE`.
  Copper `#E8A07A` = hairlines, lit states, hotspot rings, focus, lamp. Amber `#F2B66D`
  inside the lamp gradient. Silver `#B9B9C4` secondary text. Nothing else gets colour.
- **Images:** Niche objects grayscale/dim by default → warm colour when lit (the specimen
  language). Vignettes are colour from entry (the rooms are already finished).

## 5. Responsive behaviour

- **≥1024px:** Full cabinet wall (irregular grid). Hover labels + pull-forward. Hotspots hover.
- **640–1023px:** Cabinet 3-col mosaic; labels visible; tap pull-forward. Hotspots tap.
- **<640px:** 2-col mosaic, labels always visible, tap = inline accordion. Hotspots = numbered
  dots + cards below. Lamp cursor off. All links 56px+.
- **Touch:** No hover; every hover affordance has a tap equivalent. Content complete.

## 6. Performance budget

- LCP: S1 headline (text). Cabinet objects lazy (`loading="lazy"`, `decoding="async"`).
- ~9 objects + 3 vignettes — AVIF/WebP, `picture` for macro crops where needed.
- No video, no 3D, no pins. JS: GSAP + Lenis + page code only. 60fps throughout.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/pieces.js` (from 03) — add ~9 decor objects (`room: 'decor'`:
       `name`, `type`, `material`, `specimen`, `label`, `provenance`, `image`) + 3 vignette
       definitions (objects + target room + styling line).
2. [ ] New `src/components/decor/threshold.js` — S1 (headline + cabinet edge).
3. [ ] New `src/components/decor/cabinet.js` — S2 (niche wall, lamp lighting, labels,
       pull-forward, "lit stays lit" memory).
4. [ ] New `src/components/decor/vignettes.js` — S3 (hotspots + label cards + hand-off links).
5. [ ] New `src/components/decor/enquire.js` — S4 (off-white CTA band).
6. [ ] New `src/components/decor/next-room.js` — S5 (3 room rows).
7. [ ] `src/pages/collections/decor/index.js` — mount S1–S5 in order; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order.
8. [ ] Overlay current-state marker for Decor sub-link (S0 refinement).
9. [ ] `prefers-reduced-motion` pass — everything lit + labelled, no scale.
10. [ ] Mobile pass — mosaic, inline accordion, numbered hotspot dots, 56px targets.
11. [ ] `npm run build` — verify `dist/collections/decor/index.html` + assets.

## 8. Acceptance criteria

- [ ] The cabinet reads as a cabinet of curiosities — irregular niches, museum labels,
      specimen lighting — not a product grid.
- [ ] Every object is reachable and its label readable with keyboard only; pull-forward
      toggles with `aria-expanded`.
- [ ] Hotspot hand-off links land on the correct room pages and enquiries. No dead links.
- [ ] Reduced motion: all lit + labelled; content complete.
- [ ] Page feels closest/most precious of the PIECE rooms (macro pacing).
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Small things. Whole rooms."* or rewrite?
2. **The specimens** — real decor products (names, materials)? Or illustrative?
3. **Museum-label voice** — keep the dry museum tone (`SPECIMEN 03 · BRUSHED BRASS`), or warmer?
4. **Vignettes** — real styled room photos with objects, or curated interiors for now?
5. **Pull-forward** — inline expand (recommended) or a true modal lightbox?
6. **Enquiry destination** — `/contact/` with prefilled object context (recommended) or plain link?

---

*Previous: [06 — Lighting](./06-lighting.md) · Next: **08 — Interior Design ("The Invitation")**.*
