"use client"

import * as React from "react"
import "./diff-proposal.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface DiffLine {
  type: "add" | "remove" | "context"
  text: string
}

export interface DiffProposalProps {
  /** File the change applies to, e.g. `src/registry.json`. */
  filename: string
  lines: DiffLine[]
  /** Starting line number in the original file. */
  startLine?: number
  onAccept?: () => void
  onReject?: () => void
  className?: string
}

const SIGN = { add: "+", remove: "-", context: " " } as const

export function DiffProposal({
  filename,
  lines,
  startLine = 1,
  onAccept,
  onReject,
  className = "",
}: DiffProposalProps) {
  const [state, setState] = React.useState<"open" | "accepted" | "rejected">("open")
  const reduce = useReducedMotion()

  const added = lines.filter((l) => l.type === "add").length
  const removed = lines.filter((l) => l.type === "remove").length

  const settle = (next: "accepted" | "rejected") => {
    setState(next)
    ;(next === "accepted" ? onAccept : onReject)?.()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (state === "open" && e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      settle("accepted")
    }
  }

  return (
    <div
      className={`rg-diff rg-diff--${state} ${className}`}
      data-state={state}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="rg-diff__head">
        <span className="rg-diff__file">{filename}</span>
        <span className="rg-diff__stat rg-diff__stat--add">+{added}</span>
        <span className="rg-diff__stat rg-diff__stat--rm">−{removed}</span>
      </div>

      <div className="rg-diff__lines">
        {lines.map((line, i) => (
          <motion.div
            key={i}
            className={`rg-diff__line rg-diff__line--${line.type}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{
              opacity: state === "rejected" && line.type === "add" ? 0.25 : 1,
              x: 0,
            }}
            transition={reduce ? { duration: 0 } : { duration: 0.3, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="rg-diff__num">{startLine + i}</span>
            <span className="rg-diff__sign">{SIGN[line.type]}</span>
            <span className="rg-diff__text">{line.text}</span>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {state === "open" ? (
          <motion.div
            key="actions"
            className="rg-diff__foot"
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.22 }}
          >
            <button type="button" className="rg-diff__btn rg-diff__btn--accept" onClick={() => settle("accepted")}>
              Accept
            </button>
            <button type="button" className="rg-diff__btn" onClick={() => settle("rejected")}>
              Reject
            </button>
            <span className="rg-diff__hint">⌘⏎ to accept</span>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            className="rg-diff__foot rg-diff__foot--result"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.28 }}
          >
            <span className={`rg-diff__verdict rg-diff__verdict--${state}`}>
              {state === "accepted" ? "Applied to " : "Discarded — "}
              {state === "accepted" ? <code>{filename}</code> : "nothing changed"}
            </span>
            <button type="button" className="rg-diff__btn rg-diff__btn--ghost" onClick={() => setState("open")}>
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default DiffProposal
