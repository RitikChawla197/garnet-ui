# Studio IX — MVP Studio

Recreation of the shadcn Pro template **Studio IX**
(https://www.shadcn.io/demos/studio-ix).

## Second in a row with nothing new

Prodexa was the first recreation that needed no new components. This is the
second, which is roughly the point at which a catalogue starts paying for
itself. Everything the source does was already in the library:

- the capsule-wrapped headline phrase → `text-highlighter`, marker variant
- the six-week process → `milestone-beam-timeline`
- the scarcity badge → `announcement-pill`
- projects, founders, pricing, FAQ → components built for earlier templates

The capsule is the only one that needed persuading. `text-highlighter` draws
a marker band behind the text; turning its radius to `999px` and filling it
with the accent gives exactly the solid lozenge the source wraps its second
line in. Two lines of template CSS, no component change.

## The hero mistake worth recording

The first attempt split the fold into two columns — headline left, supporting
copy right — because that is what the source *looks* like. The headline got
~683px of a 1190px row and every line wrapped twice, turning four lines into
seven and pushing the capsule off the fold.

The source's headline is full-bleed; the copy sits beside the one *short*
line rather than in a column of its own. Rather than overlap two grid items
to fake that, the headline here takes the whole width and the copy sits
underneath on the right. Same character, no overlap to go wrong at a width
nobody tested.

Verified after: h1 1190px, four lines at 79px each, `singleLineEach: true`.

## Palette

Accent `#455ce9`, sampled off the live page as the most-used saturated colour
(23 occurrences), with `#0319d5` as the deep second. Pure black ground,
everything uppercase at weight 700 with -0.045em tracking.

## Composition

`announcement-pill` · `text-highlighter` · `letter-roll-button` ×3 ·
`number-ticker` ×4 · `logo-wall` · `milestone-beam-timeline` ·
`case-study-result-card` ×3 · `testimonial-wall` · `pricing-table` ·
`faq-accordion` · `footer-blocks`

## Copy

Structure recreated; all clients, figures, quotes and answers invented.
