# Zel — Freelance Designer Portfolio

Recreation of the shadcn Pro template **Zel Designs**
(https://www.shadcn.io/demos/zel).

## The shape

Ink on paper. No accent colour in the usual sense — `--accent` is `#070707`,
the same as the text — and every bit of emphasis comes from scale instead:
a 104px headline at **weight 400** (large and light, not large and bold), and
the designer's name running edge to edge as a ground line at up to 200px in
12% black.

Sections are marked `01`, `02`, `/03`, `/04` in mono, exactly as the source
numbers them, with the slash appearing partway down.

## Extending rather than duplicating

The source reveals its About paragraph **one character at a time** on scroll.
Garnet already had `scroll-text-reveal`, but it scrubbed words. Rather than
ship a near-identical `scroll-char-reveal` beside it, the existing component
gained a `granularity` prop (`"word" | "char"`). One component, two
behaviours, and every existing usage unchanged.

Two things that only show up at character granularity:

- Each token carries no trailing space, so the **space characters are
  themselves tokens**. They need `white-space: pre-wrap` — `pre` preserves the
  space but suppresses the line-break opportunity at it, and the paragraph
  runs off the side in a single line.
- It is one DOM element per character. Fine for a sentence; the prop
  documentation says to keep the text short for exactly this reason.

## The bug worth recording

The hero is a grid containing the name marquee, which is one `nowrap` line at
200px. The implicit `auto` track sized itself to that line's max-content —
**5655px** — and dragged the headline out to the same width. `overflow-x:
clip` on the root hid the overflow, so the page looked merely "missing a
headline" rather than "five times too wide".

The real symptom was elsewhere: `whileInView` never fired anywhere on the
page. Motion's default `amount: 0.3` needs 30% of the element in view, and
only `1272 / 5655 = 22.5%` of each child was on screen. Predicted ratio 0.225,
observed 0.223.

`grid-template-columns: minmax(0, 1fr)` fixes it. This is the third time in
this library a content-sized grid track has caused a layout failure
(SyncBoard, Orbit, now Zel) — the rule is to never leave a track implicit when
a child can be wider than the viewport.

## New component

`project-index-table` — a portfolio as an index rather than a card grid, with
the preview panel trailing the pointer on a spring. One panel is reused across
all rows: mounting a panel per row restarts the spring on every hover, which
reads as a jump. The panel is offset to the right of the cursor rather than
centred on it, because centred covers the row name you are trying to read.

## Composition

`pill-navbar` · `copy-button` ×2 · `marquee` · `scroll-text-reveal`
(char) · `project-index-table` · `numbered-quote-carousel`

## Copy

Structure recreated; all names, projects and quotes invented.

## A note on the performance numbers

The forced-reflow probe used across these templates reads 0.02–0.14 ms, and
that spread is **noise, not signal**. Tested directly on this page: with the
209-character scrub present the probe read 0.022 ms; with the paragraph
detached it read 0.048 ms; restored, 0.025 ms. Removing work made it
"slower", which is the tell.

So the probe is not a way to rank templates against each other. What it does
reliably show is the absence of pathology, and that is what it is used for:

- **long tasks on a warm scroll** — a real measure, 0 on every template
- **cumulative layout shift** — real, 0 here
- **layout-triggering animations** — static, and the one worth acting on

True frame rate cannot be measured from this automation context at all:
`requestAnimationFrame` is throttled to ~1 fps whether the page is heavy or
nearly empty, so any FPS figure taken this way would be fiction.
