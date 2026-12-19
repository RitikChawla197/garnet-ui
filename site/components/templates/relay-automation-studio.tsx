"use client"

import * as React from "react"
import "./relay-automation-studio.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { TreeView, type TreeNode } from "@/components/ui/tree-view"
import { ZoomPanCanvas } from "@/components/ui/zoom-pan-canvas"
import { WorkflowBuilder, type WorkflowStepNode } from "@/components/ui/workflow-builder"
import { CronBuilder } from "@/components/ui/cron-schedule-builder"
import { WebhookLog, type WebhookDelivery } from "@/components/ui/webhook-delivery-log"
import { JsonPlayground } from "@/components/ui/json-playground"
import { AgentExecutionTimeline } from "@/components/ui/agent-execution-timeline"
import { LatencyBreakdownWaterfall, type WaterfallStage } from "@/components/ui/latency-breakdown-waterfall"
import { RetryBackoffBanner } from "@/components/ui/retry-backoff-banner"
import { ResizableSplitPanes } from "@/components/ui/resizable-split-panes"
import { DataGrid } from "@/components/ui/data-grid"

/* --------------------------------------------------------------------- data */

const WORKFLOW_TREE: TreeNode[] = [
  {
    id: "prod",
    label: "Production",
    meta: "6",
    children: [
      { id: "wf-invoice", label: "invoice-paid → ledger", meta: "live" },
      { id: "wf-churn", label: "churn-risk digest", meta: "live" },
      { id: "wf-onboard", label: "onboarding drip", meta: "live" },
      { id: "wf-reindex", label: "nightly reindex", meta: "live" },
      { id: "wf-dunning", label: "dunning escalation", meta: "paused" },
      { id: "wf-export", label: "weekly CSV export", meta: "live" },
    ],
  },
  {
    id: "staging",
    label: "Staging",
    meta: "3",
    children: [
      { id: "wf-s1", label: "invoice-paid (v4)", meta: "draft" },
      { id: "wf-s2", label: "refund reconciler", meta: "draft" },
      { id: "wf-s3", label: "webhook fan-out", meta: "draft" },
    ],
  },
  {
    id: "archive",
    label: "Archive",
    meta: "28",
    lazy: true,
  },
]

const NODES: WorkflowStepNode[] = [
  { id: "n1", kind: "trigger", label: "invoice.paid", detail: "Stripe webhook, HMAC verified" },
  { id: "n2", kind: "filter", label: "amount > 0", detail: "Drops zero-value proration events" },
  { id: "n3", kind: "tool", label: "ledger.post", detail: "Double-entry write to the ledger" },
  { id: "n4", kind: "branch", label: "first invoice?", detail: "Splits new customers from renewals" },
  { id: "n5", kind: "tool", label: "email.welcome", detail: "Sends the onboarding sequence" },
]

const DELIVERIES: WebhookDelivery[] = [
  {
    id: "d1",
    event: "invoice.paid",
    url: "https://relay.acme.dev/hooks/ledger",
    status: 200,
    atLabel: "00:14:02",
    durationMs: 128,
    signatureVerified: true,
    attempts: [{ n: 1, status: 200, atLabel: "00:14:02" }],
    requestBody: '{\n  "type": "invoice.paid",\n  "amount": 4900,\n  "customer": "cus_9f2"\n}',
    responseBody: '{ "posted": true, "entry": "le_8812" }',
  },
  {
    id: "d2",
    event: "invoice.paid",
    url: "https://relay.acme.dev/hooks/ledger",
    status: 503,
    atLabel: "00:11:47",
    durationMs: 4021,
    signatureVerified: true,
    attempts: [
      { n: 1, status: 503, atLabel: "00:11:47", error: "upstream unavailable" },
      { n: 2, status: 503, atLabel: "00:12:17", delayLabel: "+30s" },
      { n: 3, status: 200, atLabel: "00:13:47", delayLabel: "+90s" },
    ],
    responseBody: "Service Unavailable",
  },
  {
    id: "d3",
    event: "customer.created",
    url: "https://relay.acme.dev/hooks/crm",
    status: 401,
    atLabel: "00:09:30",
    durationMs: 74,
    signatureVerified: false,
    attempts: [{ n: 1, status: 401, atLabel: "00:09:30", error: "signature mismatch" }],
    responseBody: '{ "error": "invalid signature" }',
  },
  {
    id: "d4",
    event: "subscription.updated",
    url: "https://relay.acme.dev/hooks/ledger",
    status: 200,
    atLabel: "00:06:18",
    durationMs: 141,
    signatureVerified: true,
    attempts: [{ n: 1, status: 200, atLabel: "00:06:18" }],
  },
]

const PAYLOAD = {
  id: "evt_1QhX2kL9",
  type: "invoice.paid",
  created: 1772323442,
  livemode: true,
  data: {
    object: {
      id: "in_1QhX2k",
      customer: "cus_9f2",
      amount_paid: 4900,
      currency: "usd",
      lines: [
        { price: "price_pro_monthly", quantity: 1, amount: 4900 },
      ],
      metadata: { workspace: "acme", seat_count: "12" },
    },
  },
}

const STAGES: WaterfallStage[] = [
  { id: "s1", label: "Webhook receipt", tone: "retrieval", startMs: 0, durationMs: 18, detail: "HMAC verify and enqueue" },
  { id: "s2", label: "Filter + branch", tone: "post", startMs: 18, durationMs: 6, detail: "Two predicate evaluations" },
  { id: "s3", label: "ledger.post", tone: "tools", startMs: 24, durationMs: 86, detail: "Double-entry write, 2 rows" },
  { id: "s4", label: "email.welcome", tone: "tools", startMs: 110, durationMs: 212, detail: "Template render and dispatch" },
  { id: "s5", label: "Audit append", tone: "post", startMs: 322, durationMs: 31, detail: "Immutable log write" },
]

const RUN_COLUMNS = [
  { key: "run" as const, label: "Run", sortable: true },
  { key: "trigger" as const, label: "Trigger", sortable: true },
  { key: "status" as const, label: "Status", sortable: true },
  { key: "duration" as const, label: "Duration", align: "right" as const },
  { key: "at" as const, label: "Started", align: "right" as const },
]

const RUN_ROWS = [
  { id: "r1", run: "#4812", trigger: "invoice.paid", status: "success", duration: "353ms", at: "00:14:02" },
  { id: "r2", run: "#4811", trigger: "invoice.paid", status: "retried", duration: "4.0s", at: "00:11:47" },
  { id: "r3", run: "#4810", trigger: "customer.created", status: "failed", duration: "74ms", at: "00:09:30" },
  { id: "r4", run: "#4809", trigger: "subscription.updated", status: "success", duration: "141ms", at: "00:06:18" },
  { id: "r5", run: "#4808", trigger: "schedule", status: "success", duration: "1.2s", at: "00:00:00" },
]

type CenterTab = "canvas" | "runs" | "payload"
type InspectorTab = "schedule" | "deliveries" | "payload"

/* ----------------------------------------------------------------- template */

export function RelayAutomationStudioTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [centerTab, setCenterTab] = React.useState<CenterTab>("canvas")
  const [inspectorTab, setInspectorTab] = React.useState<InspectorTab>("schedule")
  const [cron, setCron] = React.useState("0 */4 * * *")
  const [railOpen, setRailOpen] = React.useState(true)
  const [dockOpen, setDockOpen] = React.useState(true)
  const [failing, setFailing] = React.useState(true)
  const [selected, setSelected] = React.useState<string[]>(["wf-invoice"])

  return (
    <div className="gt-rly" data-theme="dark">
      <h1 className="gt-rly__sr-title">Relay — automation studio</h1>
      {/* ------------------------------------------------------------ top */}
      <header className="gt-rly__top">
        <div className="gt-rly__top-left">
          <button
            type="button"
            className="gt-rly__icon"
            aria-label={railOpen ? "Hide workflows" : "Show workflows"}
            aria-expanded={railOpen}
            onClick={() => setRailOpen((v) => !v)}
          >
            <span className="gt-rly__icon-bars" aria-hidden />
          </button>
          <span className="gt-rly__brand">
            <span className="gt-rly__brand-mark" aria-hidden />
            Relay
          </span>
          <nav className="gt-rly__crumbs" aria-label="Breadcrumb">
            <span>Production</span>
            <span className="gt-rly__crumb-sep" aria-hidden>/</span>
            <strong>invoice-paid → ledger</strong>
          </nav>
        </div>

        <div className="gt-rly__top-right">
          <span className="gt-rly__status" data-state={failing ? "degraded" : "healthy"}>
            <span className="gt-rly__status-dot" aria-hidden />
            {failing ? "1 failing" : "All healthy"}
          </span>
          <button type="button" className="gt-rly__btn" onClick={() => setDockOpen((v) => !v)}>
            {dockOpen ? "Hide runs" : "Show runs"}
          </button>
          <button type="button" className="gt-rly__btn gt-rly__btn--primary">Deploy</button>
        </div>
      </header>

      {/* ----------------------------------------------------------- body */}
      <div className="gt-rly__body" data-rail={railOpen ? "open" : "closed"} data-dock={dockOpen ? "open" : "closed"}>
        {/* rail */}
        <AnimatePresence initial={false}>
          {railOpen && (
            <motion.aside
              className="gt-rly__rail"
              initial={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { width: 286, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              <div className="gt-rly__rail-in">
                <div className="gt-rly__pane-head">
                  <span>Workflows</span>
                  <span className="gt-rly__count">9</span>
                </div>
                <TreeView
                  nodes={WORKFLOW_TREE}
                  defaultExpandedIds={["prod"]}
                  selectedIds={selected}
                  onSelectionChange={setSelected}
                  onLoadChildren={async () => {
                    await new Promise((r) => setTimeout(r, 420))
                    return [
                      { id: "wf-a1", label: "legacy dunning", meta: "2024" },
                      { id: "wf-a2", label: "trial expiry v1", meta: "2024" },
                    ]
                  }}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* centre */}
        <main className="gt-rly__main">
          <div className="gt-rly__tabs" role="tablist" aria-label="Workspace view">
            {(["canvas", "runs", "payload"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={centerTab === t}
                className="gt-rly__tab"
                data-on={centerTab === t ? "true" : "false"}
                onClick={() => setCenterTab(t)}
              >
                {t === "canvas" ? "Canvas" : t === "runs" ? "Runs" : "Payload"}
              </button>
            ))}
            <span className="gt-rly__tabs-spacer" />
            <span className="gt-rly__hint">
              {centerTab === "canvas" ? "scroll to zoom · drag to pan" : `${RUN_ROWS.length} runs today`}
            </span>
          </div>

          {failing && centerTab === "canvas" && (
            <div className="gt-rly__alert">
              <RetryBackoffBanner
                attempt={3}
                maxAttempts={4}
                delaySeconds={30}
                reason="crm.acme.dev rejected the signature (401)"
                onCancel={() => setFailing(false)}
                onReset={() => setFailing(true)}
              />
            </div>
          )}

          <div className="gt-rly__stage">
            {centerTab === "canvas" && (
              <div className="gt-rly__canvas">
                <ZoomPanCanvas minZoom={0.5} maxZoom={2}>
                  <WorkflowBuilder initialNodes={NODES} />
                </ZoomPanCanvas>
              </div>
            )}

            {centerTab === "runs" && (
              <div className="gt-rly__split">
                <ResizableSplitPanes
                  defaultSplit={52}
                  minSplit={32}
                  maxSplit={70}
                  leftTitle="Runs"
                  rightTitle="Trace"
                  showPresets
                  left={<DataGrid columns={RUN_COLUMNS} rows={RUN_ROWS} height={210} exportFilename="relay-runs.csv" />}
                  right={<LatencyBreakdownWaterfall title="Run #4812" stages={STAGES} />}
                />
              </div>
            )}

            {centerTab === "payload" && (
              <div className="gt-rly__payload">
                <JsonPlayground value={PAYLOAD} />
              </div>
            )}
          </div>
        </main>

        {/* inspector */}
        <aside className="gt-rly__inspector">
          <div className="gt-rly__tabs gt-rly__tabs--sub" role="tablist" aria-label="Inspector">
            {(["schedule", "deliveries", "payload"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={inspectorTab === t}
                className="gt-rly__tab"
                data-on={inspectorTab === t ? "true" : "false"}
                onClick={() => setInspectorTab(t)}
              >
                {t === "schedule" ? "Schedule" : t === "deliveries" ? "Deliveries" : "Payload"}
              </button>
            ))}
          </div>

          <div className="gt-rly__inspector-body">
            {inspectorTab === "schedule" && (
              <>
                <p className="gt-rly__note">
                  This workflow also runs on a timer, so a missed webhook still reconciles.
                </p>
                <CronBuilder value={cron} onChange={setCron} timezone="UTC" />
              </>
            )}

            {inspectorTab === "deliveries" && (
              <WebhookLog
                deliveries={DELIVERIES}
                title="Last 4 deliveries"
                onReplay={async () => {
                  await new Promise((r) => setTimeout(r, 700))
                }}
              />
            )}

            {inspectorTab === "payload" && (
              <>
                <p className="gt-rly__note">The event body the selected node receives.</p>
                <JsonPlayground value={PAYLOAD.data.object} />
              </>
            )}
          </div>
        </aside>
      </div>

      {/* ------------------------------------------------------------ dock */}
      <AnimatePresence initial={false}>
        {dockOpen && (
          <motion.footer
            className="gt-rly__dock"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="gt-rly__dock-in">
              <div className="gt-rly__pane-head">
                <span>Execution</span>
                <span className="gt-rly__count">run #4812</span>
              </div>
              <AgentExecutionTimeline />
            </div>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  )
}

export default RelayAutomationStudioTemplate
