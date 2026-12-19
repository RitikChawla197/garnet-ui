# Arete — Creative Developer Portfolio

Recreation of the shadcn Pro template **Arete**
(https://www.shadcn.io/demos/arete).

## The shape

The loud counterpart to Zel. Where that one is ink on paper with no accent at
all, this is pure `#000`, a single electric blue, and type set far past
comfortable: the source runs its headline at **192px with -9.6px tracking**
(weight 500), and this holds the same ratio at `clamp(46px, 15.5vw, 184px)`
and `-0.052em`.

Accent `#2577ff`, taken off the live page as the most-used saturated colour
(13 occurrences). The source also carries `#ffa600` and `#ff3530` as rare
seconds; only the amber is kept here, as `--art-warn`.

## New component

`floating-intro-bubble` — the corner picture-in-picture that introduces the
person behind the site. The source builds it as a fixed div with an
autoplaying video, which is fine until it covers half the content on a phone
and cannot be dismissed. The component:

- **mounts on a delay** rather than rendering hidden, so it costs nothing
  until it is due
- takes the media as a **slot**, and falls back to initials on an accent wash
  rather than an empty frame, so the template ships with no video asset
- **hides itself below 720px**, where a corner bubble covers the thing it is
  meant to support
- can be dismissed, and the greeting chip springs in a beat behind the frame
  rather than with it

## Marquees and grid tracks

Three marquees on this page — the now-creating ticker, the BOOK A CALL band,
and the testimonial wall. Every container holding one is pinned to
`minmax(0, 1fr)`, never left implicit. Zel's DESIGN.md records why: a `nowrap`
marquee line sizes an `auto` track to its max-content and drags every sibling
out with it, which silently breaks `whileInView` across the whole page.

Verified here rather than assumed: body 1262, hero 1190, ticker track 1130,
CTA marquee 1262. Nothing exceeds the viewport.

## Composition

`marquee` ×2 · `letter-roll-button` ×2 · `floating-intro-bubble` ·
`number-ticker` ×6 · `logo-wall` · `case-study-result-card` ×3 ·
`testimonial-wall` · `footer-blocks`

## Copy

Structure recreated; all clients, projects, figures and quotes invented.
