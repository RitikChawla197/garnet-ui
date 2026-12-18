# Apex DevTools & API Playground (`apex-devtools-playground`)

- **Reference shape:** Postman, Scalar and the eval-tool tier. As with Relay, shadcn.io Pro has no equivalent — its Pro tier is fourteen marketing pages — so this competes with paid desktop tooling rather than with another component library.
- **Visual System:** Terminal-leaning dark — `#0a0b09` canvas, `#11130f` / `#171a14` surfaces, `rgba(238, 242, 233, 0.1)` hairlines, `#eef2e9` ink, `#9ca597` / `#697061` secondary, **`#a3e635`** lime accent. `--accent` is re-scoped on the root. Methods are colour-hinted in the picker: lime for the default, green for GET, red for DELETE.
- **Category:** Developer IDE & Benchmarks
- **Status:** Production Ready. Source of truth is `site/components/templates/apex-devtools-playground.{tsx,css}`; published to the registry as `apex-devtools-playground`.
- **Typography:** Monospace does the heavy lifting — URL, method, endpoint labels, headers, timings, every number. The sans is only used for tab labels, pane headings and prose.

## Shell

Three rows pinned to the viewport — URL bar, body, console — with the body split into a collapsible endpoint rail, a tabbed stage, and a 330px request inspector.

1. **URL bar:** method picker, editable URL and Send fused into one control with internal dividers rather than three separate fields. Submitting runs an async send and returns to the Response tab.
2. **Endpoint rail (`TreeView`):** v1, v2 beta and a `lazy` Deprecated group that fetches two 410 routes on expand. Labels are monospaced and ellipsised.
3. **Response (`ApiResponseExplorer` + `JsonPlayground`):** status, duration and size with Body / Headers / Timing tabs — including `server-timing` parsed into phases — over a searchable JSON tree of the body.
4. **Benchmarks (`DataGrid` + `LatencyBreakdownWaterfall` + `EvaluationScorecard`):** five routes with p50, p95, throughput and error rate, exportable to CSV; a waterfall that calls out inference as 63% of the 342ms; and a weighted prompt scorecard across three versions against a 3.5 pass threshold.
5. **Request diff (`DiffSplitViewer`):** the request body between the last two sends, LCS-aligned so adding a system message and a tools array does not mark the whole file changed.
6. **MCP tools (`McpInspector`):** the three tools this deployment exposes, with enum chips, a boolean switch, a live JSON-RPC preview and Invoke held shut until `tier` is supplied.
7. **Request inspector (`TokenMeter` + `JsonPlayground`):** context budget with cost, and the outgoing body as a tree.
8. **Console (`AnimatedTerminal`):** the send typed out character by character with the response summary beneath it.

## Motion

The rail and console animate on width and height springs under `AnimatePresence`; the terminal types its own command. Both shell animations fall back to a 0.1s fade under `useReducedMotion`, and the stylesheet drops the remaining transitions under `prefers-reduced-motion`.

## Component built for this template

**`diff-split-viewer`** did not exist and was built here, then published as an ordinary catalogue item. It runs a longest-common-subsequence pass over the lines and zips runs of removals against runs of additions into paired rows, which is what keeps the two columns aligned when a line is inserted — the failure mode of every naive diff. Past 1,200 lines the quadratic table is abandoned for a positional compare rather than locking the tab up.

## Page-scale notes

Same lesson as Relay: below `max-height: 760px` the shell stops pinning itself to the viewport and lets the page scroll, because a tabbed IDE with a console dock has nothing left to give the stage on a short screen.
