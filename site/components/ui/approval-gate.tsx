"use client"

import * as React from "react"
import "./approval-gate.css"
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react"

export type ApprovalStatus = "pending" | "approved" | "rejected" | "escalated"

export interface ApprovalGateProps {
  /** Action awaiting human authorization. */
  title: string
  /** Optional summary or command/payload preview. */
  detail?: string
  /** Initiating agent or workflow name. */
  actor?: string
  risk?: "low" | "medium" | "high"
  /** Countdown seconds before auto-escalation. Set 0 to disable timer. */
  timeoutSeconds?: number
  escalateTo?: string
  status?: ApprovalStatus
  onApprove?: () => void
  onReject?: (reason: string) => void
  onEscalate?: () => void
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

const STATUS_META: Record<ApprovalStatus, string> = {
  pending: "Awaiting approval",
  approved: "Approved",
  rejected: "Rejected",
  escalated: "Escalated",
}

export function ApprovalGate({
  title,
  detail,
  actor = "deploy-agent",
  risk = "high",
  timeoutSeconds = 45,
  escalateTo = "sec-ops@company.com",
  status: controlledStatus,
  onApprove,
  onReject,
  onEscalate,
  className = "",
}: ApprovalGateProps) {
  const [innerStatus, setInnerStatus] = React.useState<ApprovalStatus>(controlledStatus ?? "pending")
  const [remaining, setRemaining] = React.useState(timeoutSeconds)
  const [rejecting, setRejecting] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const [submittedReason, setSubmittedReason] = React.useState("")
  const reduce = !!useReducedMotion()

  const status = controlledStatus ?? innerStatus
  const swap = reduce ? INSTANT : SWAP

  React.useEffect(() => {
    if (controlledStatus !== undefined) setInnerStatus(controlledStatus)
  }, [controlledStatus])

  React.useEffect(() => {
    setRemaining(timeoutSeconds)
  }, [timeoutSeconds])

  React.useEffect(() => {
    if (status !== "pending" || timeoutSeconds <= 0) return
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(id)
          if (controlledStatus === undefined) setInnerStatus("escalated")
          setRejecting(false)
          onEscalate?.()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [status, timeoutSeconds, controlledStatus, onEscalate])

  const ratio = timeoutSeconds > 0 ? Math.max(0, Math.min(1, remaining / timeoutSeconds)) : 0
  const circ = 2 * Math.PI * 8

  const handleApprove = () => {
    if (controlledStatus === undefined) setInnerStatus("approved")
    setRejecting(false)
    onApprove?.()
  }

  const submitReject = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = reason.trim() || "Blocked by reviewer"
    setSubmittedReason(clean)
    if (controlledStatus === undefined) setInnerStatus("rejected")
    setRejecting(false)
    onReject?.(clean)
  }

  return (
    <div
      data-slot="approval-gate"
      className={`rg-gate rg-gate--${status} ${className}`}
      data-status={status}
      data-risk={risk}
      role="region"
      aria-label={`Approval gate: ${title}`}
    >
      <div className="rg-gate__head">
        <span className="rg-gate__actor">{actor}</span>
        <span className={`rg-gate__risk rg-gate__risk--${risk}`}>
          <span className="rg-gate__risk-dot" aria-hidden="true" />
          {risk} risk
        </span>

        <div className="rg-gate__status">
          {status === "pending" && timeoutSeconds > 0 && (
            <span className="rg-gate__ring" aria-label={`${remaining} seconds until escalation`}>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <circle cx="10" cy="10" r="8" className="rg-gate__ring-track" />
                <motion.circle
                  cx="10"
                  cy="10"
                  r="8"
                  className="rg-gate__ring-arc"
                  strokeDasharray={circ}
                  animate={{ strokeDashoffset: circ * (1 - ratio) }}
                  transition={reduce ? INSTANT : { duration: 0.45, ease: "easeOut" }}
                />
              </svg>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{remaining}s</span>
            </span>
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={status}
              className="rg-gate__badge"
              variants={swapVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={swap}
            >
              {STATUS_META[status]}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <h3 className="rg-gate__title">{title}</h3>
      {detail && <p className="rg-gate__detail">{detail}</p>}

      <AnimatePresence mode="wait" initial={false}>
        {status === "pending" ? (
          rejecting ? (
            <motion.form
              key="reject-form"
              className="rg-gate__form"
              onSubmit={submitReject}
              variants={swapVariants}
              initial={reduce ? false : "enter"}
              animate="center"
              exit="exit"
              transition={swap}
            >
              <input
                type="text"
                className="rg-gate__input"
                placeholder="Reason for rejection (logged to audit)..."
                aria-label="Reason for rejection"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                autoFocus
              />
              <div className="rg-gate__actions">
                <motion.button
                  type="submit"
                  className="rg-gate__btn rg-gate__btn--danger"
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                >
                  Confirm Reject
                </motion.button>
                <motion.button
                  type="button"
                  className="rg-gate__btn"
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                  onClick={() => setRejecting(false)}
                >
                  Cancel
                </motion.button>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="action-row"
              className="rg-gate__foot"
              variants={swapVariants}
              initial={reduce ? false : "enter"}
              animate="center"
              exit="exit"
              transition={swap}
            >
              <div className="rg-gate__actions">
                <motion.button
                  type="button"
                  className="rg-gate__btn rg-gate__btn--approve"
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  transition={PRESS}
                  onClick={handleApprove}
                >
                  Approve
                </motion.button>
                <motion.button
                  type="button"
                  className="rg-gate__btn"
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                  onClick={() => setRejecting(true)}
                >
                  Reject…
                </motion.button>
              </div>
              {timeoutSeconds > 0 && (
                <span className="rg-gate__esc">Escalates → {escalateTo}</span>
              )}
            </motion.div>
          )
        ) : (
          <motion.div
            key="resolved"
            className="rg-gate__outcome"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            transition={swap}
          >
            {status === "approved" && (
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                <motion.path
                  d="M3.5 8.5 6.5 11.5 12.5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? INSTANT : { duration: 0.35, ease: [0.65, 0, 0.35, 1] }}
                />
              </svg>
            )}
            <span>
              {status === "approved" && "Authorized by human reviewer."}
              {status === "rejected" && `Denied: ${submittedReason || "Blocked by reviewer"}`}
              {status === "escalated" && `Timed out — escalated to ${escalateTo}.`}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ApprovalGate
