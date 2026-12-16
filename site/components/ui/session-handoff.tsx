"use client"

import * as React from "react"
import "./session-handoff.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SessionHandoffProps {
  reason: string
  contextSummary: string[]
  targetTeam?: string
  eta?: string
  assigneeName?: string
  onEscalate?: () => void | Promise<void>
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function SessionHandoff({
  reason,
  contextSummary,
  targetTeam = "Tier-2 Support",
  eta = "~2m wait",
  assigneeName = "Maya Chen",
  onEscalate,
  className = "",
}: SessionHandoffProps) {
  const reduce = useReducedMotion()
  const [status, setStatus] = React.useState<"pending" | "connecting" | "handed_off">("pending")
  const [expanded, setExpanded] = React.useState(false)

  const escalate = async () => {
    if (status !== "pending") return
    setStatus("connecting")
    try {
      await onEscalate?.()
      setStatus("handed_off")
    } catch {
      setStatus("pending")
    }
  }

  return (
    <div className={`rg-shc ${className}`} data-status={status}>
      <div className="rg-shc__top">
        <div className="rg-shc__title-wrap">
          <span className="rg-shc__dot" aria-hidden="true" />
          <span className="rg-shc__title">Human handoff</span>
        </div>
        <span className="rg-shc__queue">
          {targetTeam} · {eta}
        </span>
      </div>

      <p className="rg-shc__reason">{reason}</p>

      <div className="rg-shc__ctx">
        {contextSummary.map((item) => (
          <span key={item} className="rg-shc__chip">
            {item}
          </span>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="ctx-detail"
            className="rg-shc__detail"
            initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            Transcript, tool calls, and policy flags will transfer with this session so the customer never repeats themselves.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rg-shc__foot">
        <button
          type="button"
          className="rg-shc__link"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? "Hide bundle" : "Context bundle"}
        </button>

        <AnimatePresence mode="popLayout" initial={false}>
          {status === "handed_off" ? (
            <motion.span
              key="done"
              className="rg-shc__done"
              initial={reduce ? false : { opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                <motion.path
                  d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? INSTANT : { duration: 0.25, ease: EASE_OUT }}
                />
              </svg>
              Transferred to {assigneeName}
            </motion.span>
          ) : (
            <motion.button
              key="go"
              type="button"
              className="rg-shc__cta"
              disabled={status === "connecting"}
              onClick={escalate}
              initial={reduce ? false : { opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(3px)" }}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={reduce ? INSTANT : PRESS}
            >
              {status === "connecting" ? "Routing…" : "Escalate session"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SessionHandoff
