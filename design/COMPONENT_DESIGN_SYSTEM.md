# Garnet UI — Component Design System & Craft Reference

Reference specification for crafting and upgrading components in **Garnet UI**. Every AI agent and contributor building components here must follow these visual, motion, and architecture rules.

---

## 1. Core Architecture (Non-Negotiable)

- **Zero external UI primitives:** No Radix, Base UI, React Aria, or Lucide dependency inside registry components (`motion/react` + inline SVGs only, unless strictly required).
- **Self-contained `.tsx` + `.css` pairs:** Every component lives in `site/components/ui/<slug>.tsx` + `<slug>.css` and imports its own stylesheet (`import "./<slug>.css"`).
- **Scoped CSS custom properties:** Declare all surface, border, text, and accent tokens on `.rg-<prefix>` with unique variable prefixes (avoid collisions with `--tp-*`, `--tc-*`, `--rs-*`, `--ct-*`, `--tl-*`, `--df-*`, `--mt-*`, `--ot-*`, `--sm-*`, `--ut-*`, `--hd-*`, `--pw-*`, `--cp-*`, `--sw-*`, `--sp-*`, `--ag-*`, `--at-*`, `--pv-*`, `--pr-*`, `--prm-*`).
- **Dynamic accent & light mode:** Bridge `--<prefix>-accent: var(--accent)` and add `html.light :is(.hstage,.canvas__stage,.comp__demo) .rg-<prefix>` overrides in `site/app/globals.css`. Keep `.card__stage` and `.bento__stage` dark obsidian.
- **Accessibility & reduced motion:** Honor `useReducedMotion()` on every animation (`{ duration: 0 }` / disable motion loops under `prefers-reduced-motion`). Preserve semantic `role`, `aria-expanded`, `aria-pressed`, and full keyboard operability.

---

## 2. Visual Surface Language (Tactile Minimalism)

Replace flat boxes covered in `1px` wireframe borders with **tonal surface layering + specular highlights**:

### Surface Hierarchy
| Layer | Dark Mode | Light Mode | Role |
|---|---|---|---|
| **Base / Shell** | `#141416` (`#17171A`) | `#FFFFFF` | Primary component container |
| **Recessed Well** | `#0D0D10` (`#1B1B1B`) | `#F4F4F9` | Embedded inputs, list wells, masked pills, segmented tracks |
| **Raised Tactile Control** | `#262629` | `#FFFFFF` | Active tabs, hover pills, action buttons, floating badges |
| **Hovered Surface** | `#2E2E32` | `#FAFAFD` | Subtle luminance lift on hover |

### Hairline Specular Elevation (`border-apple` equivalent)
Instead of hard visible strokes, define depth with inner rim lighting and soft contact shadows:
- **Dark raised / container shadow:**
  ```css
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.07),
    inset 0 1px 0 0 rgba(255, 255, 255, 0.09),
    inset 0 -1px 0 0 rgba(0, 0, 0, 0.35),
    0 4px 16px -6px rgba(0, 0, 0, 0.5);
  ```
- **Light raised / container shadow:**
  ```css
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.045),
    0 1px 2px rgba(0, 0, 0, 0.05),
    0 4px 12px -4px rgba(0, 0, 0, 0.07),
    inset 0 0.5px 0 rgba(255, 255, 255, 0.9);
  ```

### Color Restraint
- Keep **~95% of the component** neutral monochrome/cool slate (`#EDEDEF` / `#18181B` primary ink, `#868593` muted secondary ink).
- Reserve `var(--accent)` strictly for focal points: active rings, primary action fill, live status dots, or small category tags. Avoid thick colored borders around whole containers.

### Squircle & Concentric Radii
- Use generous radii: `18px–22px` outer containers, `12px–14px` inner wells, `9px–10px` interactive rows, and `999px` pills/badges.
- Apply `corner-shape: squircle;` on containers and pills alongside `border-radius` so modern browsers get continuous Apple-style corners automatically.

---

## 3. Motion & Spring Vocabulary (`motion/react`)

Use deliberate, named spring presets instead of generic ease curves:

```ts
const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring", duration: 0.44, bounce: 0.14 } as const
const POP = { type: "spring", duration: 0.48, bounce: 0.36 } as const
// Bounceless and fast so sliding highlights track the pointer cleanly
const TRACK = { type: "spring", duration: 0.18, bounce: 0 } as const
const PRESS = { type: "spring", stiffness: 520, damping: 18, mass: 0.5 } as const
```

### Signature Interaction Patterns
1. **Blur-to-Focus State Swaps (`swapVariants`):**
   Use blur + small vertical travel inside `<AnimatePresence mode="popLayout" initial={false}>`:
   ```ts
   const swapVariants = {
     enter: { y: 6, opacity: 0, filter: "blur(4px)" },
     center: { y: 0, opacity: 1, filter: "blur(0px)" },
     exit: { y: -6, opacity: 0, filter: "blur(4px)" },
   }
   ```
2. **Smooth Dimension Gliding:**
   Wrap dynamic text pills or expanding headers with a measured width (`ResizeObserver`) or spring height reveal (`initial={{ height: 0, opacity: 0, filter: "blur(4px)" }}`) so badges and labels never snap.
3. **Pointer-Tracked Sliding Highlights (`TRACK` spring):**
   In lists, tabs, and segmented controls (`AuditTrail`, `ToolPermission`, selectors), animate a shared highlight layer behind the active/hovered row (`translateY` / `translateX` + `TRACK`) instead of swapping flat background classes.
4. **Morph-in-Place & Custom Animated SVGs:**
   Prefer transforming controls inside their own footprint (e.g., inline reject input unfolding inside an action bar, SVG shield/check paths drawing via `pathLength`, live SVG ring timers) rather than spawning detached overlays.
5. **Tactile Button Press (`PRESS` spring):**
   Interactive controls use subtle physical depression (`whileTap={{ scale: 0.96 }}` or `0.94` for icon circles) and matte hover luminance without jarring `translateY` jumps.

---

## 4. Card Stage Compatibility & Registry Sync Checklist

- Every demo in `site/content/demos.tsx` must fit cleanly inside `.card__stage` (`276px` tall on `/components`) without vertical clipping.
- Every `.tsx` file is automatically transformed to JSX on the docs site via `site/lib/tsx-to-jsx.ts` — keep TS syntax standard (`interface`, `type`, standard generics, no `enum` or namespaces).
- After updating any file in `site/components/ui/`:
  1. Sync `public/r/<slug>.json`, `site/public/r/<slug>.json`, and all three `registry.json` files (`registry.json`, `public/r/registry.json`, `site/public/r/registry.json`).
  2. Run `tsc -p site/tsconfig.json --noEmit`.
  3. Verify both dark and light mode + interactive states in Playwright.
