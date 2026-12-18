# 11 — Showroom (`/gallery/showroom/`) — "Open House"

> **Page job (one sentence):** Turn the visit into a ritual — an arrival story that makes
> walking into the showroom feel like being expected, with every practical fact the visitor
> needs presented as a beautiful visitor's card.
>
> **Concept:** The page is a **housewarming invitation**. Not a "location page" — an arrival:
> what happens when you come, what you'll see, and a **visitor card** (address, hours, phone,
> directions) designed like a foil-stamped invitation card lying on black. Stolen from:
> Michelin-restaurant / hospitality visit pages (arrival as ritual — the meal begins at the
> door), museum visit pages (practical info done beautifully), hotel suite pages (the room
> you're about to enter), invitation/stationery design (outside-the-box: the info card as a
> physical object with a copper foil edge), Iventions (spotlit walkthrough energy).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE ARRIVAL ──► ON DISPLAY ──► THE VISITOR CARD ──► BOOK A VISIT
(intro)         (what happens     (what you'll see      (address · hours ·    (the door
                 when you come)    and touch)            phone · directions)    opens)
```

Pacing rule: **welcoming, warm, practical.** The page is the house's front door — it should
feel like a person opening it, not a listing. Durations 1.0s; the card gets the page's one
signature interaction.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: GALLERY group shows "YOU ARE HERE"; Showroom marked current.

### S1 — Threshold (intro) — *new*
*Stolen from: hospitality thresholds (the welcome line) + Siena (editorial).*
- **Purpose:** The invitation line. Practical truth in the first screen (hours + city).
- **Layout:** Syne coordinate (`06 · SHOWROOM · OPEN HOUSE`), Cormorant headline
  *"The door is open."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Our showroom in Owerri is a house, not a warehouse. Come sit in the sofas, switch on
  > the lamps, run your hand along the brass. Nothing is behind glass."*
  Beneath the paragraph: a quiet practical strip (Syne): `OWERRI · MON–SAT · 9AM–6PM ·
  WALK IN OR BOOK` (real hours are an open decision).
- **Motion:** Headline masked line-reveal (1.0s); practical strip fades up (0.6s). Lamp cursor on.
- **Mobile:** Headline + paragraph + strip (wraps 2×2). No pin.
- **A11y:** Headline is the page `<h1>`. Strip is real text.
- **Copy lock:** Headline *"The door is open."* — approve or rewrite (see §9).
  (Note: Home's invitation says *"Come and sit in it."* — this headline is its doorway,
  not its repeat.)

### S2 — The Arrival (what happens when you come) — *new*
*Stolen from: Michelin/hospitality arrival narratives (the visit as sequence).*
- **Purpose:** Kill the intimidation of "visiting a luxury showroom". Three beats, warm copy.
- **Layout:** Three editorial rows (alternating image/text desktop, stacked mobile):
  1. *Arrive* — "Park at the gate. The lamp comes on at the door." (threshold image)
  2. *Sit* — "Sit in anything. Stay as long as you like. The room decides, not the salesman." (seating image)
  3. *Talk* — "Tell us about your space — or tell us nothing, and just enjoy the light." (conversation image)
  Each row: image (grayscale→color on enter), Syne beat label (`01 · ARRIVE`), Cormorant
  title, Hanken copy.
- **Motion:** Rows reveal clip-path + grayscale→color (1.0s), sequential holds. Hidden
  gesture: hovering a row warms the image (scale 1.04). Fine-pointer only.
- **Mobile:** Stacked rows. No hover.
- **A11y:** Rows are `<article>`s. No hover dependency.

### S3 — On Display (what you'll see and touch) — *new*
*Stolen from: hotel "the suite" pages (what's inside) + the house's own plan.*
- **Purpose:** Preview the floor — and hand off to the room pages so the visit starts online.
- **Layout:** A compact plan recap (sibling to About S5, tighter): Syne room links
  (`LIVING · DINING · CHAIRS · LIGHTING · DECOR`) each with a one-line "on display now"
  note (e.g. `LIVING · 3 SOFA SETUPS · THE OWERRI SOFA`). One Hanken line: the floor changes
  with the seasons; ask what's new. Plus a small note: custom orders can be seen in
  progress at the workshop on request.
- **Motion:** Links fade-up stagger 0.08s. Hover 0.36s.
- **Mobile:** Stacked link rows, 56px+ targets.
- **A11y:** Real list. Notes real text.

### S4 — The Visitor Card (address · hours · phone · directions) — *new, the signature*
*Stolen from: invitation/stationery design (the card as object) + museum visit info pages.*
- **Purpose:** All practical facts, in one beautiful object — the thing people actually came
  for, treated like the page's jewellery.
- **Layout:** A **visitor card** centred on black — an off-white card (max-width ~640px)
  with a copper foil edge (2px copper hairline + subtle inner rule), like an invitation:
  - Header: Syne `YANKEE FURNITURES & DESIGN LTD` + Cormorant *"You are expected."*
  - Body grid (Syne labels + Hanken values): `ADDRESS · [real Owerri address]` ·
    `HOURS · MON–SAT 9:00–18:00` · `PHONE · [real]` · `WHATSAPP · [real]` ·
    `EMAIL · [real]` · `LANDMARK · [real direction note]`
  - Footer of the card: two links — `Get directions →` (Google Maps link) and
    `Save the details →` (tel:/mailto: are already inline; this can be a vCard or copy-
    address button).
  - **Interaction (the one signature move):** on hover (fine-pointer), the card lifts
    (translateY −6px + shadow deepen + the copper edge brightens) — a physical card being
    picked up. On tap (touch): the same lift state persists briefly + the copy-address
    button confirms (`ADDRESS COPIED` in Syne for 2s).
- **Motion:** Card fades up (0.8s) on enter; lift 0.36s. Copper edge breathes subtly
  (2s loop, opacity 0.7→1) — the foil catches the light.
- **Mobile:** Card full-width (minus margins), grid stacks 2-col. Copy button 56px+.
- **A11y:** Card is an `<article>`; the details are a `<dl>`. Copy button has
  `aria-live` confirmation. All values are real text (tel:/mailto: links). Reduced motion:
  no lift, no breathing edge — card is static but complete.
- **Data (needs user):** real address, hours, phone, WhatsApp, email, landmark, maps URL —
  must be seeded from `src/data/site-config.js` (extend it; one source of truth).

### S5 — Book a Visit (the door opens) — *new, single CTA*
- **Layout:** Off-white band. Cormorant: *"Book a visit — or just walk in."* One Hanken
  line (booking helps us prepare the room you're curious about; walk-ins welcome) + primary
  link → `/contact/` (`Book a visit →`, prefilled `intent=visit`). Secondary text link
  → `/gallery/` (`Or browse the contact sheet →`).
- **Motion:** Masked reveal on enter.

### S6 — The Front Door (Footer) — *shared*

---

## 3. Motion choreography (Showroom only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Arrival rows | Clip-path (§3.1) + grayscale→color (§3.10) | 1.0s, sequential holds |
| Plan links | Fade-up stagger | 0.6s, stagger 0.08s |
| Visitor card | Fade-up + lift on hover | 0.8s / 0.36s |
| Copper edge | Breathing opacity loop | 2s ease-in-out |
| Book / Footer CTAs | Masked reveal | 1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** welcoming — sequential, warm, one signature (the card). No fast staggers.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — static card, no breathing
edge. Scoped `gsap.context()` + `pagehide` teardown. No pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S5), card header `clamp(1.75rem, 3vw, 2.25rem)`.
  1.05 / −0.025em.
- **Practical strip / card labels / beat labels:** Syne, uppercase, 0.16em, silver.
  Copper when lit/active.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S4 on black `#0D0D0F`; **the visitor card is off-white `#F7F3EE`** (the
  invitation lies on the table); S5 on off-white. Copper `#E8A07A` = card foil edge,
  hairlines, lit states, focus, lamp. Amber `#F2B66D` in the lamp gradient. Silver
  `#B9B9C4` secondary. Nothing else gets colour.
- **Images:** Arrival rows grayscale→color on enter. Card is pure typography (no image) —
  it's the one object on the page.

## 5. Responsive behaviour

- **≥1024px:** Alternating rows; card centred with hover lift.
- **640–1023px:** Rows stack; card full-width minus margins.
- **<640px:** All stacked; card 2-col detail grid; copy button 56px+; lamp cursor off.
- **Touch:** Tap = card lift persists briefly + copy confirmation. Content complete.

## 6. Performance budget

- LCP: S1 headline (text) + practical strip. Card is typography (near-zero cost).
- 3 arrival images — lazy, AVIF/WebP. Maps = link out (no embed iframe on load; optional
  click-to-load embed behind `Get directions`).
- No video, no 3D, no pins. JS: GSAP + Lenis + page code. 60fps.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/site-config.js` — real contact block: `address`, `hours`, `phone`,
       `whatsapp`, `email`, `landmark`, `mapsUrl`. (Required before S4 ships.)
2. [ ] New `src/components/showroom/threshold.js` — S1 (headline + practical strip).
3. [ ] New `src/components/showroom/arrival.js` — S2 (3 arrival rows).
4. [ ] New `src/components/showroom/on-display.js` — S3 (plan recap + display notes).
5. [ ] New `src/components/showroom/visitor-card.js` — S4 (card, lift, copy-address,
       breathing foil edge, `<dl>` semantics).
6. [ ] New `src/components/showroom/book.js` — S5 (off-white CTA, prefilled intent=visit).
7. [ ] `src/pages/gallery/showroom/index.js` — mount S1–S5; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. Overlay current marker.
8. [ ] `prefers-reduced-motion` pass — static card, complete content.
9. [ ] Mobile pass — stacked rows, card grid, copy button, 56px targets.
10. [ ] `npm run build` — verify `dist/gallery/showroom/index.html` + assets.

## 8. Acceptance criteria

- [ ] Address, hours, phone, WhatsApp, email are real, correct, and clickable (tel:/mailto:).
- [ ] `Get directions` opens the right map location.
- [ ] The card reads as an invitation object (foil edge, lift) — not a contact table.
- [ ] Every link lands on real pages (Contact prefilled, Gallery). No dead links.
- [ ] Reduced motion: static card, complete content.
- [ ] The page removes intimidation (Arrival beats) before it asks for a booking.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"The door is open."* or rewrite?
2. **Real details** — actual address, hours, phone, WhatsApp, email, landmark? (Required for S4.)
3. **Walk-in policy** — walk-ins welcome (as written), or appointment-only? Affects S1 strip + S5 copy.
4. **Arrival beats** — approve Arrive/Sit/Talk copy?
5. **Maps** — link-out only (recommended), or click-to-load embed?
6. **Enquiry destination** — `/contact/` with prefilled `intent=visit` (recommended) or plain link?

---

*Previous: [10 — Gallery](./10-gallery.md) · Next: **12 — Completed Projects ("The Residents")**.*
