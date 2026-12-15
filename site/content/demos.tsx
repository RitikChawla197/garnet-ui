"use client"

import * as React from "react"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"
import { ReasoningStream } from "@/components/ui/reasoning-stream"
import { CitedText } from "@/components/ui/citation"
import { AgentTimeline, type AgentStep } from "@/components/ui/agent-timeline"
import { DiffProposal } from "@/components/ui/diff-proposal"
import { TokenMeter } from "@/components/ui/token-meter"
import { OtpInput, type OtpStatus } from "@/components/ui/otp-input"
import { SubmitMorph, type SubmitStatus } from "@/components/ui/submit-morph"
import { UndoToast } from "@/components/ui/undo-toast"
import { HoldToDelete } from "@/components/ui/hold-to-delete"
import { PasswordStrength } from "@/components/ui/password-strength"
import { CopyButton } from "@/components/ui/copy-button"
import { SwipeToDelete } from "@/components/ui/swipe-to-delete"
import { Spinner, type SpinnerVariant } from "@/components/ui/spinner"
import { Tooltip } from "@/components/ui/tooltip"
import { ApprovalGate } from "@/components/ui/approval-gate"
import { AuditTrail, type AuditEvent } from "@/components/ui/audit-trail"
import { PolicyViolation } from "@/components/ui/policy-violation"
import { PiiRedaction } from "@/components/ui/pii-redaction"
import { ToolPermission } from "@/components/ui/tool-permission"
import { LiquidTooltip } from "@/components/ui/liquid-tooltip"
import { LiquidButton } from "@/components/ui/liquid-button"
import { SlidingTabs } from "@/components/ui/sliding-tabs"
import { SidebarToggle } from "@/components/ui/sidebar-toggle"



/* ---------- demos ---------- */

export function ToolCallDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("running")
  const [key, setKey] = React.useState(0)
  const timerRef = React.useRef<number | undefined>(undefined)

  const run = React.useCallback(() => {
    window.clearTimeout(timerRef.current)
    setStatus("running")
    setKey((k) => k + 1)
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
  }, [])

  React.useEffect(() => {
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
    return () => window.clearTimeout(timerRef.current)
  }, [])

  return (
    <>
      <ToolCall
        key={key}
        name="search_web"
        status={status}
        defaultOpen
        durationMs={status === "success" ? 1350 : undefined}
        args={{ query: "shadcn custom registry", max_results: 5 }}
        result={status === "success" ? '{\n  "results": 5\n}' : undefined}
      />
      <ToolCall name="write_file" status="error" durationMs={340}
        args={{ path: "registry.json" }} result="EACCES: permission denied" />
      <div><button className="ctl" onClick={run}>Run it again</button></div>
    </>
  )
}

export function ReasoningDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <>
      <ReasoningStream
        key={key}
        collapseOnFinish={false}
        text="The registry resolves from the repo root, so the CLI never needs a server. It pins to a commit before reading any file, which means an install is reproducible even if the branch moves underneath it."
      />
      <div><button className="ctl" onClick={() => setKey((k) => k + 1)}>Replay stream</button></div>
    </>
  )
}

export function CitationDemo() {
  return (
    <CitedText
      text="A component library on shadcn is a registry manifest, not a package[1]. Any public GitHub repo becomes installable the moment a valid registry.json lands at its root[2]."
      sources={[
        { title: "Registry", url: "https://ui.shadcn.com/docs/registry",
          snippet: "Run your own code registry to distribute components." },
        { title: "GitHub Registries", url: "https://ui.shadcn.com/docs/registry/github",
          snippet: "Add registry.json to the repo root. No server required." },
      ]}
    />
  )
}

const SCRIPT: AgentStep[] = [
  { label: "Read the registry manifest", detail: "Resolved 6 items from registry.json.", status: "pending", meta: "0.4s" },
  { label: "Fetch component sources", detail: "Pinned to commit 7f3a91c.", status: "pending", meta: "1.1s" },
  { label: "Resolve dependencies", detail: "motion@15 added to package.json.", status: "pending", meta: "2.8s" },
  { label: "Write to components/ui", detail: "12 files written, none overwritten.", status: "pending", meta: "0.2s" },
  { label: "Verify the install", detail: "Type-check failed on one import path.", status: "pending", meta: "3.0s" },
]

export function TimelineDemo() {
  const [steps, setSteps] = React.useState(SCRIPT)
  const [running, setRunning] = React.useState(false)
  const timers = React.useRef<number[]>([])

  const run = React.useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRunning(true)
    setSteps(SCRIPT.map((s, i) => ({ ...s, status: i === 0 ? "active" : "pending" })))
    SCRIPT.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setSteps((prev) =>
            prev.map((s, j) =>
              j < i ? { ...s, status: s.status === "error" ? "error" : "done" }
                : j === i ? { ...s, status: i === SCRIPT.length - 1 ? "error" : "done" }
                : j === i + 1 ? { ...s, status: "active" }
                : { ...s, status: "pending" },
            ),
          )
          if (i === SCRIPT.length - 1) setRunning(false)
        }, 900 * (i + 1)),
      )
    })
  }, [])

  React.useEffect(() => {
    run()
    return () => timers.current.forEach(clearTimeout)
  }, [run])

  return (
    <>
      <AgentTimeline steps={steps} />
      <div><button className="ctl" onClick={run} disabled={running}>{running ? "Running…" : "Run it again"}</button></div>
    </>
  )
}

export function DiffDemo() {
  return (
    <DiffProposal
      filename="registry.json"
      startLine={2}
      lines={[
        { type: "context", text: '  "name": "garnet-ui",' },
        { type: "remove", text: '  "homepage": "https://your-ui.com",' },
        { type: "add", text: '  "homepage": "https://garnet-ui-lime.vercel.app",' },
        { type: "add", text: '  "description": "AI interface components.",' },
        { type: "context", text: '  "items": [' },
      ]}
    />
  )
}

export function MeterDemo() {
  const [used, setUsed] = React.useState(48200)
  return (
    <>
      <TokenMeter used={used} limit={200000} label="Context" cost={used * 0.000009} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => setUsed(48200)}>48k</button>
        <button className="ctl" onClick={() => setUsed(154000)}>154k · warn</button>
        <button className="ctl" onClick={() => setUsed(189500)}>189k · danger</button>
      </div>
    </>
  )
}

export function OtpDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<OtpStatus>("idle")
  const t = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(t.current), [])

  const verify = React.useCallback((entered: string) => {
    window.clearTimeout(t.current)
    setStatus("verifying")
    t.current = window.setTimeout(
      () => setStatus(entered === "424242" ? "error" : "success"),
      900,
    )
  }, [])

  const reset = () => {
    window.clearTimeout(t.current)
    setCode("")
    setStatus("idle")
  }

  return (
    <div className="demo-center">
      <OtpInput
        value={code}
        status={status}
        onChange={(v) => {
          setCode(v)
          if (status === "error") setStatus("idle")
        }}
        onComplete={verify}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => { setCode("318204"); verify("318204") }}>
          Paste a code
        </button>
        <button className="ctl" onClick={() => { setCode("424242"); verify("424242") }}>
          Wrong code
        </button>
        <button className="ctl" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}

export function SubmitDemo() {
  const [status, setStatus] = React.useState<SubmitStatus>("idle")
  const a = React.useRef<number | undefined>(undefined)
  const b = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
  }, [])

  const run = React.useCallback((outcome: SubmitStatus) => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
    setStatus("loading")
    a.current = window.setTimeout(() => {
      setStatus(outcome)
      b.current = window.setTimeout(() => setStatus("idle"), 1900)
    }, 1250)
  }, [])

  return (
    <div className="demo-center">
      <SubmitMorph status={status} successLabel="Saved" onClick={() => run("success")}>
        Save changes
      </SubmitMorph>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => run("success")}>Succeed</button>
        <button className="ctl" onClick={() => run("error")}>Fail</button>
      </div>
    </div>
  )
}

interface UndoRow {
  id: number
  name: string
}

const UNDO_SEED: UndoRow[] = [
  { id: 1, name: "Invoice 2381" },
  { id: 2, name: "Invoice 2382" },
  { id: 3, name: "Invoice 2383" },
]

export function UndoDemo() {
  const [rows, setRows] = React.useState<UndoRow[]>(UNDO_SEED)
  const [pending, setPending] = React.useState<UndoRow | null>(null)

  const remove = (row: UndoRow) => {
    setRows((r) => r.filter((x) => x.id !== row.id))
    setPending(row)
  }

  const undo = () => {
    if (!pending) return
    setRows((r) => [...r, pending].sort((x, y) => x.id - y.id))
    setPending(null)
  }

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 360 }}>
        {rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 12, padding: "11px 13px", fontSize: 13.5, color: "var(--fg)",
              background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 11,
            }}
          >
            <span>{row.name}</span>
            <button className="ctl" onClick={() => remove(row)}>Delete</button>
          </div>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Nothing left to delete.</p>
        )}
      </div>

      <UndoToast
        open={pending !== null}
        message={pending ? pending.name + " deleted" : ""}
        duration={5000}
        onUndo={undo}
        onTimeout={() => setPending(null)}
      />

      {rows.length < UNDO_SEED.length && (
        <button className="ctl" onClick={() => { setRows(UNDO_SEED); setPending(null) }}>
          Reset list
        </button>
      )}
    </div>
  )
}

export function HoldDemo() {
  const [deleted, setDeleted] = React.useState(false)
  const [toast, setToast] = React.useState(false)

  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 16, padding: "14px 16px", width: "100%", maxWidth: 380,
          background: "var(--surface)",
          border: "1px solid color-mix(in srgb, #ef4444 26%, var(--line))",
          borderRadius: 12,
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "var(--fg)" }}>
            {deleted ? "Workspace deleted" : "acme-production"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--muted)" }}>
            {deleted ? "Undo while the window is open" : "14 members \u00b7 2.1 GB"}
          </p>
        </div>
        {deleted ? (
          <button className="ctl" onClick={() => { setDeleted(false); setToast(false) }}>Reset</button>
        ) : (
          <HoldToDelete
            duration={1400}
            onComplete={() => { setDeleted(true); setToast(true) }}
          >
            Hold to delete
          </HoldToDelete>
        )}
      </div>

      <UndoToast
        open={toast}
        message="acme-production deleted"
        duration={6000}
        onUndo={() => { setDeleted(false); setToast(false) }}
        onTimeout={() => setToast(false)}
      />
    </div>
  )
}

export function PasswordDemo() {
  const [value, setValue] = React.useState("")
  return (
    <div className="demo-center">
      <PasswordStrength value={value} onChange={setValue} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setValue("hunter2")}>Weak</button>
        <button className="ctl" onClick={() => setValue("Hunter2horse")}>Better</button>
        <button className="ctl" onClick={() => setValue("Hunter2-horse-staple!")}>Strong</button>
        <button className="ctl" onClick={() => setValue("")}>Clear</button>
      </div>
    </div>
  )
}

const COPY_SNIPPET = "npx shadcn@latest add ritikchawla197/garnet-ui/copy-button"

export function CopyDemo() {
  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, maxWidth: "100%", minWidth: 0,
          padding: "9px 9px 9px 13px", background: "var(--surface)",
          border: "1px solid var(--line)", borderRadius: 11,
        }}
      >
        <code
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            fontSize: 12, color: "var(--fg)", minWidth: 0,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}
        >
          {COPY_SNIPPET}
        </code>
        <CopyButton value={COPY_SNIPPET} iconOnly />
      </div>
      <CopyButton value={COPY_SNIPPET} />
    </div>
  )
}

interface SwipeRow {
  id: number
  subject: string
  meta: string
}

const SWIPE_SEED: SwipeRow[] = [
  { id: 1, subject: "Receipt from Vercel", meta: "2 days ago" },
  { id: 2, subject: "Your weekly digest", meta: "5 days ago" },
  { id: 3, subject: "Domain renewal notice", meta: "1 week ago" },
]

export function SwipeDemo() {
  const [rows, setRows] = React.useState<SwipeRow[]>(SWIPE_SEED)

  return (
    <div className="demo-center">
      <p style={{ margin: 0, fontSize: 12, color: "var(--muted, #8a8a96)" }}>
        Drag a row left, or Tab to its Delete button.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 9, width: "100%", maxWidth: 390 }}>
        {rows.map((row, idx) => (
          <SwipeToDelete
            key={row.id}
            onDelete={() => setRows((r) => r.filter((x) => x.id !== row.id))}
          >
            <span
              aria-hidden="true"
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                flex: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: idx === 0 ? "var(--accent-dim)" : "rgba(128,128,144,0.12)",
                color: idx === 0 ? "var(--accent)" : "var(--sw-muted, var(--muted, #8a8a96))",
              }}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3.2" width="12" height="9.6" rx="2" />
                <path d="m2.6 4.4 5.4 3.8 5.4-3.8" />
              </svg>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, fontWeight: 580, color: "var(--sw-fg, inherit)" }}>
                {row.subject}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--sw-muted, var(--muted, #8a8a96))" }}>
                {row.meta}
              </p>
            </div>
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 2,
                color: "var(--sw-muted, var(--muted, #8a8a96))",
                opacity: 0.45,
                flex: "none",
              }}
            >
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.5 4.2 5.7 8l3.8 3.8" />
              </svg>
            </span>
          </SwipeToDelete>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted, #8a8a96)", textAlign: "center", padding: "12px 0" }}>
            Inbox zero.
          </p>
        )}
      </div>

      {rows.length < SWIPE_SEED.length && (
        <button className="ctl" onClick={() => setRows(SWIPE_SEED)}>Reset list</button>
      )}
    </div>
  )
}

export function SpinnerDemo() {
  const [variant, setVariant] = React.useState<SpinnerVariant>("orbit")
  const [paused, setPaused] = React.useState(false)

  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 22, color: "var(--accent, #c01c3c)" }}>
        <Spinner size={18} variant={variant} paused={paused} label="Loading preview" />
        <Spinner size={26} variant={variant} paused={paused} />
        <Spinner size={36} variant={variant} paused={paused} />
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => setVariant("orbit")}>Orbit</button>
        <button className="ctl" onClick={() => setVariant("prism")}>Prism</button>
        <button className="ctl" onClick={() => setPaused((p) => !p)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  )
}

export function TooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Tooltip content="Accent color" side="top">
          <button type="button" className="ctl">Hover top</button>
        </Tooltip>
        <Tooltip content="Quick search" shortcut="Ctrl+K" side="bottom">
          <button type="button" className="ctl">With shortcut</button>
        </Tooltip>
      </div>
    </div>
  )
}

export function ApprovalGateDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <>
      <ApprovalGate
        key={key}
        title="Run production schema migration"
        detail="ALTER TABLE sessions ADD COLUMN revoked_at;"
        actor="db-migrator"
        risk="high"
        timeoutSeconds={45}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset gate</button>
      </div>
    </>
  )
}

const AUDIT_SEED: AuditEvent[] = [
  { id: "1", timestamp: "10:41:09", actor: "agent-04", actorType: "agent", action: "Read staging config", target: "env/staging.json", outcome: "allowed" },
  { id: "2", timestamp: "10:41:24", actor: "agent-04", actorType: "agent", action: "Export customer emails", target: "api.external.io/hook", outcome: "blocked" },
  { id: "3", timestamp: "10:42:02", actor: "maya@co", actorType: "human", action: "Escalate deploy request", target: "prod-eu-west", outcome: "escalated" },
]

export function AuditTrailDemo() {
  return <AuditTrail events={AUDIT_SEED} />
}

export function PolicyViolationDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <>
      <PolicyViolation
        key={key}
        ruleId="POL-204"
        policyName="External Egress Guard"
        reason="Output contained unmasked customer records targeting an external host."
        severity="blocked"
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset banner</button>
      </div>
    </>
  )
}

export function PiiRedactionDemo() {
  const [canReveal, setCanReveal] = React.useState(true)
  return (
    <>
      <PiiRedaction
        text="Ticket from {{email}} authenticated with token {{token}}."
        canReveal={canReveal}
        fields={{
          email: { label: "Email", category: "PII", value: "maya@northstar.co" },
          token: { label: "API Key", category: "KEY", value: "sk_live_98a7f2" },
        }}
      />
      <div>
        <button className="ctl" onClick={() => setCanReveal((v) => !v)}>
          {canReveal ? "Simulate read-only" : "Grant reveal role"}
        </button>
      </div>
    </>
  )
}

export function ToolPermissionDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <>
      <ToolPermission
        key={key}
        toolName="repo_ops_cli"
        description="Read repository metadata and optionally run test suites."
        scopes={[
          { id: "read_files", label: "Read source files", access: "read", required: true },
          { id: "run_tests", label: "Execute test runner", access: "exec" },
        ]}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset prompt</button>
      </div>
    </>
  )
}

export function LiquidTooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <LiquidTooltip text="Glides & tilts with cursor" shortcut="⌘D" placement="top">
          <button type="button" className="ctl" style={{ padding: "8px 18px" }}>
            Sweep across me
          </button>
        </LiquidTooltip>
        <LiquidTooltip text="Auto-flips at viewport edges" placement="bottom">
          <button type="button" className="ctl" style={{ padding: "8px 16px" }}>
            Bottom side
          </button>
        </LiquidTooltip>
      </div>
    </div>
  )
}

export function LiquidButtonDemo() {
  const [dripping, setDripping] = React.useState(false)
  const [variant, setVariant] = React.useState<"accent" | "obsidian">("accent")
  const [clicks, setClicks] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 22 }}>
      <LiquidButton
        label={clicks > 0 ? `Deployed (${clicks})` : "Hover to drip"}
        variant={variant}
        dripping={dripping}
        onClick={() => setClicks((c) => c + 1)}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setDripping((d) => !d)}>
          {dripping ? "Stop drip" : "Always drip"}
        </button>
        <button className="ctl" onClick={() => setVariant((v) => (v === "accent" ? "obsidian" : "accent"))}>
          {variant === "accent" ? "Obsidian" : "Accent"}
        </button>
        {clicks > 0 && (
          <button className="ctl" onClick={() => setClicks(0)}>Reset</button>
        )}
      </div>
    </div>
  )
}

const TAB_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
]

export function SlidingTabsDemo() {
  const [tab, setTab] = React.useState("overview")
  const tabId = React.useId()
  const blurbs: Record<string, string> = {
    overview: "Summary metrics and live telemetry.",
    activity: "14 commits and 3 deploys today.",
    settings: "Access keys, webhooks, and billing.",
  }

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <SlidingTabs tabs={TAB_ITEMS} value={tab} onChange={setTab} layoutId={`demo-${tabId}`} />
      <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted, #8a8a96)", textAlign: "center" }}>
        {blurbs[tab]}
      </p>
    </div>
  )
}

export function SidebarToggleDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 16px",
          borderRadius: 14,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <SidebarToggle open={open} onOpenChange={setOpen} size="lg" />
        <div style={{ minWidth: 120 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "var(--fg)" }}>
            {open ? "Sidebar expanded" : "Sidebar collapsed"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "var(--muted)" }}>
            Hover to preview direction
          </p>
        </div>
      </div>
    </div>
  )
}

/** slug → demo. One entry per catalogue entry. */
export const DEMOS: Record<string, React.ComponentType> = {
  "tool-call": ToolCallDemo,
  "reasoning-stream": ReasoningDemo,
  "citation": CitationDemo,
  "agent-timeline": TimelineDemo,
  "diff-proposal": DiffDemo,
  "token-meter": MeterDemo,
  "otp-input": OtpDemo,
  "submit-morph": SubmitDemo,
  "undo-toast": UndoDemo,
  "hold-to-delete": HoldDemo,
  "password-strength": PasswordDemo,
  "copy-button": CopyDemo,
  "swipe-to-delete": SwipeDemo,
  "spinner": SpinnerDemo,
  "tooltip": TooltipDemo,
  "approval-gate": ApprovalGateDemo,
  "audit-trail": AuditTrailDemo,
  "policy-violation": PolicyViolationDemo,
  "pii-redaction": PiiRedactionDemo,
  "tool-permission": ToolPermissionDemo,
  "liquid-tooltip": LiquidTooltipDemo,
  "liquid-button": LiquidButtonDemo,
  "sliding-tabs": SlidingTabsDemo,
  "sidebar-toggle": SidebarToggleDemo,
}
