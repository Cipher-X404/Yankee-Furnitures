# 08 — Interior Design (`/collections/interior-design/`) — "The Invitation"

> **Page job (one sentence):** Present the PLACE side of the house — whole-room commissions —
> as an invitation to collaborate, told through annotated drawings, a transparent process,
> and proof that leads to the residents.
>
> **Concept:** The service page reads like an **architect's working drawing** — images with
> living annotation callouts (copper pointer lines, Syne margin notes: `NATURAL LIGHT, 4PM`,
> `PLINTH DETAIL`), process chapters like drawing sheets, and honest scope copy. The visitor
> isn't sold to; they're invited into the drawing. This is the PLACE pillar's home — every
> PIECE page should hand off here at least once. Stolen from: architecture studio monograph
> sites (process-as-story, drawing culture — Thomas Heatherwick Studio / Zaha Hadid
> Architects), editorial annotated-diagram pages (surveyor's red-pencil aesthetic),
> Scout Motors (radical transparency on scope), Siena (photo storytelling), Resn (narrative).

---

## 1. The journey (5 beats)

```
THRESHOLD ──► THE PROCESS ──► THE ANNOTATIONS ──► THE PROOF ──► THE CONVERSATION ──► ENQUIRE
(intro)         (5 drawing      (images with        (residency      (how it           (begin the
                 sheets)         living callouts)     excerpts)       starts)           drawing)
```

Pacing rule: **considered, like a drawing being made.** Lines draw in, notes appear where
the hand would write them. Nothing rushes; the process is the reassurance.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: COLLECTIONS shows "YOU ARE HERE"; Interior Design marked current
  as the PLACE room.

### S1 — Threshold (intro) — *new*
*Stolen from: architecture studio home intros (a statement + a drawing).*
- **Purpose:** Frame the service as an invitation, not a pitch.
- **Layout:** Syne coordinate (`03 · INTERIOR DESIGN · THE INVITATION`), Cormorant headline
  *"Rooms drawn around your life."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Whole rooms, from the first sketch to the last lamp. We visit, we listen, we draw —
  > then we make and place every piece ourselves. One team, one house, start to finish."*
  Below: a faint plan-drawing watermark (the same SVG plan language as Collections S1,
  low-opacity, a quarter of it visible at the fold — the drawing begins).
- **Motion:** Headline masked line-reveal (1.0s); plan watermark draws its first lines on
  scroll-into (stroke-dashoffset, 1.2s).
- **Mobile:** Headline + paragraph + the watermark fragment. No pin.
- **A11y:** Headline is the page `<h1>`. Watermark decorative (`aria-hidden`).
- **Copy lock:** Headline *"Rooms drawn around your life."* — approve or rewrite (see §9).

### S2 — The Process (five drawing sheets) — *new*
*Stolen from: architecture monograph process chapters + Scout Motors (transparent scope).*
- **Purpose:** The heart of the page. Five steps, each a "drawing sheet" — numbered,
  annotated, honest about what happens and what it takes.
- **Layout:** Five full panels (alternating image/text desktop, stacked mobile). Each panel
  is styled as a drawing sheet: a hairline border, a title block in the corner
  (`SHEET 02 · DRAW · SCALE —`), the step content:
  1. *Listen* — "We visit the space. We measure it. We listen to how you live in it."
  2. *Draw* — "Plans, elevations, materials. The room exists on paper before it exists for real."
  3. *Choose* — "Every piece chosen or made — with you, from the house you've just walked."
  4. *Make* — "Our workshop, our hands. You can visit while it's being made."
  5. *Place* — "We deliver, place, light, and style. We leave when the room feels lived-in."
  Each panel: image (sketch/plan/workshop/room — grayscale→color on enter), Syne sheet label,
  Cormorant step title, Hanken copy, one quiet footnote line (e.g. `TYPICAL: 6–14 WEEKS`).
- **Motion:** Sheet borders draw in (scaleX/scaleY hairlines, 0.8s) then content fades up
  (0.6s, 0.15s stagger within the sheet). Sequential — each sheet completes before the next.
- **Mobile:** Stacked sheets, title block above content. No alternating.
- **A11y:** Sheets are an ordered list (`<ol>` — it *is* a process). Footnotes real text.
- **Data:** Process data inline in the component (5 steps; no CMS needed).

### S3 — The Annotations (images with living callouts) — *new, the signature*
*Stolen from: annotated architectural drawings (red-pencil margin notes) + editorial
diagram pages. This is the page's outside-the-box moment.*
- **Purpose:** Show the *way we see rooms*. Two full-bleed room images carry living
  annotation callouts — the visitor watches the drawing thinking happen over a photograph.
- **Layout:** Two full-bleed project images (16:9), each with 3–4 **annotations**: copper
  pointer hairlines that draw from a label to a point on the image, labels in Syne
  (`NATURAL LIGHT, 4PM · HARNESS IT`, `PLINTH DETAIL · 12MM SHADOW GAP`,
  `BRASS, CONTINUOUS · NO JOINS`, `SEAT HEIGHT · SET FOR CONVERSATION`). Labels fade in
  as their pointer completes.
- **Motion:** On scroll-into, pointers draw sequentially (stroke-dashoffset, 0.6s each,
  0.25s stagger) — the annotation is *written* in front of the visitor. **Hidden gesture:**
  hovering a label expands it with one Hanken margin-note sentence (0.4s). Fine-pointer only.
- **Mobile:** Pointers draw on scroll-into; labels stack below the image as a numbered
  legend (`1 · NATURAL LIGHT, 4PM`), tappable to highlight their point (copper dot pulses).
- **A11y:** Annotations are a real list below the image (legend = source of truth; pointers
  decorative `aria-hidden`). Reduced motion: pointers fully drawn, labels visible, no draws.
- **Data:** Annotations in the component data (image + [{label, note, x, y}]).

### S4 — The Proof (residency excerpts) — *new*
*Stolen from: testimonial-driven award sites + the house's own Residents page.*
- **Purpose:** Trust, borrowed from real residents. Two excerpts that hand off to the
  Completed Projects page (12) — the deeper proof lives there.
- **Layout:** Two quiet rows, each: a client voice line (Cormorant italic — the voice motif:
  the chairs speak, the makers speak, the residents speak), Syne attribution
  (`RESIDENCY 02 · THE OKAFORS · OWERRI · 2024`), one small in-situ image, and a link
  `Read the residency →` → `/gallery/completed-projects/`.
- **Motion:** Fade-up on enter (0.8s). No gesture.
- **Mobile:** Stacked, attribution under the quote.

### S5 — The Conversation (how it starts) — *new*
- **Purpose:** Remove the fear of the first step. Three honest steps.
- **Layout:** Three numbered steps (Syne `01–03`), horizontal on desktop, stacked mobile:
  1. *A call* — "Tell us about the space. No cost, no pressure."
  2. *A visit* — "We come to you (Owerri and beyond) and measure what's there."
  3. *A proposal* — "A drawing, a mood, a number. Yours to keep either way."
  Beneath: one Hanken scope line — where we work, typical timelines, what's included.
- **Motion:** Fade-up stagger (0.15s). Nothing else.
- **A11y:** Real list semantics.

### S6 — Enquire (begin the drawing) — *new, single CTA*
- **Layout:** Off-white band (the page's light room — this page is the house's brightest
  PIECE/PLACE counterpart to Lighting's darkness). Cormorant: *"Begin the drawing."*
  One Hanken line + primary link → `/contact/` (`Start the conversation →`, prefilled
  `intent=room`). Secondary text link → `/gallery/completed-projects/`
  (`Or walk through finished rooms first →`).
- **Motion:** Masked reveal on enter.

### S7 — Next Room (the plan continues) — *new*
- **Layout:** Three rows (Syne): Completed Projects, About, Gallery. Whole row is a link.
  Hover: copper name + arrow slides. Fade-up stagger. Mobile 56px+.

### S8 — The Front Door (Footer) — *shared*

---

## 3. Motion choreography (Interior Design only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Plan watermark | stroke-dashoffset draw | 1.2s |
| Process sheets | Hairline border draw + content fade-up | 0.8s + 0.6s, sheet-sequential |
| Annotation pointers | stroke-dashoffset sequential | 0.6s each, stagger 0.25s |
| Label margin-notes | Fade + expand on hover | 0.4s |
| Proof / Conversation | Fade-up | 0.8s, stagger 0.15s |
| Enquire / Next room | Masked reveal / fade-up | 0.8–1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** considered — drawings draw; nothing slides in cheaply. Sheet-sequential.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — pointers fully drawn,
labels visible. Scoped `gsap.context()` + `pagehide` teardown. No pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S6), step titles `clamp(1.75rem, 3vw, 2.5rem)`.
  1.05 / −0.025em. Quotes in Cormorant *italic*.
- **Sheet labels / annotations / step numbers:** Syne, uppercase, 0.16em, silver.
  Copper when lit. Annotations always copper (they're the pencil).
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S5 + S7 on black `#0D0D0F`; S6 on off-white `#F7F3EE`. Copper `#E8A07A`
  = hairlines, pointers, lit states, focus, lamp. Amber `#F2B66D` in the lamp gradient.
  Silver `#B9B9C4` secondary. Nothing else gets colour. (This page's copper is the *pencil*
  — it draws more than any other page.)
- **Images:** Process + proof images grayscale→color on enter. Annotation images full colour
  (the drawings are about real light).

## 5. Responsive behaviour

- **≥1024px:** Alternating sheets; annotations with drawn pointers over images.
- **640–1023px:** Sheets stack; annotations draw but labels shorten (legend below).
- **<640px:** All stacked; annotation legend numbered below images; tap to highlight.
  Lamp cursor off. All links 56px+.
- **Touch:** Hover margin-notes become tap-to-expand. Content complete.

## 6. Performance budget

- LCP: S1 headline (text) + plan watermark (inline SVG, tiny).
- Images: 2 annotation rooms (16:9) + 5 sheets + 2 proof thumbs — lazy except the first sheet.
- No video, no 3D, no pins. SVGs inline. JS: GSAP + Lenis + page code. 60fps.

## 7. Build checklist (in order)

1. [ ] Data for the page inline in components (process sheets, annotations, proof excerpts) —
       or extend `src/data/` if the user wants CMS-able content later.
2. [ ] New `src/components/interior-design/threshold.js` — S1 (headline + plan watermark draw).
3. [ ] New `src/components/interior-design/process.js` — S2 (5 drawing-sheet panels).
4. [ ] New `src/components/interior-design/annotations.js` — S3 (pointer draw + label
       margin-notes + mobile legend).
5. [ ] New `src/components/interior-design/proof.js` — S4 (2 residency excerpt rows).
6. [ ] New `src/components/interior-design/conversation.js` — S5 (3 steps + scope line).
7. [ ] New `src/components/interior-design/enquire.js` — S6 (off-white CTA, prefilled intent).
8. [ ] New `src/components/interior-design/next-room.js` — S7 (3 rows).
9. [ ] `src/pages/collections/interior-design/index.js` — mount S1–S7; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order.
10. [ ] Overlay current-state marker for Interior Design (S0 refinement, PLACE marker).
11. [ ] `prefers-reduced-motion` pass — pointers drawn, labels visible; content complete.
12. [ ] Mobile pass — stacked sheets, numbered legends, tap margin-notes, 56px targets.
13. [ ] `npm run build` — verify `dist/collections/interior-design/index.html` + assets.

## 8. Acceptance criteria

- [ ] A visitor can restate the 5-step process after one scroll.
- [ ] Annotation pointers draw to the correct points (labels match what they point at).
- [ ] Every link lands on a real page (Completed Projects, Contact, Gallery). No dead links.
- [ ] Reduced motion: annotations complete, no draws — content complete.
- [ ] The page reads as a drawing office, not an agency pitch.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Rooms drawn around your life."* or rewrite?
2. **Process scope** — approve the 5 steps + footnote facts (`TYPICAL: 6–14 WEEKS` etc.), or adjust to your real service?
3. **Annotation images** — real completed-room photos to annotate (recommended), or curated interiors?
4. **Proof excerpts** — real client quotes for the two rows? (They also seed page 12.)
5. **Geography copy** — where do you actually work (Owerri + which states)? Affects the scope line.
6. **Enquiry destination** — `/contact/` with prefilled `intent=room` (recommended) or plain link?

---

*Previous: [07 — Decor](./07-decor.md) · Next: **09 — About ("The Workshop")**.*
