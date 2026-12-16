"use client"

import * as React from "react"
import "./agent-run-replay.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ReplayStep {
  id: string
  label: string
  kind: "thought" | "tool" | "output"
  status: "ok" | "warn"
  elapsedMs: number
  stateSummary: string
  payload: string
}

export interface AgentRunReplayProps {
  runId?: string
  steps: ReplayStep[]
  defaultStepIndex?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.32, bounce: 0.12 }

export function AgentRunReplay({
  runId = "run_9f3a",
  steps,
  defaultStepIndex = 1,
  className = "",
}: AgentRunReplayProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [idx, setIdx] = React.useState(
    Math.min(Math.max(0, defaultStepIndex), Math.max(0, steps.length - 1)),
  )
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    if (!playing || steps.length <= 1) return
    const t = window.setInterval(() => {
      setIdx((cur) => {
        if (cur >= steps.length - 1) {
          setPlaying(false)
          return cur
        }
        return cur + 1
      })
    }, 1100)
    return () => window.clearInterval(t)
  }, [playing, steps.length])

  const step = steps[idx]
  if (!step) return null

  return (
    <div className={`rg-arr ${className}`}>
      <div className="rg-arr__top">
        <div className="rg-arr__run">
          <span className="rg-arr__dot" data-status={step.status} aria-hidden="true" />
          <span className="rg-arr__id">{runId}</span>
          <span className="rg-arr__count">
            Step {idx + 1}/{steps.length}
          </span>
        </div>

        <div className="rg-arr__ctrls">
          <button
            type="button"
            className="rg-arr__cbtn"
            aria-label="Previous step"
            disabled={idx === 0}
            onClick={() => {
              setPlaying(false)
              setIdx((i) => Math.max(0, i - 1))
            }}
          >
            ◀
          </button>
          <button
            type="button"
            className="rg-arr__cbtn rg-arr__cbtn--play"
            aria-label={playing ? "Pause replay" : "Play replay"}
            onClick={() => {
              if (!playing && idx >= steps.length - 1) setIdx(0)
              setPlaying((p) => !p)
            }}
          >
            {playing ? "Pause" : "Replay"}
          </button>
          <button
            type="button"
            className="rg-arr__cbtn"
            aria-label="Next step"
            disabled={idx === steps.length - 1}
            onClick={() => {
              setPlaying(false)
              setIdx((i) => Math.min(steps.length - 1, i + 1))
            }}
          >
            ▶
          </button>
        </div>
      </div>

      <div className="rg-arr__scrubber" role="tablist" aria-label="Execution steps">
        {steps.map((s, i) => {
          const active = i === idx
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              className="rg-arr__step"
              data-active={active ? "on" : undefined}
              onClick={() => {
                setPlaying(false)
                setIdx(i)
              }}
            >
              {active && (
                <motion.span
                  layoutId={`rg-arr-step-${scopeId}`}
                  className="rg-arr__step-bg"
                  transition={reduce ? INSTANT : TRACK}
                  aria-hidden="true"
                />
              )}
              <span className="rg-arr__step-lbl">{s.label}</span>
              <span className="rg-arr__step-ms">{s.elapsedMs}ms</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={step.id}
          className="rg-arr__inspect"
          initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={reduce ? INSTANT : SWAP}
        >
          <div className="rg-arr__pane">
            <span className="rg-arr__plabel">State · {step.kind}</span>
            <p className="rg-arr__state">{step.stateSummary}</p>
          </div>
          <div className="rg-arr__pane">
            <span className="rg-arr__plabel">Tool Payload</span>
            <pre className="rg-arr__code">{step.payload}</pre>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
