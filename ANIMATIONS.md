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

## Implementation Guardrails

- **Stack:** Vanilla JavaScript + GSAP + GSAP ScrollTrigger + Lenis (configured in `src/animations/gsap-config.js` and `src/animations/scroll-animations.js`).
- **Accessibility:** Respect `prefersReducedMotion()` via `withMotionGuard()` in `src/animations/animation-utils.js` so content remains immediately readable when reduced motion is enabled.
- **MPA Lifecycle:** Register animations within scoped `gsap.context()` instances (`registerAnimationContext`) and ensure clean teardown on `pagehide`.
