# Galileo — Fintech Waitlist

Recreation of the shadcn Pro template **Galileo**
(https://www.shadcn.io/demos/galileo).

## The signature, rebuilt

The source rings the word **Access** in its headline with a hand-drawn yellow
loop. It ships that as artwork pinned over the text, sitting on top of a
**6.7MB looping video** of a 3D render.

`scribble-annotation` rebuilds the mark as an SVG path drawn in a 100×50 box
with `preserveAspectRatio="none"`, so it stretches to whatever it wraps
however the headline breaks. Three details make it read as drawn rather than
geometric:

- **the path overshoots its own start** — a closed ellipse looks like a
  shape, an unclosed one with a tail looks like a pen
- **`vectorEffect="non-scaling-stroke"`** — without it, stretching the box to
  a wide word thickens the line horizontally and it stops looking like ink
- **`pathLength` animates 0 → 1**, so it draws rather than appears

Five marks ship: circle, underline, strike, box and arrow. Enclosing shapes
sit behind the text; strike sits over it, which is the one case where
covering the glyphs is the point.

The hero's video is replaced with a radial pool of the accent — same warmth,
nothing to download.

## Yellow is not a text colour

`#ffc815` at 10px on `#f3f3f3` is unreadable. The accent drives the scribble,
the mark and the buttons, where it is a *drawn* colour; small type uses
`--gal-accent-ink: #8a6a00` instead. Third template to need this split, after
Lightbox's lime and MeetingIQ's sky blue — worth noting that a bright accent
sampled off a live page is almost never usable as body or eyebrow type.

## Unwrapping, again

`avatar-group` ships with its own "N active reviewers" pill, which is right on
its component page and wrong next to a waitlist count. Hidden in the template
so only the stack shows, with the count as the template's own line — the same
pattern Prodexa used to unwrap `presence-cursors`.

## Composition

`letter-roll-button` · `avatar-group` · `number-ticker` ·
`scribble-annotation` · `waitlist-envelope` · `alternating-feature-rows` ×2 ·
`bento-feature-showcase` · `faq-accordion` · `cta-banner` · `footer-blocks`

## Copy

Structure recreated; all figures, answers and feature claims invented.
