# Yankee Furniture — Animation & Motion Reference

> Reference specification for all cursor interactions, page transitions, image reveals, typography motion, and advanced scroll animations to be implemented in **Yankee Furniture**.

---

## 1. Cursor System

> Target module: `src/components/shared/custom-cursor.js` (guarded by `hasFinePointer()` and `!prefersReducedMotion()`)

| Cursor Mode | Best Application |
| --- | --- |
| **Magnetic Cursor** | Buttons and CTAs |
| **Double Cursor** | General website navigation |
| **Text Cursor** | Portfolio and project cards |
| **Image Preview Cursor** | Galleries and projects |
| **Spotlight Cursor** | Cinematic hero sections |
| **Elastic Cursor** | Interactive landing pages |
| **Glass Cursor** | Luxury minimalist websites |

---

## 2. Page Transitions

> Target module: `src/animations/page-transitions.js`

- **34. Shared Element Transition**
  - *Behavior:* A visual element appears to travel from one page into another.

---

## 3. Image Animations

> Target modules: `src/animations/scroll-animations.js`, `src/animations/animation-utils.js`

- **1. Clip-Path Image Reveal**
  - *Behavior:* Images are progressively uncovered using animated clipping masks.
- **9. Image Mask Expansion**
  - *Behavior:* A small image expands into a large visual as the visitor scrolls.
- **10. Grayscale-to-Color Reveal**
  - *Behavior:* Images transition from monochrome into full colour.
- **11. Image Layered Reveal**
  - *Behavior:* Multiple photographs enter sequentially, creating a layered editorial composition.

---

## 4. Typography Animations

> Target modules: `src/animations/animation-utils.js`, `src/animations/scroll-animations.js`

- **1. Split Text Reveal**
  - *Behavior:* Letters or words appear sequentially using staggered animation.
- **2. Masked Text Reveal**
  - *Behavior:* Text emerges from behind an invisible clipping boundary.
- **4. Line-by-Line Reveal**
  - *Behavior:* Headings reveal one line at a time.
- **5. Letter Spacing Animation**
  - *Behavior:* Text starts with expanded letter spacing and settles into its natural typography.

---

## 5. Advanced Scroll Animations

> Target module: `src/animations/scroll-animations.js` (GSAP ScrollTrigger + Lenis)

- **45. Scroll-Controlled Video**
  - *Behavior:* Video playback progresses according to scroll position.

---

## 6. The Measured Reveal

> Target module: `src/animations/scroll-reveal.js` (mounted per page in `src/scripts/page-initializer.js`)

The site's one scroll-reveal grammar, drawn from the house's own language of architectural sheets. It is mounted over the finished page, so **every section on every page** joins the same choreography.

| Treatment | Target | Behaviour |
| --- | --- | --- |
| **Sheet** | a section's direct element children | The plates lift and settle together (`y: 26 → 0`, `expo.out`, 0.07 stagger) so a section reads as one composed gesture rather than a pile of pieces. |
| **Word mask** | headings | Words rise from behind a hard mask edge (`expo.out`). |
| **Plate wipe** | figures, images | Uncovered by a bottom-up clip wipe, the image settling from a slight oversize. |
| **Rule** | hairlines, eyebrows | Scales from the left edge (`transform-origin: left center`). |
| **Rise** | body copy, cards | Rises into place with a soft blur that clears on arrival. |
| **Cascade** | card groups | Cards lift in sequence with a slight `rotationX`, released when the group reaches the viewport. |

### Rules the reveal keeps

- **It never fights the page.** An element the page's own code already moves — a live GSAP tween or timeline, an inline transform, clip path, filter, reduced opacity, hidden visibility — is left strictly alone, and is permanently excluded from later rescans. Two animations never fight over one element.
- **It never detaches a layout.** A transform turns an element into the containing block for any `position: fixed` descendant and changes the box a `position: sticky` descendant measures itself against, so any plate holding fixed, sticky or GSAP-pinned content is skipped whole.
- **It never hides a control.** A plate holding a form, input, media element or embedded frame is never hidden — an invisible control is skipped by the tab order, and the visitor could never reach it.
- **It never hides the opening.** The first viewport of every page is left exactly as it was authored; only what sits below the fold waits for the visitor.
- **It never strands content.** A reveal whose trigger can never fire is released immediately, so no copy is left in its hidden start state.
- **It respects reduced motion.** Under `prefers-reduced-motion` the module returns without registering anything, and every page is immediately readable.

### Auditing it

The reveal ships with browser audits that drive the real site:

```bash
npm run dev                # in one terminal
npm run reveal:verify      # every route: coverage, no stranded content, no errors
npm run reveal:interactions# Barba, pinned hero, sticky rails, Lenis, reduced motion, mobile
npm run reveal:sections    # what each <section> did, and why anything was skipped
npm run reveal:opening     # nothing visible on arrival may be hidden
npm run reveal:capture     # visual frames at the top, mid-reveal and settled
```

Point them at another origin with `RV_BASE`, and at another browser with `RV_CHROMIUM`.

---

## Implementation Guardrails

- **Stack:** Vanilla JavaScript + GSAP + GSAP ScrollTrigger + Lenis (configured in `src/animations/gsap-config.js` and `src/animations/scroll-animations.js`).
- **Accessibility:** Respect `prefersReducedMotion()` via `withMotionGuard()` in `src/animations/animation-utils.js` so content remains immediately readable when reduced motion is enabled.
- **MPA Lifecycle:** Register animations within scoped `gsap.context()` instances (`registerAnimationContext`) and ensure clean teardown on `pagehide`.
- **Reveal Lifecycle:** `initScrollReveals()` is mounted after the page content is built and torn down before the page's own teardown, so a reveal's triggers never outlive the page they belong to.
