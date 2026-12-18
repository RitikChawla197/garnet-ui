"use client"

import * as React from "react"
import { AgentTimeline, type AgentStep } from "@/components/ui/agent-timeline"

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
    <div className="demo-center">
      <AgentTimeline steps={steps} />
      <div><button className="ctl" onClick={run} disabled={running}>{running ? "Running…" : "Run it again"}</button></div>
    </div>
  )
}

export default TimelineDemo
