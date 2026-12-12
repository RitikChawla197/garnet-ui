"use client"

import * as React from "react"
import "./agent-timeline.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type StepStatus = "pending" | "active" | "done" | "error"

export interface AgentStep {
  id?: string
  label: string
  detail?: string
  status: StepStatus
  /** Shown on the right, e.g. "1.2s" or "4 files". */
  meta?: string
}

export interface AgentTimelineProps {
  steps: AgentStep[]
  className?: string
}

function Tick({ reduce }: { reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M5 12.5 10 17.5 19 7"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

function Cross({ reduce }: { reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <motion.path
        d="M7 7 17 17 M17 7 7 17"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.3, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

export function AgentTimeline({ steps, className = "" }: AgentTimelineProps) {
  const reduce = useReducedMotion()

  return (
    <ol className={`rg-tl ${className}`}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1
        // The rail below a step fills once that step is finished.
        const filled = step.status === "done" || step.status === "error"

        return (
          <li key={step.id ?? `${i}-${step.label}`} className="rg-tl__step" data-status={step.status}>
            <div className="rg-tl__rail" aria-hidden>
              <span className="rg-tl__node">
                <AnimatePresence mode="wait" initial={false}>
                  {step.status === "done" ? (
                    <motion.span
                      key="done"
                      className="rg-tl__glyph"
                      initial={reduce ? false : { scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24 }}
                    >
                      <Tick reduce={reduce} />
                    </motion.span>
                  ) : step.status === "error" ? (
                    <motion.span
                      key="err"
                      className="rg-tl__glyph"
                      initial={reduce ? false : { scale: 0.3, opacity: 0 }}
                      animate={reduce ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, x: [0, -2, 2, -1, 0] }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : {
                              scale: { type: "spring", stiffness: 520, damping: 24 },
                              opacity: { duration: 0.18 },
                              x: { type: "tween", duration: 0.32, ease: "easeInOut" },
                            }
                      }
                    >
                      <Cross reduce={reduce} />
                    </motion.span>
                  ) : step.status === "active" ? (
                    <motion.span
                      key="run"
                      className="rg-tl__pulse"
                      initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                      transition={reduce ? { duration: 0 } : undefined}
                    />
                  ) : (
                    <motion.span
                      key="idle"
                      className="rg-tl__idle"
                      initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                      transition={reduce ? { duration: 0 } : undefined}
                    />
                  )}
                </AnimatePresence>
              </span>

              {!last && (
                <span className="rg-tl__line">
                  <motion.span
                    className="rg-tl__line-fill"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: filled ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              )}
            </div>

            <motion.div
              className="rg-tl__body"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rg-tl__head">
                <span className={`rg-tl__label ${step.status === "active" ? "rg-tl__label--live" : ""}`}>
                  {step.label}
                </span>
                {step.meta && <span className="rg-tl__meta">{step.meta}</span>}
              </div>
              {step.detail && <p className="rg-tl__detail">{step.detail}</p>}
            </motion.div>
          </li>
        )
      })}
    </ol>
  )
}

export default AgentTimeline
