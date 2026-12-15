# Garnet UI — Animation & Motion Reference System

Extracted from the Rare UI animation architecture (`D:\Rare Ui\rare-ui`, `http://localhost:3001/`) and adapted for Garnet UI's zero-primitive `React + motion/react` stack.

---

## 1. Core Motion Philosophy

1. **Blur-to-Focus Optical Transitions:** Elements entering or swapping state don't just fade opacity—they unblur smoothly (`filter: "blur(4px)" -> "blur(0px)"`) with a short physical travel (`y: 4..18px`), giving typography and controls optical lens crispness.
2. **Tactile Springs Over Generic Linear Tweens:** Use tuned spring physics for state changes, layout glides, and press responses; reserve cubic-bezier curves (`[0.22, 1, 0.36, 1]` and `[0.32, 0.72, 0, 1]`) for height disclosures and mask wipes.
3. **Chained Micro-Choreography:** Multi-step state transitions (tick -> strike -> nudge, hold fill -> pop -> confirm, copy blur -> badge bloom) stage sequentially rather than firing simultaneously.
4. **Accessible by Construction:** Every animation checks `useReducedMotion()` and degrades to `{ duration: 0 }` (disabling blur filters, horizontal shakes, continuous pulses, and parallax shifts) while preserving full functional clarity.

---

## 2. Standard Spring & Easing Presets

```ts
// Hero & page-level reveals (Rare UI HeroIntro / HeroCta)
export const HERO_SPRING = { type: "spring" as const, stiffness: 300, damping: 22 };
export const NAV_LAYOUT_SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };

// Component micro-interactions
export const SWAP_SPRING = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 };
export const POP_SPRING = { type: "spring" as const, stiffness: 460, damping: 28, mass: 0.7 };
export const PRESS_SPRING = { type: "spring" as const, stiffness: 520, damping: 24, mass: 0.5 };
export const CARET_SPRING = { type: "spring" as const, stiffness: 500, damping: 40 };
export const ROLL_SPRING = { type: "spring" as const, stiffness: 500, damping: 34 };
export const ICON_MORPH_SPRING = { type: "spring" as const, stiffness: 250, damping: 24 };
export const ICON_POP_SPRING = { type: "spring" as const, stiffness: 320, damping: 15 };

// Curves
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_TACTILE = [0.32, 0.72, 0, 1] as const;
```

---

## 3. Page & Site-Level Motion Patterns

| Surface | Rare UI Reference | Exact Motion Mechanics |
| --- | --- | --- |
| **Hero Intro (`HeroIntro`)** | Sequential blur-rise | Children stagger at `0.08–0.09s` gaps from `{ opacity: 0, y: 16, filter: "blur(4px)" }` to `{ opacity: 1, y: 0, filter: "blur(0px)" }` with `HERO_SPRING`. |
| **Hero CTA Pair (`HeroCta`)** | Coordinated peer-push & squircle stretch | Hovering either CTA expands its background horizontally (`scaleX` / squircle clip) while shifting the adjacent CTA outward by `±8..9px` on `HERO_SPRING`. |
| **Floating Navbar (`GooeyNavbar`)** | Scroll compact + icon morph | When `scrollY > 24`, navbar spacing tightens smoothly via `layout` (`NAV_LAYOUT_SPRING`). GitHub icon cross-morphs into a warm gold Star on hover (`scale: 0.25 -> 1`, `rotate: -60 / -150 -> 0`, `filter: blur(4px) -> 0`). Active route pill glides continuously (`layout` / measured `offsetLeft`). |
| **Section & Card Reveals** | Viewport rise + staggered cells | Section blocks enter once (`viewport={{ once: true, amount: 0.08 }}`) with `{ opacity: 0, y: 14, filter: "blur(4px)" }`. Catalog cards stagger in (`delay: Math.min(i * 0.03, 0.14)`). |
| **Preview Cards (`ComponentCard` / `ViewAllCard`)** | Tactile lift + arrow glide | Cards illuminate surface subtly on hover, diagonal arrows translate `(2.5px, -2.5px)` with `EASE_OUT`, and pointer hover triggers live component replay (debounced `400ms`). |

---

## 4. Component-Level Motion Patterns

- **Blurred State Swap (`swapVariants`):** Status badges, headers (`Thinking` <-> `Thought for Xs`), button labels (`Save` -> `Saving` -> `Saved`), and copy glyphs swap inside `AnimatePresence mode="popLayout"` using `{ opacity: 0, y: ±4, filter: "blur(4px)" }`.
- **Odometer Digit Roll (`animated-counter`):** Numeric metrics (`TokenMeter`) and OTP characters animate vertically with directional enter/exit slides (`y: "110%"` / `"-110%"`) or masked odometer strips so numbers tick organically.
- **Chained Check + Strike + Nudge (`task-list`):** Completed steps draw an SVG stroke path (`0.22s`), optionally settle text tone, and trigger a subtle confirmation pulse rather than abruptly swapping colors.
- **Line/Bar Path Progression:** Timelines (`AgentTimeline`), progress meters (`TokenMeter`), and diff highlights grow along `scaleY`/`scaleX`/`pathLength` on spring curves (`SWAP_SPRING` / `EASE_OUT`) instead of snappy width jumps.
- **Interactive Tactile Response:** Buttons and interactive chips use `whileHover={{ y: -1 }}` or `scale: 1.03` and `whileTap={{ scale: 0.96–0.985 }}` (`PRESS_SPRING`). Error states shake horizontally (`x: [0, -5, 4, -2, 0]`, `duration: 0.32s`), skipped when `useReducedMotion()` is active.
- **Concentric Overlay Arrival (`toast` / `tooltip` / `citation`):** Floating cards and toasts scale up from `0.95–0.96` with `blur(4px) -> 0` anchored toward their trigger (`POP_SPRING`), giving immediate spatial origin cues.
