"use client"

import * as React from "react"
import "./text-highlighter.css"
import { motion, useInView, useReducedMotion } from "motion/react"

export type HighlighterVariant = "marker" | "underline"

export interface TextHighlighterProps {
  children: React.ReactNode
  variant?: HighlighterVariant
  delay?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWEEP_EASE = [0.22, 1, 0.36, 1] as const

/**
 * Text Highlighter — Sweeps an accent marker band or animated SVG stroke
 * behind emphasized phrases when entering view or replayed.
 */
export function TextHighlighter({
  children,
  variant = "marker",
  delay = 0.08,
  className = "",
}: TextHighlighterProps) {
  const reduced = Boolean(useReducedMotion())
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })

  return (
    <span
      ref={ref}
      className={`rg-thl rg-thl--${variant} ${className}`.trim()}
    >
      {variant === "marker" ? (
        <motion.span
          className="rg-thl__band"
          aria-hidden="true"
          initial={reduced ? false : { scaleX: 0 }}
          animate={reduced || inView ? { scaleX: 1 } : { scaleX: 0 }}
          transition={reduced ? INSTANT : { duration: 0.55, delay, ease: SWEEP_EASE }}
        />
      ) : (
        <svg
          viewBox="0 0 120 10"
          preserveAspectRatio="none"
          className="rg-thl__svg"
          aria-hidden="true"
        >
          <motion.path
            d="M 2 6 Q 60 2 118 6"
            fill="none"
            stroke="var(--thl-accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={reduced || inView ? { pathLength: 1 } : { pathLength: 0 }}
            transition={reduced ? INSTANT : { duration: 0.6, delay, ease: SWEEP_EASE }}
          />
        </svg>
      )}
      <span className="rg-thl__text">{children}</span>
    </span>
  )
}

export default TextHighlighter
