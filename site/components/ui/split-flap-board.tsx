"use client"

import * as React from "react"
import "./split-flap-board.css"
import { useReducedMotion } from "motion/react"

export interface SplitFlapBoardProps {
  phrases?: string[]
  length?: number
  className?: string
}

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 "
const DEFAULT_PHRASES = ["GARNET 02", "DEPLOY OK", "EDGE 11MS"]

/**
 * Split-Flap Board — Mechanical departure-board character flipping rolling
 * each glyph sequentially through intermediate symbols to its target word.
 */
export function SplitFlapBoard({
  phrases = DEFAULT_PHRASES,
  length = 9,
  className = "",
}: SplitFlapBoardProps) {
  const reduced = Boolean(useReducedMotion())
  const [idx, setIdx] = React.useState(0)
  const target = (phrases[idx] ?? "").toUpperCase().padEnd(length, " ").slice(0, length)
  const [chars, setChars] = React.useState<string[]>(() => target.split(""))

  React.useEffect(() => {
    if (reduced) {
      setChars(target.split(""))
      return
    }

    let step = 0
    const maxSteps = 14
    const timer = window.setInterval(() => {
      step += 1
      setChars(
        target.split("").map((goal, i) => {
          const threshold = Math.min(maxSteps, 4 + i)
          if (step >= threshold) return goal
          return CHARSET[(step * 5 + i * 7) % CHARSET.length]
        }),
      )
      if (step >= maxSteps) window.clearInterval(timer)
    }, 45)

    return () => window.clearInterval(timer)
  }, [reduced, target])

  return (
    <div className={`rg-sfb ${className}`.trim()}>
      <div className="rg-sfb__board" aria-live="polite">
        {chars.map((ch, i) => (
          <span key={i} className="rg-sfb__cell">
            <span className="rg-sfb__split" aria-hidden="true" />
            <span>{ch}</span>
          </span>
        ))}
      </div>
      <div className="rg-sfb__foot">
        <span className="rg-sfb__label">Status Gate</span>
        <button
          type="button"
          className="rg-sfb__btn"
          onClick={() => setIdx((n) => (n + 1) % phrases.length)}
        >
          Flip message →
        </button>
      </div>
    </div>
  )
}

export default SplitFlapBoard
