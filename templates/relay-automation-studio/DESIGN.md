# Relay Automation Workflow Studio (`relay-automation-studio`)

- **Reference shape:** n8n and LangGraph Studio. Notably, shadcn.io Pro has **no** app-shell template at all — its fourteen Pro templates are all marketing pages — so this shape is uncontested rather than imitated.
- **Visual System:** Cool slate workspace — `#0b0d0e` canvas, `#111416` / `#171b1e` surfaces, `rgba(238, 242, 243, 0.1)` hairlines, `#eef2f3` ink, `#97a3a6` / `#647075` secondary, **`#3ddbd9`** teal accent, with `#3dd68c` / `#f5a524` / `#e5484d` for run health. `--accent` is re-scoped on the root so composed components adopt the teal.
- **Category:** AI Workflow & Node Canvas
- **Status:** Production Ready. Source of truth is `site/components/templates/relay-automation-studio.{tsx,css}`; published to the registry as `relay-automation-studio`.
- **Typography:** This is a tool, not a page — there is no display type. Body is the site sans at 12–13.5px; monospace carries the breadcrumb, run ids, the cron expression, hints and every number.

## Shell

A three-row grid pinned to the viewport: top bar, body, dock. The body is itself three columns — a collapsible workflow rail, the centre stage, and a fixed 338px inspector. Each region scrolls inside itself rather than the page scrolling, which is what makes it read as an application instead of a document.

1. **Top bar:** rail toggle, brand, breadcrumb, a run-health pill that flips between `healthy` and `degraded`, and the dock toggle beside Deploy.
2. **Workflow rail (`TreeView`):** Production / Staging / Archive, where Archive is a `lazy` node that fetches its children on expand after a 420ms delay — the one place the template demonstrates asynchronous tree loading.
3. **Centre (`ZoomPanCanvas` + `WorkflowBuilder`):** A dotted-grid canvas carrying the five-node pipeline, zoomable and pannable. Tabs switch it to Runs or Payload.
4. **Runs (`ResizableSplitPanes` + `DataGrid` + `LatencyBreakdownWaterfall`):** A run table on the left, exportable to CSV, paired with the latency waterfall for the selected run — a draggable split between them.
5. **Payload (`JsonPlayground`):** The event body as a searchable tree with copyable JSON pointers.
6. **Inspector:** three tabs. `CronBuilder` for the timer that backstops a missed webhook, `WebhookLog` for the last four deliveries with their HMAC badges and backoff attempts, and a second `JsonPlayground` scoped to the selected node's input.
7. **Alert (`RetryBackoffBanner`):** Surfaces over the canvas while a delivery is retrying, and dismissing it flips the top bar's health pill.
8. **Dock (`AgentExecutionTimeline`):** Collapsible execution trace for the current run, capped at `min(268px, 28svh)`.

## Motion

The rail and dock animate on width and height springs with `AnimatePresence`, so collapsing either is a movement rather than a jump. Everything else is the components' own motion. Both shell animations collapse to a 0.1s opacity fade under `useReducedMotion`, and the stylesheet drops the remaining transitions under `prefers-reduced-motion`.

## The short-viewport problem

A three-region IDE with a dock needs vertical room. Pinned to the viewport on a short screen the centre stage was being crushed to 24px — technically correct, visually useless. Below `max-height: 760px` the shell stops pinning itself: the page scrolls, the regions stop clipping, and the canvas takes a 400px floor. A scrollbar on a laptop is a better outcome than a 24px canvas, and this is the kind of thing that only shows up when a template is actually rendered rather than reasoned about.

## Components this template unblocked

Relay was the one roadmap template whose two blocking components — `cron-schedule-builder` and `webhook-delivery-log` — were both built earlier in the same session as part of the forty-component roadmap pass. Nothing new had to be written for it.
