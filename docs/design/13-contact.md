# 13 — Contact (`/contact/`) — "The Front Desk"

> **Page job (one sentence):** End every route in the house at one warm desk — a contact
> page where the form is a *note*, the details are a concierge card, and every enquiry
> link across the site arrives with its context already in hand.
>
> **Concept:** The last room of the house, and the reason all the others exist: the **front
> desk**. The form is not a form — it's a **note left at the desk** (a note card with ruled
> lines, conversational fields, and a submit that says *"Leave the note"*). And the
> house-metaphor payoff: every `Enquire →` link on every page (13 pages of them) lands here
> with context prefilled — the desk already knows what you came about. Stolen from:
> conversational-form award sites (Typeform-style human forms), concierge/hospitality
> contact pages (the person behind the desk), letter/stationery design (outside-the-box:
> the form as a written note on a card), Scout Motors (response promise, radical clarity).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE NOTE ──► THE DETAILS ──► THE MAP ──► (FOOTER)
(intro)         (the form as     (concierge card:   (where the
                 a note card)     phone · WhatsApp)   house stands)
```

Pacing rule: **human and quick.** This page must never feel like paperwork. Everything is
short; the note takes two minutes; the promise of a reply is stated up front.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: CONTACT marked current (top-level, outside COLLECTIONS).

### S1 — Threshold (intro) — *new*
*Stolen from: concierge pages (the welcome + the promise).*
- **Purpose:** Warm welcome + response promise before asking for anything.
- **Layout:** Syne coordinate (`08 · CONTACT · THE FRONT DESK`), Cormorant headline
  *"Leave a note at the desk."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"A piece, a whole room, or just a question — leave a note and we'll reply within one
  > working day. Or call; someone always picks up."*
  The promise (`ONE WORKING DAY`) is Syne-stamped under the paragraph — stated up front,
  not buried.
- **Motion:** Headline masked line-reveal (1.0s); stamp fades up (0.6s). Lamp cursor on.
- **Mobile:** Headline + paragraph + stamp. No pin.
- **A11y:** Headline is the page `<h1>`. Stamp real text.
- **Copy lock:** Headline *"Leave a note at the desk."* — approve or rewrite (see §9).

### S2 — The Note (the form as a note card) — *new, the signature*
*Stolen from: conversational forms (Typeform) + letter/stationery design.*
- **Purpose:** The form, disguised as writing a note — the least bureaucratic way to be
  asked for the same information.
- **Layout:** An off-white **note card** on black (sibling object to the Showroom visitor
  card — the house's two physical objects rhyme): slightly rotated at rest (−0.6deg),
  ruled-line fields, copper foil edge:
  - `Your name` — single line (underline field, ruled-paper style).
  - `How can we reach you?` — single line (phone/email/WhatsApp — one field, any works).
  - `What are you looking for?` — 4 radio "ticks" styled like a checklist on the note:
    `A PIECE` · `A WHOLE ROOM` · `A VISIT` · `SOMETHING ELSE`.
  - `Your note` — textarea on ruled lines (3–5 rows).
  - Submit: `Leave the note →` (Cormorant, with a copper underline that draws on hover).
  - **Prefill context (the payoff):** the card reads URL params and pre-ticks + pre-writes:
    `?intent=room|visit|piece` ticks the radio; `?about=<piece name>` seeds the note field
    (`"I'm interested in the Solstice Pendant — "`); `?from=lighting` adds a small Syne
    provenance stamp on the card (`FROM · THE LIGHT ROOMS`). Every enquiry link across the
    13 pages passes context here.
  - **Validation:** inline, gentle (copper underline turns solid on error + one Hanken hint).
    Never red-alarm UI — the desk is kind.
  - **Success state (post-submit):** the note card flips (rotateY, 0.8s) to its back —
    off-white, a Syne stamp `RECEIVED · <date>` + Cormorant *"Your note is at the desk."*
    + Hanken reply promise + a quiet link back to the house (`← Back to the house`).
- **Motion:** Card fades up (0.8s); at rest it settles to −0.6deg; hover straightens it
  (rotate 0, lift 4px, 0.36s — a card being squared up to write on). Submit → flip.
- **Mobile:** Card full-width, no rotation (0deg). Fields stack. Submit 56px+. Flip becomes
  a crossfade (rotateY 3D on low-end devices is a jank risk).
- **A11y:** Real `<form>` with `<label>`s, `autocomplete` (`name`, `email`, `tel`), fieldset
  for the radio group, `aria-live` for validation + success. Keyboard-complete. Reduced
  motion: no flip — success panel replaces the form with a fade. **The form must work
  without JS** (`action`/`method` fallback — see §9, backend decision).
- **Data:** Prefill contract documented in `src/utils/enquiry-context.js` (new): parses
  `intent` / `about` / `from` params → returns prefill state. Every page's enquiry links
  are updated to pass these params (build step across pages 01–12).

### S3 — The Details (concierge card) — *new*
*Stolen from: concierge pages (the human channel) + Showroom's card language.*
- **Purpose:** For people who won't write notes — the direct lines.
- **Layout:** A quiet Syne/Hanken detail grid on black (not a card — the card object is
  used once per page max; this is flat text with copper labels):
  `PHONE · [tel link]` · `WHATSAPP · [wa.me link]` · `EMAIL · [mailto link]` ·
  `HOURS · MON–SAT 9:00–18:00` · `RESPONSE · WITHIN ONE WORKING DAY`
  One Hanken line: prefer WhatsApp? Send a photo of your room — it helps.
- **Motion:** Fade-up stagger 0.08s. Links underline-sweep on hover.
- **Mobile:** Stacked rows, 56px+ tap targets (tel:/wa.me/mailto: are the CTAs).

### S4 — The Map (where the house stands) — *new*
*Stolen from: map-as-light motif (from the roadmap) + visitor pages.*
- **Purpose:** Find the house. Keep it quiet and dark; the map is a faint plate with the
  showroom marked in copper.
- **Layout:** A dark map plate (static styled image or click-to-load embed — never an
  eager iframe) with a copper pin on the showroom. Beside it: Syne `THE HOUSE · OWERRI`,
  the address (Hanken), one landmark note, and `Get directions →` (Google Maps link).
  The pin pulses gently (2s loop) — light in the dark.
- **Motion:** Plate clip-path reveal (1.0s). Pin pulse (2s, infinite, subtle).
- **Mobile:** Map plate 4:3 above address. Directions link 56px+.
- **A11y:** Address is real text (never only on the map). `Get directions` is a real link.
  Reduced motion: static pin, no pulse.

### S5 — The Front Door (Footer) — *shared*
- The shared footer closes the house — the one footer that also *is* the journey's end.
  No page-specific footer.

---

## 3. Motion choreography (Contact only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Note card | Fade-up + straighten-on-hover | 0.8s / 0.36s |
| Field focus | Copper underline sweep | 0.3s |
| Submit flip | rotateY (crossfade on mobile/reduced) | 0.8s |
| Details grid | Fade-up stagger | 0.6s, stagger 0.08s |
| Map plate / pin | Clip-path reveal / pulse | 1.0s / 2s loop |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** human and quick — the page respects the visitor's two minutes.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — no flip, no pulse, static
card. Scoped `gsap.context()` + `pagehide` teardown. No pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  card header/success `clamp(1.75rem, 3vw, 2.25rem)`, submit `clamp(1.5rem, 2.5vw, 2rem)`.
  1.05 / −0.025em.
- **Field labels / stamps / detail labels:** Syne, uppercase, 0.16em, silver. Copper for
  stamps/focus/active ticks.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch. Field values in Hanken (natural writing).
- **Surfaces:** S1/S3/S4 on black `#0D0D0F`; **the note card is off-white `#F7F3EE`**
  (the second physical object in the house, rhyming with the Showroom visitor card).
  Copper `#E8A07A` = foil edge, underlines, ticks, focus, pin, lamp. Amber `#F2B66D` in
  lamp gradient. Silver `#B9B9C4` secondary. Nothing else gets colour. **No red/error
  colours** — errors are copper-too-solid + text. The palette never breaks.

## 5. Responsive behaviour

- **≥1024px:** Note card slightly rotated; details 3-col; map beside address.
- **640–1023px:** Card straight (0deg); details 2-col; map above address.
- **<640px:** All stacked; flip → crossfade; every control 56px+; lamp cursor off.
- **Touch:** No hover straighten; card is straight at rest anyway. Content complete.

## 6. Performance budget

- LCP: S1 headline (text). Note card is typography (near-zero).
- Map: static dark image (or click-to-load embed) — never a blocking iframe.
- No video, no 3D, no pins. JS: GSAP + Lenis + page code + tiny form controller. 60fps.
- **The form must work without JS** — `action`/`method` fallback to the chosen backend
  (or `mailto:` worst-case). Progressive enhancement is an acceptance criterion.

## 7. Build checklist (in order)

1. [ ] Decide form backend (open decision 6): hosted form endpoint (e.g. Formspree-style),
       custom handler, or `mailto:` fallback. Wire `action`/`method` for the no-JS path.
2. [ ] New `src/utils/enquiry-context.js` — parse `intent`/`about`/`from` params → prefill.
3. [ ] New `src/components/contact/threshold.js` — S1 (headline + response stamp).
4. [ ] New `src/components/contact/note.js` — S2 (note card, ruled fields, ticks, validation,
       prefill stamps, success flip/crossfade).
5. [ ] New `src/components/contact/details.js` — S3 (direct lines grid).
6. [ ] New `src/components/contact/map.js` — S4 (dark plate + pin + directions link).
7. [ ] Backfill enquiry links on pages 01–12 — every `Enquire →` passes `intent`/`about`/
       `from` context (edit the shared enquiry-link pattern in each page's components).
8. [ ] `src/pages/contact/index.js` — mount S1–S4; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. Overlay current marker.
9. [ ] `prefers-reduced-motion` pass — crossfade success, static pin; content complete.
10. [ ] Mobile pass — straight card, stacked fields, 56px+ controls.
11. [ ] No-JS pass — form submits via fallback path; page content readable.
12. [ ] `npm run build` — verify `dist/contact/index.html` + assets.

## 8. Acceptance criteria

- [ ] Arriving from a Lighting enquiry link pre-ticks/`about`-seeds the note correctly.
- [ ] Arriving with `?intent=visit` ticks "A VISIT". `?from=decor` stamps `FROM · DECOR`.
- [ ] The form validates gently, submits successfully, and shows the RECEIVED state.
- [ ] The form works with JavaScript disabled (fallback action).
- [ ] Phone/WhatsApp/email are real, clickable, and correct.
- [ ] Address is real text; `Get directions` opens the right location.
- [ ] Reduced motion: no flip/pulse — content complete.
- [ ] No red — errors stay in-palette. No colour outside the locked palette. No font outside the trio.
- [ ] LCP is headline. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Leave a note at the desk."* or rewrite?
2. **Response promise** — "within one working day" — is that a promise you can keep?
3. **The four intents** — A PIECE / A WHOLE ROOM / A VISIT / SOMETHING ELSE — right set?
4. **Real contact details** — phone, WhatsApp, email, hours, address (shared with page 11)?
5. **Success copy** — approve *"Your note is at the desk."* + reply promise?
6. **Form backend** — hosted endpoint (Formspree-style), your own handler, or `mailto:`
   fallback? (Required decision — the build checklist step 1 depends on it.)

---

*Previous: [12 — Completed Projects](./12-completed-projects.md) · The house is fully planned.
Return to the [roadmap](./README.md) for the build order.*
