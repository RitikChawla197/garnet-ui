# Chatly — Consumer Messaging App

Recreation of the shadcn Pro template **Chatly**
(https://www.shadcn.io/demos/chatly).

## No images

The source page loads **74 images**. This template ships **zero**.

The three phones are `device-frame-mockup` — bezel, side buttons, notch,
status bar and home indicator all drawn in CSS and inline SVG — and what is on
their screens is real markup, not a screenshot: avatars, bubbles, smart-reply
chips and a composer. The screens size themselves with container queries
(`cqw`), so the 196px flankers and the 232px lead render the same component at
different scales without a single hardcoded font size.

That matters beyond page weight. A screenshot cannot be re-themed, cannot be
translated, and goes stale the moment the product changes. This hero does all
three for free.

The thread is `align-content: end`. A chat fills upward from the composer;
top-aligned messages are the tell that a mockup was built by someone who did
not look at a real one.

## New components

| Component | Why |
|---|---|
| `device-frame-mockup` | The catalogue had a browser window and no device at all, and every app landing page needs one. Drawn rather than imaged, so it holds a live component as easily as a screenshot. |
| `store-badge-row` | The layout, hit area and hover for app-store buttons — with the **artwork left as a slot**. |

### On the store badges

Apple and Google both publish badge artwork and require you to use theirs.
Redrawing their marks is not allowed, so this component does not: the default
glyph is a neutral download arrow, deliberately not a platform logo, and the
`icon` slot is where the official file goes. The template uses the plain
version, which is why it looks close to but not identical to the source.

## Palette

Accent `#5d60f7`, background `#121212`, surface `#171717` — all three
converted from the live page's computed Lab values rather than eyeballed. The
headline's second clause carries a violet-to-pink gradient, as the source does.

## Composition

`letter-roll-button` · `store-badge-row` ×2 · `device-frame-mockup` ×3 ·
`feature-outcome-cards` · `testimonial-wall` · `faq-accordion` ·
`cta-banner` · `footer-blocks`

Below 860px the two flanking phones are dropped rather than shrunk — three
frames at phone width is a row of thumbnails nobody can read.

## Copy

Structure recreated; all quotes, answers and figures invented.
