# Culio — Coming Soon

Recreation of the shadcn Pro template **Culio**
(https://www.shadcn.io/demos/culio) — the smallest page in the Pro tier at
**701px of scroll height**. One screen, nothing below the fold.

## New component

`hatched-frame` — the diagonal-hatch edge bands and L-shaped corner
registration marks that make a page read as a technical drawing. The source
ships them as background artwork; here:

- **one `repeating-linear-gradient` is reused on every edge**, so angle,
  pitch and thickness are variables rather than four hand-tuned images
- **crop marks are two borders per corner**, which is why they stay exactly
  hairline at any zoom instead of blurring like a scaled PNG
- **every colour derives from `currentColor`**, so the frame inherits
  whatever it is dropped into and needs no theme of its own
- bands thin from 26px to 18px below 560px, where tape on all four edges
  eats a phone screen

## Sharp corners on purpose

The source gives its call to action `border-radius: 0`. That is not an
oversight — square corners are what stop the page reading as an app and start
it reading as a drawing. Garnet's buttons are squircles by default, so the
template overrides both `border-radius` and `corner-shape` back to near-square.
It is a two-line override that changes the entire character of the page.

## The theming bug worth recording

The root originally set `--fg`, `--muted`, `--line` and `--surface` but **not**
`data-theme="light"`. Components that theme via page tokens (`pill-navbar`,
`integration-tile`) were fine; `waitlist-envelope`, which carries its own
`[data-theme="light"]` block, rendered as a dark grey box in the middle of a
near-white page.

Two theming routes exist in this library and they are not interchangeable:

| Route | Needs |
|---|---|
| Reads page tokens (`var(--fg, …)`) | Set the tokens |
| Own `[data-theme="light"]` block | Set the attribute |

Setting tokens alone covers the first and silently misses the second. Set both.

## Palette

Accent `#ff5400`, ground `#f6f6f6`, ink `#09090b` — all three converted from
the live page's computed Lab values. Headline at weight 400 with -0.05em
tracking, matching the source's 60px/-3px.

## Composition

`hatched-frame` · `letter-roll-button` · `waitlist-envelope` ·
`number-ticker`

Four components for a whole page, which is what a one-screen template should
cost.

## Copy

Structure recreated; the product claim and the counter are invented.
