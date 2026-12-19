# Lightbox — Custom AI Studio

Recreation of the shadcn Pro template **Lightbox**
(https://www.shadcn.io/demos/lightbox).

## The one idea worth stealing

Of the fourteen Pro templates, Lightbox is the only one that makes the fold a
different world from the body: a near-black hero with a fluid gradient behind
it, and then a white page underneath. Everything else in the tier is dark
throughout or light throughout.

That turned out to be the real problem to solve. Garnet components carry their
light styling behind `html.light` / `[data-theme="light"]`, and the previous
two light templates simply set `data-theme="light"` on the root. Here the root
cannot: the hero has to stay dark.

**Light is declared per section instead.** The dark zone is a plain wrapper
with no theme attribute, and each light-body section carries
`data-theme="light"` itself. Setting `--fg` alone does not work — the FAQ and
the media wall key off the attribute for their own token blocks, and without it
they rendered a black card and near-invisible tiles in the middle of a white
page.

## No video

The source paints the fold with a **1920×1200 looping video**. This uses
`aurora-beams` instead, so the template ships with no asset to license, host or
wait for.

One adjustment was needed: `aurora-beams` caps its content slot at **280px**,
which is correct for the compact demo card it was designed as and far too
narrow for a full-bleed hero — the 66px headline wrapped to one word per line.
Widened to 920px in the template rather than in the component, so existing
usages are untouched.

## New component

`alternating-feature-rows` — copy one side, media the other, flipping each row.
The catalogue had a bento, a card grid and a media wall but not the oldest
marketing layout there is. Copy and media animate in from opposite sides so
the row assembles inward rather than sliding as one block, and both columns
are `minmax(0, 1fr)` so a media slot holding a live component cannot size the
track.

Below 820px the media moves above the copy on **every** row rather than
alternating, which would otherwise leave a column of orphaned pictures.

## Palette

Accent `#b1d134`, sampled off the live page as the most-used saturated colour.
The eyebrows use a darkened `#7f9c1f` instead — lime at 10px on white is
unreadable, which is a thing the source gets away with only because its
eyebrows sit on dark.

## Composition

`aurora-beams` · `letter-roll-button` ×2 · `number-ticker` ×3 ·
`angled-media-wall` · `alternating-feature-rows` · `logo-wall` ·
`faq-accordion` · `cta-banner` · `footer-blocks`

## Copy

Structure recreated; all clients, figures and answers invented.
