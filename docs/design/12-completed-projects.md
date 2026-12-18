# 12 — Completed Projects (`/gallery/completed-projects/`) — "The Residents"

> **Page job (one sentence):** Prove the house is lived-in — completed projects told as
> residencies with real client voices, photo essays, and the pieces that made each room —
> so the visitor sees their own home in someone else's finished one.
>
> **Concept:** Every completed project is a **residency** in the house. The page reads like
> a residency register: each project gets a register entry (`RESIDENCY 01 · THE OKAFORS ·
> OWERRI · 2024`), a client voice (Cormorant italic — the house's voice motif: the chairs
> speak on 05, the makers on 09, the *residents* here), and one expanded inline case study
> opens like a photo essay. Stolen from: architecture monograph/case-study sites (project
> as essay — Thomas Heatherwick Studio / studio monographs), documentary photo essays
> (sequence over grid), testimonial-driven award sites (client voice as anchor),
> registry/archive aesthetics (outside-the-box: the page as a residency register —
> stamped entries, not cards).

---

## 1. The journey (4 beats)

```
THRESHOLD ──► THE RESIDENCIES ──► INSIDE A RESIDENCY ──► START YOURS
(intro)         (register entries,    (one expanded photo     (the next
                 client voices)        essay + provenance)     residency)
```

Pacing rule: **lived-in and unhurried.** Photo essays breathe (1.0–1.2s reveals); voices
are given full silence around them. Never a portfolio grid — always stories.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation) — *shared, unchanged*
- Same overlay. Refinement: GALLERY group shows "YOU ARE HERE"; Completed Projects current.

### S1 — Threshold (intro) — *new*
*Stolen from: monograph openers (statement + one establishing photo).*
- **Purpose:** Frame the metaphor: these homes are residencies in the house we built.
- **Layout:** Syne coordinate (`07 · PROJECTS · THE RESIDENTS`), Cormorant headline
  *"Every room was once empty."* (~clamp 3–5.5rem), one Hanken paragraph (max 66ch):
  > *"Completed projects across Owerri and beyond — rooms drawn around real lives. Each one
  > is a residency: a family, a brief, a plan, and a room that now runs itself."*
  Below: one establishing photo (a finished room at golden hour), clip-path reveal.
- **Motion:** Headline masked line-reveal (1.0s); photo clip-path + grayscale→color (1.0s).
- **Mobile:** Headline + paragraph + photo. No pin.
- **A11y:** Headline is the page `<h1>`.
- **Copy lock:** Headline *"Every room was once empty."* — approve or rewrite (see §9).

### S2 — The Residencies (register entries + voices) — *new*
*Stolen from: residency/registry aesthetics + testimonial sites (voice as anchor).*
- **Purpose:** The register. 3–4 completed projects, each a stamped entry with a client
  voice — the human proof before the photos.
- **Layout:** 3–4 register entries (stacked full-width rows on desktop, separated by copper
  hairlines; each row is generous — min 70vh):
  - **Register header** (Syne): `RESIDENCY 01 · THE OKAFORS · OWERRI · 2024 · 4 ROOMS`
    (names illustrative — real clients anonymisable, see §9).
  - **Client voice** (Cormorant italic, wall-scale `clamp(1.75rem, 3.5vw, 2.75rem)`):
    *"We asked for a living room. We got the place everyone now sits."*
  - **Summary** (Hanken, 2–3 sentences): the brief in plain words + what changed.
  - **Thumb strip:** 2–3 small photos (grayscale→color on enter) + one quiet spec line
    (`LIVING · DINING · PIECES: 9 · LEAD TIME: 11 WEEKS`).
  - **Links:** `Open the residency ↓` (anchor to S3 expanded essay) + `Enquire →`
    (contact, prefilled `intent=room`).
- **Motion:** Each entry reveals: header fades (0.6s), voice masked line-reveal (1.0s),
  thumbs clip-path + grayscale→color (0.9s, stagger 0.12s). Sequential entries.
- **Mobile:** Stacked entries; voice scales down; thumbs horizontal strip (swipe).
- **A11y:** Entries are `<article>`s; voices are `<blockquote>` with attribution. Thumb
  strips are lists. No hover dependency.
- **Data:** `src/data/projects.js` (new): `id`, `client` (display name or "Private
  residence"), `location`, `year`, `rooms`, `voice`, `summary`, `thumbs[]`, `spec`,
  `essay` (S3 content).

### S3 — Inside a Residency (the expanded photo essay) — *new, the signature*
*Stolen from: documentary photo essays (sequence, captions) + monograph case studies.*
- **Purpose:** One residency opened fully — the proof in depth. This is the page's big
  slow moment; the visitor who wants evidence gets an essay, not a carousel.
- **Layout:** The featured residency (Residency 01) expanded inline below the register:
  1. *The brief* — Hanken paragraph: what the family needed (e.g. "a living room that
     could hold twelve at Christmas and two on Tuesdays").
  2. *The plan* — a small annotated plan thumbnail (the SVG plan language from
     Collections/Interior Design) + 2–3 Syne annotations (`SOFA FACES LIGHT`, `READING
     CORNER AT THE WINDOW`).
  3. *The essay* — 4–5 full-bleed photos in sequence with Syne captions
     (`FRAME 01 · THE FIRST MORNING`), clip-path reveals (1.0s), gentle parallax
     (yPercent ±6) — the walk through the finished room.
  4. *The pieces* — provenance lines (sibling to Living Room's S5): key pieces listed
     (`THE OWERRI SOFA · VELVET · MAKER: YANKEE WORKSHOP · 2024`) with links to their
     room pages.
  5. *The voice* — the fuller client quote (Cormorant italic) + attribution.
- **Motion:** Essay photos clip-path + parallax; captions masked; the sequence paces
  like a slow walk (holds between frames). This is the only parallax on the page.
- **Mobile:** Essay stacked full-width (4:3), captions below each, no parallax. Plan
  annotation becomes a numbered legend (sibling to Interior Design S3's mobile pattern).
- **A11y:** Essay is a figure sequence (`<figure>/<figcaption>`); plan annotations have a
  text legend; reduced motion: no parallax, plain reveals, all content present.

### S4 — Start Yours (the next residency) — *new, single CTA*
- **Layout:** Off-white band. Cormorant: *"The next residency is yours."* One Hanken line
  (rooms begin with a conversation; pieces begin with a visit) + primary link
  → `/collections/interior-design/` (`Start with a room →`). Secondary text link
  → `/contact/` (`Or start with a question →`).
- **Motion:** Masked reveal on enter.
- **Mobile:** Stacked, primary link full-width.

### S5 — The Front Door (Footer) — *shared*

---

## 3. Motion choreography (Completed Projects only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Headline | Masked line reveal (§4.2) | 1.0s, `ease-out` |
| Register headers | Fade | 0.6s |
| Client voices | Masked line reveal | 1.0s |
| Thumb strips | Clip-path (§3.1) + grayscale→color (§3.10) | 0.9s, stagger 0.12s |
| Essay frames | Clip-path + parallax (yPercent ±6) | 1.0s |
| Piece provenance | Fade-up | 0.6s |
| Start Yours | Masked reveal | 1.0s |
| Lamp cursor | Spotlight (§1) | Lerp follow, 0.35s opacity |

**Pacing law:** lived-in — the essay is the slowest sequence on the page; voices hold silence.
**Guardrails:** `prefersReducedMotion()` via `withMotionGuard()` — no parallax, plain reveals.
Scoped `gsap.context()` + `pagehide` teardown. No pins.

## 4. Typography & colour (locked tokens)

- **Headline walls:** Cormorant Garamond, `clamp(3rem, 6.5vw, 5.5rem)` (S1),
  `clamp(2.25rem, 4.5vw, 3.75rem)` (S4), voices `clamp(1.75rem, 3.5vw, 2.75rem)` italic.
  1.05 / −0.025em.
- **Register headers / captions / specs / annotations:** Syne, uppercase, 0.16em, silver.
  Copper when lit.
- **Body:** Hanken Grotesk, 1rem/1.55, max 66ch.
- **Surfaces:** S1–S3 on black `#0D0D0F`; S4 on off-white `#F7F3EE`. Copper `#E8A07A` =
  register hairlines, annotations, lit states, focus, lamp. Amber `#F2B66D` in lamp
  gradient. Silver `#B9B9C4` secondary. Nothing else gets colour.
- **Images:** Thumbs grayscale→color on enter (selection ritual). Essay frames colour —
  the residency is finished and lit; the visitor walks through it in full light.

## 5. Responsive behaviour

- **≥1024px:** Register rows 70vh+; essay full-bleed with parallax; plan annotations drawn.
- **640–1023px:** Rows stack tighter; essay 16:9; parallax reduced (±3).
- **<640px:** All stacked; thumbs swipe; essay 4:3; plan legend numbered; lamp cursor off;
  all links 56px+.
- **Touch:** No hover; no parallax. Content complete.

## 6. Performance budget

- LCP: S1 headline (text) + establishing photo (eager).
- Thumbs (≤3 per entry) + essay (4–5) — lazy except first essay frame; AVIF/WebP.
- No video, no 3D, no pins. Parallax transform-only. JS: GSAP + Lenis + page code. 60fps.

## 7. Build checklist (in order)

1. [ ] New `src/data/projects.js` — 3–4 residencies (`id`, `client`, `location`, `year`,
       `rooms`, `voice`, `summary`, `thumbs[]`, `spec`, `essay{}`); confirm client naming
       policy (real / anonymised) with user first.
2. [ ] New `src/components/completed-projects/threshold.js` — S1 (headline + establishing photo).
3. [ ] New `src/components/completed-projects/register.js` — S2 (entries: header, voice,
       summary, thumbs, links).
4. [ ] New `src/components/completed-projects/essay.js` — S3 (brief, annotated plan,
       photo essay, piece provenance, full voice).
5. [ ] New `src/components/completed-projects/start-yours.js` — S4 (off-white CTA).
6. [ ] `src/pages/gallery/completed-projects/index.js` — mount S1–S4; one `gsap.context()`;
       keep `refreshScrollTriggers()` + `initSmoothScroll()` order. Overlay current marker.
7. [ ] `prefers-reduced-motion` pass — no parallax; content complete.
8. [ ] Mobile pass — swipe thumbs, stacked essay, plan legend, 56px targets.
9. [ ] `npm run build` — verify `dist/gallery/completed-projects/index.html` + assets.

## 8. Acceptance criteria

- [ ] The page reads as a residency register (stamped entries + voices), not a portfolio grid.
- [ ] At least one residency is fully told: brief → plan → essay → pieces → voice.
- [ ] Client voices are real (or clearly anonymised with permission) — never lorem ipsum.
- [ ] Piece provenance lines link to real room pages. No dead links.
- [ ] Reduced motion: no parallax, complete content.
- [ ] The essay is the slowest, most cinematic sequence outside the Home hero.
- [ ] No colour outside the locked palette. No font outside the locked trio.
- [ ] LCP is headline + establishing photo. No layout shift. 60fps throughout.

## 9. Open decisions (need your call before build)

1. **Headline** — approve *"Every room was once empty."* or rewrite?
2. **Real projects** — which completed projects make the register? Real client quotes?
3. **Client naming** — real names (with permission), or "Private residence, Owerri"?
4. **Featured essay** — which residency gets the full S3 essay? (Needs its best photography.)
5. **Annotated plan** — do you have floor plans per project, or sketch approximations?
6. **Enquiry destination** — `/contact/` prefilled `intent=room` + `/collections/interior-design/`
   as primary (recommended), or swap the two?

---

*Previous: [11 — Showroom](./11-showroom.md) · Next: **13 — Contact ("The Front Desk")**.*
