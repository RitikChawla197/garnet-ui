# Prodexa — Workspace SaaS

Recreation of the shadcn Pro template **Prodexa**
(https://www.shadcn.io/demos/prodexa).

## The first one that needed nothing new

Six templates in, this is the first recreation that required **no new
components**. The hero's whole idea — collaborative cursors with name tags
drifting around the page — was already in the catalogue as `presence-cursors`.

What it needed instead was *unwrapping*. `presence-cursors` ships as a
344×156 demo card with a fake document behind the pointers, which is right for
a component page and wrong for a fold. The template strips the card chrome and
hides the document, then lets the surface fill:

```css
.gt-prd__cursors .rg-pcs { max-width: none; width: 100%; height: 100%; }
.gt-prd__cursors .rg-pcs__surface { height: 100%; border-radius: 0; box-shadow: none; }
.gt-prd__cursors .rg-pcs__doc { display: none; }
```

Scoped to the template; the component is untouched. The cursor layer is
`pointer-events: none`, verified rather than assumed — a name tag sits over
the primary call to action, and `elementFromPoint` at the button's centre
returns the button.

## A real component bug this flushed out

`device-frame-mockup` (written for Chatly the day before) styled its content
slot as:

```css
.rg-dfm__content > * { width: 100%; height: 100%; object-fit: cover; display: block; }
```

That `display: block` is there so an `<img>` fills the screen — and it
silently clobbers any child that sets its own layout. The three-column board
put inside the frame rendered as **one stacked column**, with
`grid-template-columns` present and `display` computing to `block`.

Fixed in the component: the fill rule stays on every child, but `display:
block` and `object-fit` are now scoped to replaced elements (`img`, `video`,
`picture`, `canvas`, `svg`). Anything else keeps the layout it declares.

## Browser frame, not a tablet

The board first went into a portrait tablet, which made three columns
unreadable and left most of a 924px-tall frame empty. A kanban board is a
desktop view, so it moved to `browser-window-mockup` — which already existed,
already had a children slot and already had light mode.

## Light mode

Two more components gained a light override here: `integration-tile` and
`interactive-grid-pattern`. That brings the running total to seven fixed
across the light templates, out of the 64 originally found without one.

## The second bug, and the measurable one

`presence-cursors` animated its pointers with `left` / `top`:

```js
animate={{ left: `${pos.x}%`, top: `${pos.y}%`, … }}   // and will-change: left, top
```

Both are layout properties. Every cursor move relaid out the page and
registered as **cumulative layout shift** — invisible in a 344×156 card,
and 15 shifts totalling **CLS 0.0934** once the same component fills a fold.
Every single shift source on the page traced back to `rg-pcs__cursor`.

Rewritten to animate a transform instead. The surface is measured with a
`ResizeObserver` so authored percentages can become pixel translations, the
cursor is anchored at `top: 0; left: 0`, and `will-change` becomes
`transform, opacity`.

| | before | after |
|---|---|---|
| CLS | 0.0934 | **0.0047** |
| shift sources | `rg-pcs__cursor` ×15 | one hero reveal |

Fixed in the component, so every consumer gets it.

## Composition

`presence-cursors` · `letter-roll-button` ×3 · `browser-window-mockup` ·
`number-ticker` ×3 · `feature-outcome-cards` · `integration-tile` ×8 ·
`testimonial-wall` · `pricing-table` · `faq-accordion` · `cta-banner` ·
`footer-blocks`

## Copy

Structure recreated; all quotes, figures and answers invented.
