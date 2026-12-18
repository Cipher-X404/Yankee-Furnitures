# 01 — Home (`/`) — "The Arrival"

> **Page job (one sentence):** Make a stranger feel they have just walked into a beautiful house
> in Owerri — and leave them with exactly two doors to walk through next: **PIECE** (buy the object)
> or **PLACE** (commission the room).
>
> **Concept:** The existing scroll-driven mansion hero is not a "hero section". It is **Act 1 of
> the walk**. Everything below it continues the same walk: belief → choice → proof → invitation.
> Stolen from: Cartier (alcoves + contemplative pacing), Lando Norris (dual identity),
> Siena (editorial filmic structure), Terminal Industries (type-driven restraint),
> Bruno Simon (scroll = walking), Resn (provenance narrative).

---

## 1. The journey (5 beats)

```
ARRIVAL ──► BELIEF ──► CHOICE ──► PROOF ──► INVITATION
(hero walk) (manifesto) (two doors) (provenance) (showroom + front door)
```

The visitor never sees a "homepage layout". They see a house. Each beat is a room. The
chapter HUD (`01 / 05` → `06 / 06`…) keeps counting so the walk always feels continuous —
even after the hero ends, the numbering continues into the sections below.

---

## 2. Section-by-section flow

### S0 — The Floor Plan (fullscreen navigation, opens by default)
*Already built: `fullscreen-navigation.js`. Direction: keep, refine.*
- **Purpose:** The site's directory of rooms. It opens on load (existing behaviour) so the
  visitor's first act is *choosing a room*, not reading a hero.
- **Layout:** 5 numbered groups (01 HOME · 02 COLLECTIONS · 03 ABOUT · 04 GALLERY · 05 CONTACT)
  with sub-links for Collections/Gallery; preview image crossfades on hover (existing).
  Bottom-left INDEX marker (2×2 dots, existing).
- **Motion:** Dropdown + preview crossfade (existing `navigation-animations.js`). Add: on CLOSE,
  the overlay collapses into the slim topbar (MENU | Logo | CART) with a copper hairline sweep —
  the first *threshold* of the site.
- **Copy direction:** Group labels stay as-is (HOME/COLLECTIONS/ABOUT/GALLERY/CONTACT).
  Sub-link labels stay as-is. No new copy needed here.
- **Mobile:** Overlay becomes a vertical room list; preview images hidden; large tap targets.
- **A11y:** Focus trap + `aria-expanded` already wired. Keep. Escape closes. Focus returns to MENU.

### S1 — The Arrival (mansion hero, 5 chapters) — *existing, extended*
*Already built: `mansion-hero.js` + `hero-scenes.js` + `hero-animations.js` + `hero.css`. Direction: keep the walk, fix the ending.*
- **Purpose:** The visitor walks from the street (twilight exterior) to the living room.
  Five chapters, scroll-scrubbed video (8s mansion walkthrough), poster-first.
- **Chapters (existing copy — keep, tighten):**
  1. *The First Impression* — "Where Quiet Luxury / Feels Like Home." (line-masked)
  2. *The Approach* — "Beyond / Ordinary Living." (split-words)
  3. *The Entrance* — "An Invitation / Inside." (letter-spacing settle)
  4. *The Interior Reveal* — "Designed to / Be Lived In." (masked-editorial)
  5. *The Living Experience* — "Make Room for / the Exceptional." + 2 CTAs (split-gradual)
- **The fix (what's missing today):** Chapter 5's CTAs ("Explore Our Collections" /
  "Discover Our Interior Design") are the *only* conversion moment on the page — and they
  appear at the very end of a 2400px scroll. Direction:
  - Keep the 5-chapter walk exactly as-is (it's the signature).
  - Add a **persistent micro-CTA** in the HUD from chapter 3 onward: a small copper
    "Enter →" that jumps to S3 (The Two Doors). The walk stays contemplative; the door
    is always visible once you've entered the house.
  - On mobile, shorten scroll distance (already 1600px) and never pin longer than ~2.5 screens.
- **Motion specs:** Scrubbed video (`currentTime` mapped to scroll progress, existing pattern);
  headline lines masked-reveal on enter, masked-exit on leave; letter-spacing settle on ch.3;
  chapter HUD progress segments fill per chapter; spotlight (lamp) cursor active over hero.
- **A11y:** Video `aria-hidden`, poster + scene copy carry the meaning. `prefers-reduced-motion`:
  video becomes a static poster, chapters become a simple stacked list (no pin, no scrub).
- **Performance:** Poster eager, video `preload="auto"` but only after first paint; never block
  LCP on the video. Poster is the LCP element.

### S2 — Belief (Manifesto) — *new, type-led*
*Stolen from: Terminal Industries (type-driven restraint) + Siena (editorial).*
- **Purpose:** One breath. The house states what it believes. No images, no cards, no stats.
- **Layout:** Full-width off-white section (first light room after the dark hero — the light
  shift *is* the threshold). One Cormorant statement at architectural scale, centred-left,
  with a Syne coordinate line above it:
  > `OWERRI · 5.4833° N, 7.0333° E` (Syne, silver, letterspaced)
  > *"We make furniture with presence — and rooms with warmth."* (Cormorant, ~clamp 2.5–4.5rem)
  > One Hanken paragraph (max 66ch): slow mornings, unhurried evenings, heirloom-grade craft.
- **Motion:** Masked line-by-line reveal on enter (ANIMATIONS.md §4.4); paragraph fades up 20px.
  Nothing else moves. Restraint is the point.
- **Mobile:** Statement scales down; coordinate line stays. No horizontal anything.
- **A11y:** Plain semantic `<p>`/`<h2>`. No motion dependency for meaning.

### S3 — Choice (The Two Doors: PIECE / PLACE) — *new, the IA spine*
*Stolen from: Lando Norris (On Track / Off Track dual identity).*
- **Purpose:** The single most important section on the site. Every visitor leaves through one
  of two doors. This is where the PIECE/PLACE distinction becomes physical.
- **Layout:** Two full-height panels side by side (stacked on mobile), divided by a copper
  hairline. Each panel is a door:
  - **Left — PIECE** ("Buy the object"): one hero product image (living-room vignette),
    Cormorant title *"The Object."*, Hanken line, link → `/collections/`.
  - **Right — PLACE** ("Commission the room"): one full-room interior image,
    Cormorant title *"The Room."*, Hanken line, link → `/collections/interior-design/`.
  - Each panel carries a Syne label: `DOOR 01 · PIECE` / `DOOR 02 · PLACE`.
- **Motion:** Panels reveal with clip-path (ANIMATIONS.md §3.1). Hover (fine pointer only):
  image scales 1.04, the *other* panel dims to 60% — the lamp chooses a door. Magnetic
  cursor on the link. On touch: no dimming, both doors equal.
- **Copy direction (final wording to approve):**
  - PIECE: *"Furniture with presence. Sofas, tables, chairs, light — made to be lived with."*
  - PLACE: *"Interiors with warmth. Whole rooms, designed around the rhythm of how you live."*
- **A11y:** Two real `<a>` elements, full-panel hit areas, visible focus rings (copper).
- **Conversion:** This section *is* the conversion. No other CTA competes with it.

### S4 — Proof (Provenance strip) — *new, narrative*
*Stolen from: Resn / Getty Provenance (history as scroll story).*
- **Purpose:** Trust through lineage, not testimonials. Three pieces, three provenance lines,
  told slowly — the Resn lesson: narrative beats spec tables.
- **Layout:** Three horizontal bands (stacked on mobile). Each band: small image left,
  Cormorant piece name, Syne provenance line, one Hanken sentence. Example:
  > *The Owerri Sofa* — `MAKER: YANKEE WORKSHOP · MATERIAL: VELVET, BRUSHED BRASS · YEAR: 2024`
  > *"Cut, sewn and finished by hand in Owerri. Built to grow richer with the years."*
- **Motion:** Grayscale-to-color reveal on enter (ANIMATIONS.md §3.10) — the piece "comes alive"
  as you reach it. Bands stagger 200ms.
- **A11y:** Provenance lines are real text (screen-reader friendly), not image captions.
- **Note:** Product data should come from `src/data/collections.js` (extend the schema with
  `provenance` fields) — never hardcode product copy in the component.

### S5 — Invitation (The Showroom) — *new, cinematic*
*Stolen from: Iventions (spotlit installations) + Cartier (alcove pacing).*
- **Purpose:** Move the visitor from screen to showroom. One full-bleed image (showroom interior),
  dark scrim, single Cormorant line + single link → `/gallery/showroom/`.
  > *"Come and sit in it."* — `THE SHOWROOM · OWERRI` → `Plan your visit →`
- **Motion:** Image mask expansion on enter (ANIMATIONS.md §3.9): the showroom image grows
  from a small frame to full-bleed as you scroll into it. The lamp cursor returns here.
- **Mobile:** Full-bleed image with scrim; text stays legible; link is a full-width tap target.

### S6 — The Front Door (Footer) — *new, shared*
*Direction: build once in `footer.js`, reuse on all 13 pages.*
- **Purpose:** The footer is the front door of the house — the last thing you touch on the way out.
- **Layout:** Black, copper hairline top border. Left: brand line + Owerri coordinates.
  Centre: room directory (same 5 groups as the Floor Plan). Right: socials (Instagram, Facebook
  from `SITE_CONFIG`) + "Back to the top" (returns to S1, not to a generic top).
- **Motion:** None on enter (restraint). Hover states only. The footer should feel like a door
  closing quietly, not a finale.
- **A11y:** Real nav landmark, real links, keyboard reachable.

---

## 3. Motion choreography (Home only)

| Moment | Technique (ANIMATIONS.md ref) | Timing / easing |
|---|---|---|
| Hero chapters | Scrubbed video + masked type (§4.2, §5.45) | Scroll-linked; enter 0.6s, exit 0.4s |
| Manifesto | Line-by-line masked reveal (§4.4) | 0.8s, stagger 0.12s, `ease-out` |
| Two Doors | Clip-path reveal (§3.1) + hover dim | Reveal 0.9s; hover 0.36s `ease-standard` |
| Provenance | Grayscale-to-color (§3.10) | 1.0s on enter, stagger 0.2s |
| Showroom | Mask expansion (§3.9) | Scroll-scrubbed, 1.2s equivalent |
| Cursor | Spotlight / Lamp (§1) | Lerp follow, 0.35s opacity |
| Thresholds | Hairline sweep + light shift | 0.65s `ease-in-out` |

**Guardrails:** All motion gated by `prefersReducedMotion()` via `withMotionGuard()`
(`animation-utils.js`). All ScrollTriggers registered in scoped `gsap.context()` with
`registerAnimationContext` + `pagehide` teardown (existing pattern). Lenis + ScrollTrigger
sync stays as-is (`scroll-animations.js`).

## 4. Typography & colour (locked tokens)

- **Display walls:** Cormorant Garamond 300/400, `clamp(3rem, 6.5vw, 5.5rem)` hero,
  `clamp(2.25rem, 4.5vw, 3.75rem)` sections. Line-height 1.05, tracking −0.025em.
- **Coordinates/labels:** Syne 400/500, uppercase, tracking 0.16em, silver.
- **Body:** Hanken Grotesk 400, 1rem/1.55, max 66ch.
- **Surfaces:** Hero + Doors + Footer on black `#0D0D0F`; Manifesto + Provenance on off-white
  `#F7F3EE` (text black). The black→white→black rhythm *is* the walk: dark street → lit hall → dark rooms.
- **Accent:** Copper `#E8A07A` for hairlines, door labels, focus rings, lamp glow. Amber `#F2B66D`
  only inside the lamp gradient. Nothing else gets colour.

## 5. Responsive behaviour

- **≥1024px:** Full walk as described. Doors side-by-side. Provenance bands horizontal.
- **640–1023px:** Doors stack (PIECE first). Provenance bands stack. Hero pin shortened.
- **<640px:** No pin longer than ~2.5 screens. Lamp cursor off (room is lit). Doors become
  two full-width stacked panels with 56px+ tap targets. Manifesto statement ~2.25rem.
  Footer directory collapses to a single column.
- **Touch:** All hover effects (dimming, image scale, preview crossfade) are replaced with
  tap equivalents or removed. Nothing is hover-only.

## 6. Performance budget

- LCP: hero poster (eager, `fetchpriority="high"`). Video never blocks LCP.
- Total JS: GSAP + Lenis + page code, no new libraries. No Three.js on Home.
- Images: `loading="lazy"` below the fold; `decoding="async"`; AVIF/WebP via Vite pipeline.
- 60fps during scrub: video `currentTime` updates throttled to rAF; transforms only, no layout props.

## 7. Build checklist (in order)

1. [ ] Extend `src/data/hero-scenes.js` — add HUD micro-CTA ("Enter →" → `#two-doors`) from ch.3.
2. [ ] `src/components/hero/mansion-hero.js` — render micro-CTA; keep 5-chapter walk untouched.
3. [ ] New `src/components/home/manifesto.js` + styles — S2 (off-white, masked reveal).
4. [ ] New `src/components/home/two-doors.js` + styles — S3 (PIECE/PLACE, clip-path, hover dim).
5. [ ] New `src/components/home/provenance.js` + styles — S4 (grayscale→color, data-driven).
6. [ ] Extend `src/data/collections.js` — add `provenance` fields (maker/material/year/story).
7. [ ] New `src/components/home/showroom-invite.js` + styles — S5 (mask expansion).
8. [ ] `src/components/layout/footer.js` — build the Front Door footer (shared, all pages).
9. [ ] `src/pages/home/home.js` — mount S2–S5 in order; register all ScrollTriggers in one
       `gsap.context()`; keep existing `refreshScrollTriggers()` + `initSmoothScroll()` order.
10. [ ] `prefers-reduced-motion` pass — poster fallback, stacked chapters, no pin/scrub.
11. [ ] Mobile pass — door stacking, tap targets, shortened pin.
12. [ ] `npm run build` — verify `dist/index.html` + assets.

## 8. Acceptance criteria

- [ ] Visitor can walk the full page (Arrival → Front Door) without ever feeling lost; HUD numbering is continuous.
- [ ] Both doors (PIECE / PLACE) are reachable by keyboard, visible focus, and tap — no hover dependency.
- [ ] With `prefers-reduced-motion` on: no pin, no scrub, no lamp; all content readable in order.
- [ ] LCP is the poster, not the video. No layout shift during load.
- [ ] No section uses a colour outside the locked palette. No headline uses a font outside the locked trio.
- [ ] Every headline reads well aloud. No lorem, no "Welcome to our website", no generic CTA walls.

## 9. Open decisions (need your call before build)

1. **Micro-CTA in hero HUD** — approve the "Enter →" door from chapter 3 onward? (Recommended: yes.)
2. **Manifesto wording** — approve *"We make furniture with presence — and rooms with warmth."* or rewrite?
3. **Provenance pieces** — which 3 pieces/products should S4 feature? (Needs real product names/materials.)
4. **Showroom image** — do we have a real showroom photo, or use a curated interior for now?
5. **Sound** — add the optional ambient room-tone toggle now, or defer to a later phase? (Recommended: defer.)

---

*Next page: **02 — Collections ("The Floor Plan")**. Say "next" to plan it.*
