# Forma Editorial Launch & Waitlist (`forma-editorial-launch`)

- **Reference shape:** shadcn.io Pro's launch tier — `Alt+Shift`, `Galileo` and `Culio` are three variations on one page, of which Alt+Shift is the only one with any depth (countdown, beta signup, instructor application, contact-sales tier). Forma is Garnet's answer to that shape.
- **Visual System:** Cool ink — `#0a0a0c` canvas, `#121216` / `#17171d` surfaces, `rgba(244, 244, 247, 0.1)` hairlines, `#f4f4f7` ink, `#a2a2ae` / `#6b6b78` secondary, **`#7b61ff`** electric violet accent, with `#3dd68c` and `#f5a524` reserved for shipping status. `--accent` is re-scoped on the template root so every composed component adopts the violet.
- **Category:** Product Launch & Waitlist
- **Status:** Production Ready. Source of truth is `site/components/templates/forma-editorial-launch.{tsx,css}`; published to the registry as `forma-editorial-launch`.
- **Typography:** H1 `clamp(40px, 7.8vw, 98px)` at weight 400, `-0.045em`, line-height `0.96`, with the emphasis clause in `ui-serif` italic in the accent — the same editorial gesture Chronicle uses, in a different key. Section titles `clamp(29px, 4.9vw, 58px)`. Monospace carries eyebrows, the ticker, status chips and the invite code.

## Composed Garnet Component Architecture

1. **Nav (`PillNavbar`):** Fixed pill at 1080px with a violet CTA.
2. **Hero (`AnnouncementPill` + `ParticleConstellation` + `WaitlistEnvelope` + `NumberTicker`):** The constellation runs as the hero's weather at 50% opacity behind a radial mask, with its demo meta row and controls hidden — the canvas alone. The announcement pill states the queue position, the envelope captures email and returns a queue number, and three counters sit on a hairline rule.
3. **Countdown (`FlipClockCountdown`):** 78px cards counting to `2027-03-01T09:00:00Z` on a surface band, resolved after mount so there is no hydration flash, with the open date spelled out underneath.
4. **Ticker (template markup):** Five launch facts looping on a 34s translate, halted entirely under reduced motion.
5. **What ships (template markup):** Six capabilities, each labelled `shipping`, `building` or `planned` in its own colour — the template's one editorial decision is admitting which two are not done.
6. **Invite (`ScratchCardReveal`):** A foil card carrying the early-access code, cleared by rubbing or by the button beside it, with the claim state echoed in the copy column.
7. **Teaching (`InfiniteTunnel` + `StepperProgress` + `LiquidMagnet`):** Ring tunnel at 28% behind a five-stage application stepper, with the magnet field running under the apply button as a pointer-reactive backdrop rather than a card.
8. **Pricing (`ProPricingMatrix`):** Three tiers. The matrix is a hard-coded two-column grid for the docs card, so the page overrides it to three equal columns and collapses to one under 860px.
9. **FAQ (`FaqAccordion`):** Six questions across Launch, Teaching and Pricing groups with search.
10. **CTA (`CtaBanner`) and footer (`FooterBlocks`):** Closing banner on the raised surface; footer widened from its 660px docs measure to the page shell.

## Motion

Scroll reveals use `opacity 0 → 1`, `blur(7px) → 0`, `translateY(18px) → 0` on `cubic-bezier(0.16, 1, 0.3, 1)`, once per element. Headlines animate per word at 42ms stagger. The countdown's digits turn over on a spring while their cards hold still. Every reveal is gated behind `useReducedMotion`, and the stylesheet additionally stops the ticker and neutralises hover translation under `prefers-reduced-motion`.

## Components built for this template

Two of the fourteen did not exist and were built here, then published to the registry as ordinary catalogue items rather than template-private code:

- **`flip-clock-countdown`** — split-flap launch clock. The card holds its box and only the glyph turns over, which is what keeps a row of four digits from jittering. Remaining time resolves after mount, so the digits show dashes rather than disagreeing with server markup.
- **`scratch-card-reveal`** — canvas foil erased with `destination-out` compositing at device pixel ratio, sampling its own alpha channel on an eight-pixel grid to decide when enough is gone. Reduced motion skips the foil outright, and there is always a button for anyone not using a pointer.

## Page-scale notes

Three of the composed components ship as titled demo cards — `ParticleConstellation`, `InfiniteTunnel` and `LiquidMagnet` each render a stage plus a caption and a control strip. On a page only the stage is wanted, so each is stripped to its canvas and sized to fill its band. This is the same treatment Chronicle gives `FilmGrainOverlay`, and it is worth knowing before composing any of the four into a page.
