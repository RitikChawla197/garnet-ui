"use client"

import * as React from "react"
import "./confidence-indicator.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ConfidenceFactor {
  label: string
  status: "good" | "warn" | "weak"
}

export interface ConfidenceIndicatorProps {
  /** Confidence score from 0 to 100. */
  score: number
  /** Summary label explaining the level. */
  summary?: string
  /** Underlying basis factors explaining how the score was computed. */
  factors: ConfidenceFactor[]
  defaultExpanded?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }

export function ConfidenceIndicator({
  score,
  summary,
  factors,
  defaultExpanded = false,
  className = "",
}: ConfidenceIndicatorProps) {
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(defaultExpanded)
  const clamped = Math.max(0, Math.min(100, Math.round(score)))
  const band = clamped >= 75 ? "high" : clamped >= 45 ? "medium" : "low"
  const activeBars = Math.max(1, Math.round((clamped / 100) * 5))

  const label =
    summary ??
    (band === "high"
      ? "High certainty · Grounded"
      : band === "medium"
        ? "Moderate uncertainty · Verify key facts"
        : "Low confidence · Sparse citations")

  return (
    <div className={`rg-conf ${className}`} data-band={band}>
      <button
        type="button"
        className="rg-conf__bar"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <div className="rg-conf__left">
          <div className="rg-conf__bars" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className="rg-conf__pip"
                data-on={n <= activeBars ? "on" : undefined}
                style={{ height: 6 + n * 2 }}
              />
            ))}
          </div>
          <span className="rg-conf__pct">{clamped}%</span>
          <span className="rg-conf__label">{label}</span>
        </div>

        <span className="rg-conf__basis-btn">
          <span>{open ? "Hide basis" : "Why?"}</span>
          <motion.span
            className="rg-conf__chev"
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduce ? INSTANT : SWAP}
            aria-hidden="true"
          >
            ▾
          </motion.span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="basis"
            className="rg-conf__panel"
            initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            <ul className="rg-conf__list">
              {factors.map((f) => (
                <li key={f.label} className="rg-conf__item" data-tone={f.status}>
                  <span className="rg-conf__dot" aria-hidden="true" />
                  <span>{f.label}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ConfidenceIndicator
