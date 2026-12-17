"use client"

import * as React from "react"
import "./progressive-image-blur-up.css"
import { motion, useReducedMotion } from "motion/react"

export interface ProgressiveImageBlurUpProps {
  title?: string
  decodeDelayMs?: number
  className?: string
}

const DECODE_SPRING = { duration: 0.44, ease: [0.22, 1, 0.36, 1] } as const
const INSTANT = { duration: 0 } as const

/**
 * Progressive Image Blur-Up — Renders an ultra-light blurred LQIP placeholder
 * that cross-fades and unblurs cleanly as high-resolution media decodes.
 */
export function ProgressiveImageBlurUp({
  title = "Vector Horizon · 1.8x",
  decodeDelayMs = 450,
  className = "",
}: ProgressiveImageBlurUpProps) {
  const reduced = Boolean(useReducedMotion())
  const [runId, setRunId] = React.useState(0)
  const [loaded, setLoaded] = React.useState(reduced)

  React.useEffect(() => {
    if (reduced) {
      setLoaded(true)
      return
    }
    setLoaded(false)
    const timer = window.setTimeout(() => setLoaded(true), decodeDelayMs)
    return () => window.clearTimeout(timer)
  }, [decodeDelayMs, reduced, runId])

  return (
    <div className={`rg-pib ${className}`.trim()}>
      <div className="rg-pib__head">
        <span className="rg-pib__status">
          {loaded ? "HD Decoded · Sharp" : "2.1KB Blur Placeholder…"}
        </span>
        <button
          type="button"
          className="rg-pib__reload"
          onClick={() => setRunId((n) => n + 1)}
        >
          Reload ↻
        </button>
      </div>

      <div className="rg-pib__frame">
        {/* Blurred LQIP Placeholder */}
        <div className="rg-pib__lqip" aria-hidden="true" />

        {/* High-res vector media dissolving in from blur */}
        <motion.div
          key={runId}
          className="rg-pib__hi"
          initial={reduced ? { opacity: 1 } : { opacity: 0, filter: "blur(18px)", scale: 1.07 }}
          animate={
            loaded
              ? { opacity: 1, filter: "blur(0px)", scale: 1 }
              : { opacity: 0.3, filter: "blur(18px)", scale: 1.07 }
          }
          transition={reduced ? INSTANT : DECODE_SPRING}
        >
          <svg
            viewBox="0 0 320 140"
            preserveAspectRatio="xMidYMid slice"
            className="rg-pib__art"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="rg-pib-sky" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--pib-accent)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.16" />
              </linearGradient>
            </defs>
            <rect width="320" height="140" fill="url(#rg-pib-sky)" />
            <circle cx="88" cy="54" r="22" fill="var(--pib-accent)" fillOpacity="0.65" />
            <path d="M0 110 C95 62, 185 118, 320 74 L320 140 L0 140 Z" fill="rgba(255,255,255,0.12)" />
            <path d="M0 124 C120 88, 220 130, 320 100 L320 140 L0 140 Z" fill="rgba(255,255,255,0.08)" />
          </svg>
          <span className="rg-pib__caption">{title}</span>
        </motion.div>
      </div>
    </div>
  )
}

export default ProgressiveImageBlurUp
