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

const POP = { type: "spring" as const, stiffness: 420, damping: 28, mass: 0.7 }
const EASE = [0.22, 1, 0.36, 1] as const

function Tick({ reduce }: { reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden>
      <motion.path
        d="M3.5 8.5 6.5 11.5 12.5 5"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

function Cross({ reduce }: { reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden>
      <motion.path
        d="M4.5 4.5 11.5 11.5 M11.5 4.5 4.5 11.5"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

export function AgentTimeline({ steps, className = "" }: AgentTimelineProps) {
  const reduce = useReducedMotion()

  return (
    <ol className={`rg-tl ${className}`.trim()}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1
        const filled = step.status === "done" || step.status === "error"

        return (
          <li key={step.id ?? `${i}-${step.label}`} className="rg-tl__step" data-status={step.status}>
            <div className="rg-tl__rail" aria-hidden>
              <span className="rg-tl__node">
                <AnimatePresence initial={false}>
                  {step.status === "done" ? (
                    <motion.span
                      key="done"
                      className="rg-tl__layer"
                      initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      transition={reduce ? { duration: 0 } : POP}
                    >
                      <Tick reduce={reduce} />
                    </motion.span>
                  ) : step.status === "error" ? (
                    <motion.span
                      key="err"
                      className="rg-tl__layer"
                      initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      animate={
                        reduce
                          ? { opacity: 1 }
                          : { scale: 1, opacity: 1, x: [0, -2, 2, -1, 0] }
                      }
                      exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : {
                              scale: POP,
                              opacity: { duration: 0.14 },
                              x: { type: "tween", duration: 0.26, ease: "easeInOut" },
                            }
                      }
                    >
                      <Cross reduce={reduce} />
                    </motion.span>
                  ) : step.status === "active" ? (
                    <motion.span
                      key="run"
                      className="rg-tl__layer"
                      initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                      transition={reduce ? { duration: 0 } : POP}
                    >
                      <span className="rg-tl__pulse" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      className="rg-tl__layer"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.14 }}
                    >
                      <span className="rg-tl__idle" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              {!last && (
                <span className="rg-tl__line">
                  <motion.span
                    className="rg-tl__line-fill"
                    initial={false}
                    animate={{ scaleY: filled ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.36, ease: EASE }}
                  />
                </span>
              )}
            </div>

            <div className="rg-tl__body">
              <div className="rg-tl__head">
                <span className={`rg-tl__label ${step.status === "active" ? "rg-tl__label--live" : ""}`}>
                  {step.label}
                </span>
                {step.meta && <span className="rg-tl__meta">{step.meta}</span>}
              </div>
              {step.detail && <p className="rg-tl__detail">{step.detail}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default AgentTimeline
