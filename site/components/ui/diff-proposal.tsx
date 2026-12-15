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

const SIGN = { add: "+", remove: "−", context: " " } as const
const SWAP = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 24, mass: 0.5 }
const EASE = [0.22, 1, 0.36, 1] as const

export function DiffProposal({
  filename,
  lines,
  startLine = 1,
  onAccept,
  onReject,
  className = "",
}: DiffProposalProps) {
  const [state, setState] = React.useState<"open" | "accepted" | "rejected">("open")
  const reduce = Boolean(useReducedMotion())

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

  const swapVariants = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 4, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -4, filter: "blur(4px)" },
      }

  return (
    <div
      className={`rg-diff rg-diff--${state} ${className}`.trim()}
      data-state={state}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="rg-diff__head">
        <span className="rg-diff__file">{filename}</span>
        <div className="rg-diff__stats">
          <span className="rg-diff__stat rg-diff__stat--add">+{added}</span>
          <span className="rg-diff__stat rg-diff__stat--rm">−{removed}</span>
        </div>
      </div>

      <div className="rg-diff__well">
        <div className="rg-diff__lines">
          {lines.map((line, i) => (
            <motion.div
              key={i}
              className={`rg-diff__line rg-diff__line--${line.type}`}
              initial={reduce ? false : { opacity: 0, x: -6 }}
              animate={{
                opacity: state === "rejected" && line.type === "add" ? 0.32 : 1,
                x: 0,
              }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.24, delay: Math.min(i * 0.03, 0.14), ease: EASE }
              }
            >
              <span className="rg-diff__num">{startLine + i}</span>
              <span className="rg-diff__sign">{SIGN[line.type]}</span>
              <span className="rg-diff__text">{line.text}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="rg-diff__foot-wrap">
        <AnimatePresence mode="wait" initial={false}>
          {state === "open" ? (
            <motion.div
              key="actions"
              className="rg-diff__foot"
              variants={swapVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={reduce ? { duration: 0.08 } : { duration: 0.14, ease: EASE }}
            >
              <motion.button
                type="button"
                className="rg-diff__btn rg-diff__btn--accept"
                onClick={() => settle("accepted")}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                Accept
              </motion.button>
              <motion.button
                type="button"
                className="rg-diff__btn"
                onClick={() => settle("rejected")}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                Reject
              </motion.button>
              <span className="rg-diff__hint">⌘⏎</span>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              className="rg-diff__foot rg-diff__foot--result"
              variants={swapVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={reduce ? { duration: 0.08 } : { duration: 0.14, ease: EASE }}
            >
              <span className={`rg-diff__verdict rg-diff__verdict--${state}`}>
                <span className="rg-diff__verdict-dot" aria-hidden />
                {state === "accepted" ? (
                  <>
                    Applied to <code>{filename}</code>
                  </>
                ) : (
                  "Discarded changes"
                )}
              </span>
              <motion.button
                type="button"
                className="rg-diff__btn rg-diff__btn--ghost"
                onClick={() => setState("open")}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                Undo
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default DiffProposal
