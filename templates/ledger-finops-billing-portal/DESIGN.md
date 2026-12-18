# Ledger — FinOps & Billing Portal

A billing and cost-analytics portal for a usage-priced AI platform. The
recreation target is the gap between what Stripe Billing shows you (what you
owe, after the fact) and what a chart library shows you (a line, with no
opinion). Neither answers the question a FinOps portal exists to answer:
*given today's run rate, does this month overshoot the budget?*

## Shape

A dashboard shell, not a landing page:

```
┌─ period bar ─────────────────────────────── flag · export · pay ─┐
├─ live meters ──────────────────────┬─ streaming sparkline ───────┤
├─ tabs ─────────────────────────────┬────────────────────────────┤
│  stage (scrolls)                   │  rate-limit rail            │
│  Overview / Breakdown /            │  (collapsible)              │
│  Invoices / Plan & ROI             │                             │
└────────────────────────────────────┴────────────────────────────┘
```

Three rows, fixed to `100svh`, with the stage as the only scrolling region —
the meters and the period bar never leave. Below `820px` of viewport height
the shell unpins and the page scrolls instead; a meter strip plus a tabbed
stage plus a rail genuinely does not fit a laptop in a half-height window, and
pretending otherwise crushes the stage to nothing.

## Layout note: flex, not grid

`.gt-ldg__body` is flex. A grid `auto` track sizes to the rail's *max-content*
width, which starves the main column — the same trap that cost time in
SyncBoard and Orbit. `flex: 1 1 auto` on main plus `flex: 0 0 auto` on the
rail gives the arithmetic that actually holds: 942 + 320 = 1262.

The rail animates its `width` under `AnimatePresence`, so its inner
`.gt-ldg__rail-in` is pinned to `320px` — the content must not reflow while
the container is mid-spring, or the text re-wraps on every frame.

## The forecast is the argument

The burn data steps up after day 10 (318/day → 486/day) so the month genuinely
overshoots: $7,554 spent of a $12,000 budget — comfortable, 61% through the
month — but a $486/day trailing rate projects $13,386, over by $1,386. Spend
*to date* says fine; spend *forecast* says intervene. That is the whole reason
the component colours its card from the forecast rather than the total, and the
header flag agrees with the chart rather than contradicting it.

## Composition

| Component | Role |
|---|---|
| `live-value-pulse` ×3 | Spend today, calls/min, cost per 1k — odometers that flash on change |
| `animated-sparkline` | Continuous inference-spend trace in the meter strip |
| `budget-burn-forecast` | Cumulative spend, dashed projection, budget rule |
| `cost-usage-dashboard` | Breakdown by team, model and user with a budget alert |
| `pivot-table` | The same records re-cut by region / team / model, spend or runs |
| `data-grid` | Invoice history, sortable, CSV export |
| `renewal-ledger-calendar` | Scheduled charges — twice, full in the Invoices tab and trimmed in the rail |
| `usage-pricing-card` | Current plan with a seat slider and annual discount |
| `interactive-roi-calculator` | Consumer-supplied `compute`; the template owns the model, not the component |
| `quota-rate-limit` | Live request budget with a graceful-degradation route |

## Accent

`#f0b429` — amber, the one unused accent across the twelve templates, and the
right read for money. Re-scoped at the shell (`--accent`) so every composed
component picks it up without a prop.

`live-value-pulse` keeps `trendTone="delta"` on the money meters: up/down
should read as emerald/rose there, not as the brand colour. The calls/min
meter uses `trendTone="accent"` because a throughput change has no good or bad
direction.
