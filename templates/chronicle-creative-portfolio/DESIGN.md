# Chronicle Creative Portfolio & Studio (`chronicle-creative-portfolio`)

- **Reference shape:** shadcn.io Pro's portfolio tier — `Max`, `Zel Designs`, `Arete` and `Reframe Labs` are four variations on one page. Chronicle is Garnet's answer to that shape, built once and built to beat it on motion.
- **Visual System:** Warm editorial dark — `#0d0c0b` canvas, `#141210` / `#1b1815` surfaces, `rgba(242, 236, 227, 0.1)` hairlines, `#f2ece3` warm ivory ink, `#a89f93` / `#6e675e` secondary, **`#e8763a`** signal orange accent. No Garnet crimson: `--accent` is re-scoped on the template root so every composed component adopts the orange.
- **Category:** Agency & Portfolio Showcase
- **Status:** Production Ready. Source of truth is `site/components/templates/chronicle-creative-portfolio.{tsx,css}`; published to the registry as `chronicle-creative-portfolio`.
- **Typography:** The site's display face at outsized scale — H1 `clamp(42px, 8.4vw, 112px)` at weight 400, `-0.045em`, line-height `0.94`. Section titles `clamp(30px, 5.2vw, 62px)`. The hero's emphasis clause switches to `ui-serif` italic in the accent colour, which is the one editorial gesture the whole page hangs on. Monospace is reserved for eyebrows, indices, years and metadata.

## Composed Garnet Component Architecture

1. **Nav (`PillNavbar`):** Fixed frosted pill at 1120px with a square accent mark, four section links and a solid ivory CTA.
2. **Hero (template markup + `NumberTicker`):** Outsized headline resolving word by word out of a 10px blur, a 54ch lede, two actions, and three counters on a hairline rule.
3. **Archive band (`AngledMediaWall`):** Twelve project tiles across three rows tilted `-9°`, looping at 44s. Stripped of its card chrome and run full-bleed between hairlines as the hero's visual.
4. **Client proof (`Marquee`):** Ten wordmarks at display scale, `gap: 0`, dimmed to `--chr-dim` and lifting to `--chr-muted` on hover of the whole strip rather than per item.
5. **Selected work (`SelectionFrame` + `MagnifierLensCard`):** The featured project sits inside a magnifier so its mark can be inspected at 1.5x; the remaining five are wrapped in hover-activated selection frames labelled with their discipline, each tinted by its own `--proj` colour.
6. **Studio manifesto (`ScrollTextReveal`):** Pinned at 120px from the top for 200vh of page scroll while 59 words scrub from 20% to 100% opacity. The reading measure is placed on `.rg-str__prose` rather than the root, because in pinned mode the root *is* the scrub container.
7. **Process (`PinnedHorizontalScroll`):** Five fourteen-week panels at `clamp(272px, 32vw, 408px)`, pinned full-viewport while the track translates horizontally, with an orange progress rail and panel counter.
8. **Case studies (`StickyCardStack`):** Four studies stacking under one another at `scaleStep: 0.04`, each carrying an eyebrow, a metric and a discipline tag.
9. **Numbers (`NumberTicker` + `SplitFlapBoard`):** Four counters at `clamp(38px, 6vw, 72px)` over a surface band, with a split-flap board cycling five studio facts. The board's "Status Gate" footer chrome is hidden — on a page the board is the content, not a demo.
10. **Testimonials (`NumberedQuoteCarousel`):** Four client quotes on a 9s autoplay.
11. **Journal (template markup):** Three posts on a four-column rule that indents 12px and advances its arrow on hover.
12. **CTA (`MarqueeCta`):** "Start a project" repeated four times at `clamp(38px, 8vw, 104px)` with accent stars between.
13. **Footer (`FooterBlocks`):** Three columns, newsletter, socials and legal, widened from its 660px docs measure to the page shell.
14. **Texture (`FilmGrainOverlay`):** Reduced to its noise layer alone — frame, title and copy stripped — and fixed across the viewport at 7% as a non-interactive wash.

## Motion

Scroll reveals use `opacity 0 → 1`, `blur(8px) → 0`, `translateY(20px) → 0` on a `cubic-bezier(0.16, 1, 0.3, 1)` curve, once per element with a `-10%` viewport margin. Headlines animate per word at 45ms stagger with `y: 0.4em` and `blur(10px)`. Hover states are translation and colour only — the list rows indent, they do not scale. Every one of these is gated behind `useReducedMotion`, and the stylesheet's `prefers-reduced-motion` block additionally neutralises the pulse, the indents and the arrow travel.

## Two upstream bugs this template surfaced

Both were in components whose page-level modes had never been exercised by a real page, and both are fixed at the source rather than worked around here:

- **`scroll-text-reveal`** kept `overflow-y: auto` on `.rg-str__viewport` in pinned mode, which made that element the scroll container — so `.rg-str__prose` stuck to *it* and scrolled off-screen instead of pinning to the page. Fixed with `.rg-str[data-sticky="on"] .rg-str__viewport { overflow: visible; }`.
- **`pinned-horizontal-scroll`** carried `overflow: hidden` on its root for the demo card's rounded corners, which did the same thing to `.rg-phs__sticky`. The root now takes `data-page="on"` when `height` is omitted and drops the clip; the track was already clipped by `.rg-phs__stage`.
