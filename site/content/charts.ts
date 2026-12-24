/**
 * Charts. A shelf of their own because a chart is neither a component you
 * drop in nor a section you paste - it is a rendering of someone's data,
 * with its own hard problem: it is the one UI element that is completely
 * invisible to a screen reader unless you do something about it.
 *
 * Every chart here is plain SVG. The usual answer is a charting library,
 * which is a runtime dependency with its own release cadence - exactly the
 * thing the rest of Garnet avoids.
 */

import { GITHUB } from "@/content/catalogue"

export interface ChartEntry {
  slug: string
  registryName: string
  component: string
  title: string
  tagline: string
  why: string
  fixes: string[]
  dependencies: string[]
}

export const CHARTS: ChartEntry[] = [
  {
    slug: "line",
    registryName: "line-chart",
    component: "LineChart",
    title: "Line chart",
    tagline: "Nice axes, a readout that follows the pointer, and a data table underneath",
    why: "The default chart, and the one where axis labelling goes wrong most visibly. Multi-series, optional area fill, and no dependency — it is about two hundred lines of SVG you can read.",
    fixes: [
      "Axis steps round to 1, 2, 2.5 or 5 times a power of ten. Dividing a raw range by the tick count is how charts end up labelled 0, 237, 474.",
      "The whole chart is repeated as a visually hidden table. A chart is otherwise completely unreadable to a screen reader, and an aria-label summarising the trend is not the same as the figures.",
      "The readout is explicitly not a live region. It changes on every pixel of pointer movement, and announcing that would be unusable — the table is how the data is read non-visually.",
      "Pointer position maps through the same rect for offset and scale, so it stays correct under any page zoom.",
      "Series colours past the first are derived from the accent, so a chart matches the product rather than arriving with its own palette.",
      "X labels drop to every other one past six points, so they never collide.",
    ],
    dependencies: [],
  },
  {
    slug: "bar",
    registryName: "bar-chart",
    component: "BarChart",
    title: "Bar chart",
    tagline: "Grouped or stacked, with hover targets you can actually hit",
    why: "Comparison across categories. The interaction detail that matters is the hit area: most bar charts only respond when the pointer is over the bar itself, which is impossible when a value is near zero.",
    fixes: [
      "Each group has a full-height invisible hit target, so hovering works even where a bar is one pixel tall.",
      "Bars take a fixed fraction of their slot, so adding a category narrows the bars rather than letting them overflow into each other.",
      "Hovering dims the other groups rather than enlarging the hovered one, so nothing moves under the pointer.",
      "Stacked mode accumulates a running offset rather than recomputing each segment, so stacks always close exactly at the total.",
      "The same visually hidden data table as the line chart.",
    ],
    dependencies: [],
  },
  {
    slug: "donut",
    registryName: "donut-chart",
    component: "DonutChart",
    title: "Donut chart",
    tagline: "Arcs that close exactly, and a centre that answers the hover",
    why: "Part-to-whole. Easy to draw badly: the arithmetic for the arcs is where almost every hand-rolled donut develops a hairline gap or a final slice that overshoots.",
    fixes: [
      "Offsets accumulate from a running total rather than each slice computing its own position from a rounded percentage, which is what causes the gap.",
      "Rotated so the first slice starts at twelve o'clock, where every reader expects a donut to begin.",
      "The centre shows the hovered slice's share and falls back to the total, so the middle is never dead space.",
      "Hovering the legend and hovering the arc do the same thing, because people try both.",
      "The same visually hidden data table, with the share as a percentage alongside the raw value.",
    ],
    dependencies: [],
  },
  {
    slug: "area",
    registryName: "area-chart",
    component: "AreaChart",
    title: "Area chart",
    tagline: "Stacked bands that close exactly on the total",
    why: "Volume over time, broken down. The arithmetic is where stacked charts go wrong: each band needs the one below it as its floor, and a band that computes its own offset drifts away from the total by a rounding error per point.",
    fixes: [
      "Gradient ids are scoped per instance with useId, and the colons React puts in that id are stripped - they are legal in an id but break a url(#...) reference. Two of these on one page otherwise share a gradient and the second silently takes the first's colours.",
      "Stacked baselines accumulate from a running total rather than each band computing its own offset, so the bands always close exactly on the total.",
      "Fills are opaque gradients painted back to front, not translucent layers. Stacked translucent bands blend into a colour that appears in no legend.",
      "The readout adds a total row in stacked mode, because the top band's own value is the one thing a stacked chart makes hard to read.",
      "The same visually hidden data table as the other charts, with the total as its own column.",
    ],
    dependencies: [],
  },
  {
    slug: "sparkline",
    registryName: "sparkline",
    component: "Sparkline",
    title: "Sparkline",
    tagline: "Stretched to any box and still one and a half pixels",
    why: "A chart small enough to sit in a table cell or a sentence, with no axes and no interaction. It is stretched to whatever space it is given, which is exactly what breaks the usual implementation.",
    fixes: [
      "vector-effect: non-scaling-stroke. With preserveAspectRatio set to none the viewBox is stretched to the element's box and a plain stroke stretches with it, so a wide short sparkline draws a line that is thick horizontally and hairline vertically.",
      "A flat series has a zero range. Dividing by it puts every point at NaN and the line vanishes, so a flat series is drawn down the middle, which is what it means.",
      "label is a required prop, not an optional one. A sparkline is usually the only representation of its numbers on the page, so without it a screen reader reaches the cell and finds nothing at all.",
      "Geometry is inset by the stroke's half-width, so the highest and lowest points are not clipped by the edge of the box.",
      "Extreme markers point at the minimum and maximum, which is the question a sparkline is usually asked.",
    ],
    dependencies: [],
  },
  {
    slug: "gauge",
    registryName: "radial-gauge",
    component: "RadialGauge",
    title: "Radial gauge",
    tagline: "An arc path, not a dash-offset circle",
    why: "A single number against a range. The usual implementation strokes a full circle and hides part of it with stroke-dasharray, which means working out the circumference and then what fraction of it the gauge's sweep covers. Getting that second step slightly wrong is why so many gauges read a few percent off at the ends.",
    fixes: [
      "The arc is a path, so there is no circumference arithmetic to get wrong. The geometry is the value.",
      "At exactly zero the arc is not drawn at all. A zero-length path with a round cap renders nothing in some browsers and a stray dot in others, so a gauge at 0% shows a dot that looks like a small value.",
      "The value is clamped, so something past the end does not wrap around and something below the start does not draw backwards.",
      "role=meter with the value, min and max on it, so the number is read without a visually hidden duplicate elsewhere in the page.",
      "The transition is dropped under prefers-reduced-motion rather than animating regardless.",
    ],
    dependencies: [],
  },
  {
    slug: "waterfall",
    registryName: "waterfall-chart",
    component: "WaterfallChart",
    title: "Waterfall chart",
    tagline: "Says so when the bars do not add up to the total",
    why: "How an opening figure becomes a closing one. Its characteristic failure is invisible: if the contributions do not reconcile with the stated total, every bar is still drawn at a plausible height and the chart lies with a straight face. Nothing about looking at it reveals the discrepancy, so this one computes it.",
    fixes: [
      "The stated total is checked against the running sum and the difference is surfaced, not swallowed. This is the one failure mode that makes a waterfall worthless and the one you cannot catch by eye.",
      "A stated total carries forward to the steps after it. The chart shows the figure it was given and flags the disagreement rather than quietly substituting its own arithmetic.",
      "An opening total is treated as a baseline, not a failed reconciliation \u2014 nothing precedes it, so there is no arithmetic for it to disagree with.",
      "Reconciliation uses an epsilon. 0.1 + 0.2 is 0.30000000000000004, and a strict comparison would report a perfectly correct chart as broken.",
      "Direction is carried by the sign, by the label and by a hatch on the bar \u2014 not by hue alone. Red against green is precisely the pair the commonest colour blindness cannot separate.",
      "The layout is a pure function in the utils shelf with its own tests, so the arithmetic that makes the chart trustworthy is itself checked.",
      "The whole thing repeats as a visually hidden table carrying both the change and the running total at every step.",
    ],
    dependencies: [],
  },
  {
    slug: "scatter",
    registryName: "scatter-plot",
    component: "ScatterPlot",
    title: "Scatter plot",
    tagline: "A readout you can actually hit, and overlap you can actually see",
    why: "One of the four chart types everything else is built from, and the one most often shipped as decoration. Two things break it: five-pixel dots are not a pointer target, so the readout never fires where the reader aims; and opaque dots hide each other, so the densest part of the data looks identical to the sparsest.",
    fixes: [
      "The readout finds the nearest point in screen space within a 26px radius, rather than relying on hovering the dot itself. A 5px circle is not a hit target on any input, and least of all on a touchscreen.",
      "Nearest is measured in screen space, not data space. The axes carry different units at different scales, so distance in the data is not distance to the reader\u2019s pointer and picks the wrong point.",
      "Pointer position maps through the same rect for offset and scale, so the hit test stays correct under page zoom and at any rendered size.",
      "Dots are semi-transparent, so overlapping points read as denser rather than concealing one another \u2014 which is the failure mode that makes a scatter plot look like it has fewer observations than it does.",
      "Axis steps round to 1, 2, 2.5 or 5 times a power of ten, so the labels are numbers a person would have chosen.",
      "Zero is never forced. The axis rounds outward from the data to the nearest nice step, which often lands on zero anyway and sometimes should not \u2014 a cloud living between 40 and 60 is flattened into a meaningless line by a forced origin. zeroBased is there when you do want it, as a decision rather than a default.",
      "The whole thing repeats as a visually hidden table, and the image label carries the point count and both ranges, so the shape is available before the figures are.",
      "The readout is not a live region. It changes on every pixel of movement, and announcing that would be unusable \u2014 the table is how this is read without sight.",
    ],
    dependencies: [],
  },
  {
    slug: "funnel",
    registryName: "funnel-chart",
    component: "FunnelChart",
    title: "Funnel chart",
    tagline: "Says which number each percentage divides by",
    why: "Conversion funnels sit behind the paywall in most analytics kits, and the paid ones share a flaw with the free ones: a bare percentage against each stage. \u201c32%\u201d is two completely different claims depending on whether it divides by the stage above or by the top of the funnel, and a reader cannot tell which they are being shown.",
    fixes: [
      "Both rates are given and each is named \u2014 share of previous stage and share of entry stage. One bare percentage per row is ambiguous, and the two diverge quickly: a stage can be 80% of the one above it and 12% of the top.",
      "Stages are rectangles whose width is proportional to the value, not tapering trapezoids. A trapezoid encodes the drop as an area, and the eye reads area, so a stage that halves looks like it fell much further than half.",
      "Percentages carry one decimal only when it earns it \u2014 25% rather than 25.0%, but 2.4% rather than 2%, because rounding a small conversion rate to a whole number can halve it.",
      "An empty funnel divides by nothing and prints a dash instead of NaN, which is what a zero top stage produces in the obvious implementation.",
      "The whole thing is repeated as a visually hidden table with both rates as their own columns, because the chart itself is a stack of divs and reads as nothing at all.",
      "The bars grow only under prefers-reduced-motion: no-preference, so the hidden starting state cannot leave a reduced-motion reader looking at a chart stuck at zero width.",
    ],
    dependencies: [],
  },
  {
    slug: "heatmap",
    registryName: "calendar-heatmap",
    component: "CalendarHeatmap",
    title: "Calendar heatmap",
    tagline: "Days that land on the day they name",
    why: "A year of daily values as a grid. The bug almost every implementation ships is in the first line that touches a date, and it is invisible to anyone building east of Greenwich.",
    fixes: [
      "Dates are parsed with the numeric constructor, not new Date(string). A bare YYYY-MM-DD is specified to parse as UTC midnight, so anywhere west of Greenwich it is the previous day locally and every cell in the grid is off by one.",
      "Keys are written back the same way. toISOString() converts to UTC first, which reintroduces the identical bug on the way out.",
      "The first column is padded back to the start of its week, so every row is one weekday the whole way across. Without it the rows mean nothing.",
      "Zero is its own level rather than the bottom of the scale, so a day where nothing happened does not look like a day where a little did.",
      "Each column is attributed to the month holding its midweek day, not its first. A column straddling a boundary belongs to whichever month owns most of it, so a two-day sliver of the old month cannot claim the leading label and crowd out the real one. Labels that would collide are dropped.",
      "The screen reader alternative is a summary by month. A table of 365 rows is technically accessible and practically unusable.",
    ],
    dependencies: [],
  },
]

export const chartCommand = (c: ChartEntry) =>
  `npx shadcn@latest add ${GITHUB}/${c.registryName}`

export const chartBySlug = (slug: string) => CHARTS.find((c) => c.slug === slug)
