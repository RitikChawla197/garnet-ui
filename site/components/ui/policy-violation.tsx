"use client"

import * as React from "react"
import "./policy-violation.css"
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react"

export type ViolationSeverity = "blocked" | "redacted" | "warning"

export interface PolicyViolationProps {
  ruleId: string
  policyName: string
  reason: string
  severity?: ViolationSeverity
  excerpt?: string
  onAppeal?: (justification: string) => void
  className?: string
}

const INSTANT: Transition = { duration: 0 }
const SWAP: Transition = { type: "spring", duration: 0.42, bounce: 0.14 }
const PRESS: Transition = { type: "spring", stiffness: 520, damping: 18, mass: 0.5 }

const swapVariants: Variants = {
  enter: { y: 6, opacity: 0, filter: "blur(4px)" },
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -6, opacity: 0, filter: "blur(4px)" },
}

const SEVERITY_LABEL: Record<ViolationSeverity, string> = {
  blocked: "Blocked",
  redacted: "Redacted",
  warning: "Warning",
}

export function PolicyViolation({
  ruleId,
  policyName,
  reason,
  severity = "blocked",
  excerpt,
  onAppeal,
  className = "",
}: PolicyViolationProps) {
  const [appealing, setAppealing] = React.useState(false)
  const [note, setNote] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const reduce = !!useReducedMotion()
  const swap = reduce ? INSTANT : SWAP

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    onAppeal?.(note.trim())
    setAppealing(false)
    setSubmitted(true)
  }

  return (
    <div
      data-slot="policy-violation"
      className={`rg-policy rg-policy--${severity} ${className}`}
      data-severity={severity}
      role="alert"
    >
      <div className="rg-policy__head">
        <span className="rg-policy__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <motion.path
              d="m14.5 9.5-5 5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? INSTANT : { duration: 0.3 }}
            />
            <motion.path
              d="m9.5 9.5 5 5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? INSTANT : { duration: 0.3, delay: 0.12 }}
            />
          </svg>
        </span>
        <span className="rg-policy__rule">{ruleId}</span>
        <span className="rg-policy__name">{policyName}</span>
        <span className="rg-policy__sev">{SEVERITY_LABEL[severity]}</span>
      </div>

      <p className="rg-policy__reason">{reason}</p>
      {excerpt && <code className="rg-policy__excerpt">{excerpt}</code>}

      <AnimatePresence mode="wait" initial={false}>
        {submitted ? (
          <motion.p
            key="sent"
            className="rg-policy__sent"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            transition={swap}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <motion.path
                d="M3.5 8.5 6.5 11.5 12.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? INSTANT : { duration: 0.35 }}
              />
            </svg>
            <span>Exception request routed to compliance queue.</span>
          </motion.p>
        ) : appealing ? (
          <motion.form
            key="form"
            className="rg-policy__form"
            onSubmit={handleSubmit}
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            exit="exit"
            transition={swap}
          >
            <input
              type="text"
              className="rg-policy__input"
              placeholder="Explain why an exception is needed..."
              aria-label="Why an exception is needed"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              autoFocus
            />
            <div className="rg-policy__actions">
              <motion.button
                type="submit"
                className="rg-policy__btn rg-policy__btn--submit"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                Submit appeal
              </motion.button>
              <motion.button
                type="button"
                className="rg-policy__btn"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
                onClick={() => setAppealing(false)}
              >
                Cancel
              </motion.button>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="trigger"
            className="rg-policy__foot"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            exit="exit"
            transition={swap}
          >
            <motion.button
              type="button"
              className="rg-policy__btn"
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={PRESS}
              onClick={() => setAppealing(true)}
            >
              Request exception
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PolicyViolation
