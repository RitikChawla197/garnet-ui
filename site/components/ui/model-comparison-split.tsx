"use client"

import * as React from "react"
import "./model-comparison-split.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ModelComparisonPane {
  id: string
  model: string
  provider?: string
  latencyMs: number
  costUsd: number
  tokens?: number
  output: string
}

export interface ModelComparisonSplitProps {
  /** Shared prompt evaluated across all panes. */
  prompt: string
  panes: ModelComparisonPane[]
  /** Initial preferred/winning pane ID. */
  defaultWinnerId?: string
  onPickWinner?: (pane: ModelComparisonPane) => void
  onRerun?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function ModelComparisonSplit({
  prompt,
  panes,
  defaultWinnerId,
  onPickWinner,
  onRerun,
  className = "",
}: ModelComparisonSplitProps) {
  const reduce = useReducedMotion()
  const [winnerId, setWinnerId] = React.useState<string | null>(defaultWinnerId ?? null)
  const [running, setRunning] = React.useState(false)
  const [runSeq, setRunSeq] = React.useState(0)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const fastestMs = React.useMemo(
    () => Math.min(...panes.map((p) => p.latencyMs)),
    [panes],
  )
  const cheapestCost = React.useMemo(
    () => Math.min(...panes.map((p) => p.costUsd)),
    [panes],
  )

  const rerun = () => {
    window.clearTimeout(timerRef.current)
    setRunning(true)
    onRerun?.()
    timerRef.current = window.setTimeout(() => {
      setRunning(false)
      setRunSeq((n) => n + 1)
    }, 360)
  }

  return (
    <div className={`rg-mcs ${className}`}>
      <div className="rg-mcs__prompt-bar">
        <div className="rg-mcs__prompt-left">
          <span className="rg-mcs__tag">Prompt</span>
          <span className="rg-mcs__prompt">{prompt}</span>
        </div>
        <motion.button
          type="button"
          className="rg-mcs__rerun"
          disabled={running}
          onClick={rerun}
          whileTap={reduce || running ? undefined : { scale: 0.96 }}
          transition={PRESS}
        >
          {running ? "Running…" : "Re-run"}
        </motion.button>
      </div>

      <div className="rg-mcs__grid" data-cols={Math.min(3, panes.length)}>
        {panes.map((pane) => {
          const isWin = winnerId === pane.id
          const isFastest = pane.latencyMs === fastestMs
          const isCheapest = pane.costUsd === cheapestCost
          return (
            <div key={pane.id} className="rg-mcs__pane" data-winner={isWin ? "on" : undefined}>
              <div className="rg-mcs__phead">
                <div className="rg-mcs__pname-wrap">
                  <span className="rg-mcs__model">{pane.model}</span>
                  {pane.provider && <span className="rg-mcs__prov">{pane.provider}</span>}
                </div>
                <button
                  type="button"
                  className="rg-mcs__pick"
                  data-picked={isWin ? "on" : undefined}
                  aria-pressed={isWin}
                  onClick={() => {
                    setWinnerId(isWin ? null : pane.id)
                    if (!isWin) onPickWinner?.(pane)
                  }}
                >
                  {isWin ? (
                    <>
                      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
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
                      Winner
                    </>
                  ) : (
                    "Pick"
                  )}
                </button>
              </div>

              <div className="rg-mcs__metrics">
                <span className="rg-mcs__metric" data-best={isFastest ? "on" : undefined}>
                  {pane.latencyMs}ms
                </span>
                <span className="rg-mcs__metric" data-best={isCheapest ? "on" : undefined}>
                  ${pane.costUsd.toFixed(4)}
                </span>
                {pane.tokens !== undefined && (
                  <span className="rg-mcs__metric">{pane.tokens} tok</span>
                )}
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={`${pane.id}-${runSeq}-${running ? "run" : "idle"}`}
                  className="rg-mcs__out"
                  initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
                  animate={{ opacity: running ? 0.45 : 1, y: 0, filter: "blur(0px)" }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={reduce ? INSTANT : SWAP}
                >
                  {pane.output}
                </motion.p>
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ModelComparisonSplit
