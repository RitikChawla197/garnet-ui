# Reframe — Agency & Product Studio

Recreation of the shadcn Pro template **Reframe Labs**
(https://www.shadcn.io/demos/reframe), one of the fourteen Pro templates and
one of the five portfolio/agency shapes in that tier.

## Why this one, and what it cost

Reframe is the first **light** page in Garnet. Twelve templates in, every one
had been dark, which meant the library had never been tested against a white
background in anger. It failed: `pricing-table` and `testimonial-wall` ship no
light override at all, and both rendered as near-black cards with
near-invisible text in the middle of a white page.

The fix went into the components, not the template. Both now carry a
`html.light` / `[data-theme="light"]` block, so the next light page starts from
a working base instead of repeating the patch. That is the real deliverable
here; the layout was the easy part.

The template root carries `data-theme="light"`, which is what flips every
composed component that has an override — the same mechanism the component
docs pages use, rather than a bespoke theming path.

## Source palette

The accent was taken off the live page rather than guessed: the computed value
is `lab(40.3779 32.21 -87.4064)`, which converts to **`#0058f2`**. Re-scoped at
the shell as `--accent` so composed components pick it up without a prop.

The display face is set very tight — `-0.05em` at clamp(38px, 7vw, 68px),
line-height 0.99 — matching the posture of the original's Montserrat 600 at
`-3px`.

## New components

Three pieces of the source had no equivalent in the catalogue:

| Component | What the source does |
|---|---|
| `letter-roll-button` | The CTA label leaves one character at a time while a duplicate rolls in. The original shreds the label into spans, which is why it reads as eleven letters to a screen reader; this version keeps the real label in a visually-hidden span and marks the glyphs `aria-hidden`. |
| `numbered-inquiry-form` | The contact section is numbered questions with underline fields, not stacked boxes. Submitting with gaps moves focus to the first unanswered question rather than just reddening it. |
| `case-study-result-card` | Portfolio rows that lead with the number the work moved, in its own column, instead of a screenshot. |

## Composition

`announcement-pill` · `letter-roll-button` ×3 · `logo-wall` ·
`testimonial-wall` (marquee, 2 rows) · `feature-outcome-cards` ·
`case-study-result-card` ×4 · `cta-banner` · `pricing-table` ·
`numbered-inquiry-form` · `footer-blocks`

## Copy

The structure is recreated; the words are not. All client names, quotes, case
studies and figures are invented for this template rather than lifted from the
original page.
