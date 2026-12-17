"use client"

import * as React from "react"
import "./agent-execution-timeline.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export type ExecutionEventStatus = "done" | "error" | "running"

export interface ExecutionEvent {
  id: string
  group: string
  tool: string
  durationMs: number
  status: ExecutionEventStatus
  output: string
}

export interface AgentExecutionTimelineProps {
  initialEvents?: ExecutionEvent[]
  className?: string
}

const DEFAULT_EVENTS: ExecutionEvent[] = [
  { id: "e1", group: "Plan", tool: "read_schema", durationMs: 64, status: "done", output: "Loaded 14 fields" },
  { id: "e2", group: "Tool", tool: "fetch_metrics", durationMs: 210, status: "error", output: "Timeout after 210ms · retry ready" },
  { id: "e3", group: "Synth", tool: "emit_summary", durationMs: 118, status: "done", output: "Verified 3 citations" },
]

/**
 * Agent Execution Timeline — Connected observability stream supporting live event
 * append, grouped duration metrics, expandable outputs, and inline step retry.
 */
export function AgentExecutionTimeline({
  initialEvents = DEFAULT_EVENTS,
  className = "",
}: AgentExecutionTimelineProps) {
  const reduced = Boolean(useReducedMotion())
  const [events, setEvents] = React.useState<ExecutionEvent[]>(initialEvents)
  const [openId, setOpenId] = React.useState<string | null>("e2")

  const appendStep = () => {
    const n = events.length + 1
    const next: ExecutionEvent = {
      id: `e-${Date.now()}`,
      group: "Tool",
      tool: `verify_span_${n}`,
      durationMs: 45 + ((n * 19) % 120),
      status: "done",
      output: `Trace #${n} committed cleanly`,
    }
    setEvents((prev) => [...prev.slice(-3), next])
    setOpenId(next.id)
  }

  const retryStep = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? { ...ev, status: "done", durationMs: 92, output: "Recovered on retry #1 · 200 OK" }
          : ev
      )
    )
  }

  const totalMs = events.reduce((s, e) => s + e.durationMs, 0)

  return (
    <div className={`rg-aet ${className}`.trim()}>
      <div className="rg-aet__head">
        <span className="rg-aet__total">Trace · {events.length} spans · {totalMs}ms</span>
        <button type="button" className="rg-aet__append" onClick={appendStep}>
          + Append step
        </button>
      </div>

      <div className="rg-aet__list">
        {events.map((ev) => {
          const isOpen = openId === ev.id
          return (
            <div key={ev.id} className="rg-aet__item" data-status={ev.status}>
              <div className="rg-aet__row">
                <span className="rg-aet__dot" aria-hidden="true" />
                <span className="rg-aet__grp">{ev.group}</span>
                <button
                  type="button"
                  className="rg-aet__tool"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId((cur) => (cur === ev.id ? null : ev.id))}
                >
                  {ev.tool}
                </button>
                <span className="rg-aet__ms">{ev.durationMs}ms</span>
                {ev.status === "error" ? (
                  <button
                    type="button"
                    className="rg-aet__retry"
                    onClick={() => retryStep(ev.id)}
                  >
                    Retry
                  </button>
                ) : null}
              </div>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    className="rg-aet__out"
                    initial={reduced ? undefined : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduced ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: reduced ? 0 : 0.15 }}
                  >
                    {ev.output}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AgentExecutionTimeline
