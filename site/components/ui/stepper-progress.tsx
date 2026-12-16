"use client"

import * as React from "react"
import "./stepper-progress.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type StepperStatus = "done" | "active" | "error" | "pending"

export interface StepperStep {
  id: string
  label: string
  caption?: string
  status: StepperStatus
  errorDetail?: string
}

export interface StepperProgressProps {
  steps: StepperStep[]
  onRetryStep?: (stepId: string) => void
  onSelectStep?: (stepId: string) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.3, bounce: 0.14 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function StepperProgress({
  steps,
  onRetryStep,
  onSelectStep,
  className = "",
}: StepperProgressProps) {
  const reduce = useReducedMotion()
  const errorStep = steps.find((s) => s.status === "error")

  return (
    <div className={`rg-stp ${className}`}>
      <div className="rg-stp__rail" role="list">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1
          const lineDone = step.status === "done"
          return (
            <div key={step.id} className="rg-stp__seg" data-last={isLast ? "on" : undefined} role="listitem">
              <button
                type="button"
                className="rg-stp__btn"
                data-status={step.status}
                onClick={() => onSelectStep?.(step.id)}
              >
                <span className="rg-stp__node" data-status={step.status}>
                  {step.status === "done" ? (
                    <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
                      <motion.path
                        d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={reduce ? INSTANT : { duration: 0.22, ease: EASE_OUT }}
                      />
                    </svg>
                  ) : step.status === "error" ? (
                    <span aria-hidden="true">!</span>
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </span>
                <span className="rg-stp__copy">
                  <span className="rg-stp__label">{step.label}</span>
                  {step.caption && <span className="rg-stp__cap">{step.caption}</span>}
                </span>
              </button>

              {!isLast && (
                <div className="rg-stp__conn" aria-hidden="true">
                  <motion.span
                    className="rg-stp__conn-fill"
                    animate={{ width: lineDone ? "100%" : "0%" }}
                    transition={reduce ? INSTANT : SWAP}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {errorStep && (
          <motion.div
            key={errorStep.id}
            className="rg-stp__branch"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            <div className="rg-stp__branch-copy">
              <span className="rg-stp__branch-tag">Error branch</span>
              <span className="rg-stp__branch-msg">
                {errorStep.errorDetail ?? `${errorStep.label} requires verification before continuing.`}
              </span>
            </div>
            {onRetryStep && (
              <button
                type="button"
                className="rg-stp__retry"
                onClick={() => onRetryStep(errorStep.id)}
              >
                Retry
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
