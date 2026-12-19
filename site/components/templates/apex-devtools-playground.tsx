"use client"

import * as React from "react"
import "./apex-devtools-playground.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { TreeView, type TreeNode } from "@/components/ui/tree-view"
import { ApiResponseExplorer, type ApiResponsePayload } from "@/components/ui/api-response-explorer"
import { JsonPlayground } from "@/components/ui/json-playground"
import { DiffSplitViewer } from "@/components/ui/diff-split-viewer"
import { McpInspector, type McpTool } from "@/components/ui/mcp-tool-inspector"
import { EvaluationScorecard, type EvalCriterion, type EvalVersionData } from "@/components/ui/evaluation-scorecard"
import { LatencyBreakdownWaterfall, type WaterfallStage } from "@/components/ui/latency-breakdown-waterfall"
import { AnimatedTerminal } from "@/components/ui/animated-terminal"
import { TokenMeter } from "@/components/ui/token-meter"
import { DataGrid } from "@/components/ui/data-grid"

/* --------------------------------------------------------------------- data */

const ENDPOINTS: TreeNode[] = [
  {
    id: "v1",
    label: "v1",
    meta: "12",
    children: [
      { id: "e1", label: "POST /completions", meta: "200" },
      { id: "e2", label: "GET /models", meta: "200" },
      { id: "e3", label: "POST /embeddings", meta: "200" },
      { id: "e4", label: "GET /usage", meta: "200" },
      { id: "e5", label: "DELETE /cache", meta: "204" },
    ],
  },
  {
    id: "v2",
    label: "v2 (beta)",
    meta: "5",
    children: [
      { id: "e6", label: "POST /responses", meta: "200" },
      { id: "e7", label: "POST /tools/call", meta: "200" },
      { id: "e8", label: "GET /traces", meta: "200" },
    ],
  },
  { id: "deprecated", label: "Deprecated", meta: "7", lazy: true },
]

const RESPONSE: ApiResponsePayload = {
  status: 200,
  statusText: "OK",
  durationMs: 342,
  sizeLabel: "4.2 KB",
  headers: {
    "content-type": "application/json; charset=utf-8",
    "x-request-id": "req_8f2b91ac",
    "x-ratelimit-remaining": "4821",
    "x-cache": "MISS",
    "server-timing": "db;dur=41, infer;dur=268",
  },
  body: {
    id: "cmpl_8f2b91ac",
    model: "apex-large",
    created: 1772323442,
    choices: [
      { index: 0, finish_reason: "stop", message: { role: "assistant", content: "Rate limits reset hourly." } },
    ],
    usage: { prompt_tokens: 412, completion_tokens: 86, total_tokens: 498 },
  },
  timing: [
    { label: "DNS", ms: 4 },
    { label: "TLS", ms: 21 },
    { label: "TTFB", ms: 268 },
    { label: "Download", ms: 49 },
  ],
}

const BEFORE_JSON = `{
  "model": "apex-large",
  "temperature": 0.7,
  "max_tokens": 512,
  "stream": false,
  "messages": [
    { "role": "user", "content": "What are the rate limits?" }
  ]
}`

const AFTER_JSON = `{
  "model": "apex-large",
  "temperature": 0.2,
  "max_tokens": 512,
  "stream": true,
  "tools": [{ "type": "function", "name": "lookup_limits" }],
  "messages": [
    { "role": "system", "content": "Answer from the docs only." },
    { "role": "user", "content": "What are the rate limits?" }
  ]
}`

const MCP_TOOLS: McpTool[] = [
  {
    name: "lookup_limits",
    description: "Returns the current rate limits for an API key tier.",
    inputSchema: {
      type: "object",
      properties: {
        tier: { type: "string", enum: ["free", "pro", "scale"] },
        verbose: { type: "boolean", description: "Include per-endpoint caps." },
      },
      required: ["tier"],
    },
  },
  {
    name: "search_traces",
    description: "Search request traces by id, status or route.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Request id, route or status." },
        limit: { type: "number", default: 20 },
      },
      required: ["query"],
    },
  },
  {
    name: "purge_cache",
    description: "Drops cached completions for a key prefix.",
    inputSchema: {
      type: "object",
      properties: { prefix: { type: "string" }, dryRun: { type: "boolean" } },
      required: ["prefix"],
    },
  },
]

const CRITERIA: EvalCriterion[] = [
  { id: "c1", label: "Factual accuracy", weight: 3 },
  { id: "c2", label: "Follows the schema", weight: 3 },
  { id: "c3", label: "Latency budget", weight: 2 },
  { id: "c4", label: "Cost per call", weight: 1 },
  { id: "c5", label: "Refusal handling", weight: 2 },
]

const VERSIONS: EvalVersionData[] = [
  { id: "v-a", label: "prompt v3", scores: { c1: 4, c2: 5, c3: 3, c4: 4, c5: 3 } },
  { id: "v-b", label: "prompt v4", scores: { c1: 5, c2: 5, c3: 4, c4: 3, c5: 5 } },
  { id: "v-c", label: "prompt v4 + tools", scores: { c1: 5, c2: 4, c3: 2, c4: 2, c5: 5 } },
]

const STAGES: WaterfallStage[] = [
  { id: "s1", label: "DNS + TLS", tone: "retrieval", startMs: 0, durationMs: 25, detail: "Cold connection" },
  { id: "s2", label: "Request queue", tone: "post", startMs: 25, durationMs: 11, detail: "Admission control" },
  { id: "s3", label: "Retrieval", tone: "retrieval", startMs: 36, durationMs: 41, detail: "3 chunks from pgvector" },
  { id: "s4", label: "Inference", tone: "inference", startMs: 77, durationMs: 214, detail: "498 tokens, apex-large" },
  { id: "s5", label: "Serialize", tone: "post", startMs: 291, durationMs: 51, detail: "4.2 KB JSON" },
]

const BENCH_COLUMNS = [
  { key: "route" as const, label: "Route", sortable: true },
  { key: "p50" as const, label: "p50", align: "right" as const, sortable: true },
  { key: "p95" as const, label: "p95", align: "right" as const, sortable: true },
  { key: "rps" as const, label: "req/s", align: "right" as const, sortable: true },
  { key: "errors" as const, label: "Errors", align: "right" as const, sortable: true },
]

const BENCH_ROWS = [
  { id: "b1", route: "POST /completions", p50: "214ms", p95: "342ms", rps: 128, errors: "0.02%" },
  { id: "b2", route: "POST /embeddings", p50: "38ms", p95: "71ms", rps: 940, errors: "0.00%" },
  { id: "b3", route: "GET /models", p50: "9ms", p95: "14ms", rps: 2100, errors: "0.00%" },
  { id: "b4", route: "POST /tools/call", p50: "186ms", p95: "612ms", rps: 42, errors: "0.41%" },
  { id: "b5", route: "GET /traces", p50: "61ms", p95: "118ms", rps: 310, errors: "0.01%" },
]

const TERMINAL_LINES = [
  { text: "> POST /v1/completions", tone: "muted" as const },
  { text: "< 200 OK · 342ms · 4.2 KB", tone: "success" as const },
  { text: "  x-request-id: req_8f2b91ac", tone: "muted" as const },
  { text: "  server-timing: db;dur=41, infer;dur=268", tone: "info" as const },
  { text: "✓ schema validated against openapi.yaml", tone: "accent" as const },
]

type Tab = "response" | "bench" | "diff" | "mcp"

/* ----------------------------------------------------------------- template */

export function ApexDevtoolsPlaygroundTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [tab, setTab] = React.useState<Tab>("response")
  const [railOpen, setRailOpen] = React.useState(true)
  const [dockOpen, setDockOpen] = React.useState(true)
  const [selected, setSelected] = React.useState<string[]>(["e1"])
  const [method, setMethod] = React.useState("POST")
  const [url, setUrl] = React.useState("https://api.apex.dev/v1/completions")
  const [sending, setSending] = React.useState(false)

  const send = async () => {
    setSending(true)
    await new Promise((r) => setTimeout(r, 620))
    setSending(false)
    setTab("response")
  }

  return (
    <div className="gt-apx" data-theme="dark">
      <h1 className="gt-apx__sr-title">Apex — API playground</h1>
      {/* ------------------------------------------------------------ top */}
      <header className="gt-apx__top">
        <div className="gt-apx__top-left">
          <button
            type="button"
            className="gt-apx__icon"
            aria-label={railOpen ? "Hide endpoints" : "Show endpoints"}
            aria-expanded={railOpen}
            onClick={() => setRailOpen((v) => !v)}
          >
            <span className="gt-apx__icon-bars" aria-hidden />
          </button>
          <span className="gt-apx__brand">
            <span className="gt-apx__brand-mark" aria-hidden />
            Apex
          </span>
        </div>

        <form
          className="gt-apx__urlbar"
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <select
            className="gt-apx__method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label="HTTP method"
            data-method={method}
          >
            {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            className="gt-apx__url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            spellCheck={false}
            aria-label="Request URL"
          />
          <button type="submit" className="gt-apx__send" disabled={sending}>
            {sending ? "Sending…" : "Send"}
          </button>
        </form>

        <div className="gt-apx__top-right">
          <span className="gt-apx__env">production</span>
          <button type="button" className="gt-apx__btn" onClick={() => setDockOpen((v) => !v)}>
            {dockOpen ? "Hide console" : "Console"}
          </button>
        </div>
      </header>

      {/* ----------------------------------------------------------- body */}
      <div className="gt-apx__body">
        <AnimatePresence initial={false}>
          {railOpen && (
            <motion.aside
              className="gt-apx__rail"
              initial={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { width: 272, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              <div className="gt-apx__rail-in">
                <div className="gt-apx__pane-head">
                  <span>Endpoints</span>
                  <span className="gt-apx__count">24</span>
                </div>
                <TreeView
                  nodes={ENDPOINTS}
                  defaultExpandedIds={["v1"]}
                  selectedIds={selected}
                  onSelectionChange={setSelected}
                  onLoadChildren={async () => {
                    await new Promise((r) => setTimeout(r, 400))
                    return [
                      { id: "d1", label: "POST /v0/complete", meta: "410" },
                      { id: "d2", label: "GET /v0/engines", meta: "410" },
                    ]
                  }}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        <main className="gt-apx__main">
          <div className="gt-apx__tabs" role="tablist" aria-label="Playground view">
            {(
              [
                ["response", "Response"],
                ["bench", "Benchmarks"],
                ["diff", "Request diff"],
                ["mcp", "MCP tools"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className="gt-apx__tab"
                data-on={tab === id ? "true" : "false"}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
            <span className="gt-apx__tabs-spacer" />
            <span className="gt-apx__status">
              <span className="gt-apx__status-dot" aria-hidden />
              200 · 342ms · 4.2 KB
            </span>
          </div>

          <div className="gt-apx__stage">
            {tab === "response" && (
              <div className="gt-apx__stack">
                <ApiResponseExplorer response={RESPONSE} />
                <div className="gt-apx__panel">
                  <div className="gt-apx__panel-head">Body</div>
                  <JsonPlayground value={RESPONSE.body} />
                </div>
              </div>
            )}

            {tab === "bench" && (
              <div className="gt-apx__stack">
                <div className="gt-apx__panel">
                  <div className="gt-apx__panel-head">Route benchmarks</div>
                  <DataGrid columns={BENCH_COLUMNS} rows={BENCH_ROWS} height={190} exportFilename="apex-bench.csv" />
                </div>
                <LatencyBreakdownWaterfall title="POST /v1/completions" stages={STAGES} />
                <div className="gt-apx__panel">
                  <div className="gt-apx__panel-head">Prompt evaluation</div>
                  <EvaluationScorecard criteria={CRITERIA} versions={VERSIONS} defaultVersionId="v-b" passThreshold={3.5} />
                </div>
              </div>
            )}

            {tab === "diff" && (
              <div className="gt-apx__stack">
                <p className="gt-apx__note">
                  What changed in the request body between the last two sends.
                </p>
                <DiffSplitViewer
                  before={BEFORE_JSON}
                  after={AFTER_JSON}
                  title="request.json"
                  beforeLabel="send #41"
                  afterLabel="send #42"
                />
              </div>
            )}

            {tab === "mcp" && (
              <div className="gt-apx__stack">
                <p className="gt-apx__note">
                  Tools this deployment exposes over MCP. Build the arguments and read the call before you make it.
                </p>
                <McpInspector
                  tools={MCP_TOOLS}
                  serverName="apex-mcp"
                  onInvoke={async (name) => {
                    await new Promise((r) => setTimeout(r, 480))
                    return { content: [{ type: "text", text: `${name} returned 1 result` }] }
                  }}
                />
              </div>
            )}
          </div>
        </main>

        <aside className="gt-apx__inspector">
          <div className="gt-apx__pane-head">
            <span>Request</span>
            <span className="gt-apx__count">{method}</span>
          </div>
          <div className="gt-apx__inspector-body">
            <TokenMeter used={498} limit={8192} label="Context" cost={0.0042} />
            <div className="gt-apx__panel">
              <div className="gt-apx__panel-head">Body</div>
              <JsonPlayground value={AFTER_JSON} />
            </div>
          </div>
        </aside>
      </div>

      {/* ------------------------------------------------------------ dock */}
      <AnimatePresence initial={false}>
        {dockOpen && (
          <motion.footer
            className="gt-apx__dock"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="gt-apx__dock-in">
              <AnimatedTerminal
                title="apex · console"
                prompt="apex"
                command="send --env production --diff"
                lines={TERMINAL_LINES}
                showControls
              />
            </div>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ApexDevtoolsPlaygroundTemplate
