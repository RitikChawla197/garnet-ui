# Spherule — Social Growth SaaS

Recreation of the shadcn Pro template **Spherule**
(https://www.shadcn.io/demos/spherule) — one of the six SaaS-landing shapes in
the Pro tier.

## What the source does, and what is different here

The hero floats engagement pills — likes, comments, follower counts — around a
photograph of a creator. In the original every one of those pills is a flat
PNG. That means they cannot be themed, cannot be localised, go soft on a
retina display and add nine image requests to the hero.

`floating-proof-badges` rebuilds them as DOM. Each badge is placed as a
percentage of the frame so the arrangement survives any width, and each drifts
on its own duration and phase — no two ever pulse together, which is what
gives an image-based version away. Scale rides a CSS variable rather than the
transform, because the drift animation owns `y` and would otherwise clobber it.

The subject they orbit is a **live counter**, not a stock photo. The template
therefore ships with no image dependency at all — nothing to license, nothing
to swap out before you use it.

## Light mode, continued

Reframe exposed that Garnet's components were dark-only. Spherule needed two
more: `faq-accordion` and `number-ticker` both rendered near-white text on a
white page. Both now carry a light override in the component.

A sweep of the catalogue found **64 components with a near-white foreground and
no light override**. Spherule and Reframe between them fixed five. The rest are
only a problem for a light page, and are listed in the session notes rather
than fixed blind.

## Palette

Accent `#ff3040`, sampled off the live page (the most-used saturated red,
appearing 13 times). The hero sits on a `#fff5f5` wash with a radial tint of
the accent; everything below is white with `#fff5f5` bands.

## Composition

`promo-bar` · `announcement-pill` · `letter-roll-button` ×4 ·
`floating-proof-badges` · `number-ticker` ×2 · `feature-outcome-cards` ·
`case-study-result-card` ×2 · `pricing-table` · `faq-accordion` ·
`testimonial-wall` · `footer-blocks`

## Copy

Structure recreated; words invented. Nothing is lifted from the original page.
