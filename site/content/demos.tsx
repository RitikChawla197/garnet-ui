"use client"

import * as React from "react"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"
import { ReasoningStream } from "@/components/ui/reasoning-stream"
import { CitedText } from "@/components/ui/citation"
import { AgentTimeline, type AgentStep } from "@/components/ui/agent-timeline"
import { DiffProposal } from "@/components/ui/diff-proposal"
import { TokenMeter } from "@/components/ui/token-meter"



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

/** slug → demo. One entry per catalogue entry. */
export const DEMOS: Record<string, React.ComponentType> = {
  "tool-call": ToolCallDemo,
  "reasoning-stream": ReasoningDemo,
  "citation": CitationDemo,
  "agent-timeline": TimelineDemo,
  "diff-proposal": DiffDemo,
  "token-meter": MeterDemo,
}
