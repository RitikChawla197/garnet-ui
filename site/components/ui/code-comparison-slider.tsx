"use client"

import * as React from "react"
import "./code-comparison-slider.css"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

export interface CodeComparisonSliderProps {
  beforeTitle?: string
  afterTitle?: string
  beforeCode: string
  afterCode: string
  /** Initial divider percentage (10-90). Defaults to 52. */
  defaultPosition?: number
  className?: string
}

const SLIDE_SPRING = { stiffness: 460, damping: 36, mass: 0.28 } as const
const PRESS_SPRING = { type: "spring" as const, stiffness: 520, damping: 24, mass: 0.5 }

/**
 * Code Comparison Slider — Sub-pixel smooth GPU-driven before/after split
 * comparator with continuous pointer lock, spring-animated jumps, and keyboard stepping.
 */
export function CodeComparisonSlider({
  beforeTitle = "Before",
  afterTitle = "After",
  beforeCode,
  afterCode,
  defaultPosition = 52,
  className = "",
}: CodeComparisonSliderProps) {
  const reduced = Boolean(useReducedMotion())
  const clampedDefault = Math.max(10, Math.min(90, defaultPosition))
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const draggingRef = React.useRef(false)
  const [dragging, setDragging] = React.useState(false)
  const [displayPct, setDisplayPct] = React.useState(Math.round(clampedDefault))

  const targetPct = useMotionValue(clampedDefault)
  const smoothPct = useSpring(targetPct, SLIDE_SPRING)

  const clipPath = useTransform(smoothPct, (p) => `inset(0 ${(100 - p).toFixed(3)}% 0 0)`)
  const dividerLeft = useTransform(smoothPct, (p) => `${p.toFixed(3)}%`)

  React.useEffect(() => {
    return smoothPct.on("change", (v) => {
      const next = Math.round(v)
      setDisplayPct((prev) => (prev === next ? prev : next))
    })
  }, [smoothPct])

  const setPosition = React.useCallback(
    (pct: number, immediate = false) => {
      const clamped = Math.max(10, Math.min(90, pct))
      targetPct.set(clamped)
      if (immediate || reduced) {
        smoothPct.jump(clamped)
        setDisplayPct(Math.round(clamped))
      }
    },
    [reduced, smoothPct, targetPct],
  )

  const updateFromClientX = React.useCallback(
    (clientX: number, immediate = false) => {
      const el = stageRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100
      setPosition(pct, immediate)
    },
    [setPosition],
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const curr = targetPct.get()
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      setPosition(curr - 5)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      setPosition(curr + 5)
    } else if (e.key === "Home") {
      e.preventDefault()
      setPosition(10)
    } else if (e.key === "End") {
      e.preventDefault()
      setPosition(90)
    }
  }

  return (
    <div className={`rg-ccs ${className}`.trim()} data-reduced={reduced ? "on" : undefined}>
      <div className="rg-ccs__head">
        <button
          type="button"
          className="rg-ccs__pill rg-ccs__pill--before"
          onClick={() => setPosition(86)}
          title="Slide to reveal Before code"
        >
          {beforeTitle}
        </button>
        <button
          type="button"
          className="rg-ccs__pct"
          onClick={() => setPosition(50)}
          title="Reset divider to 50%"
        >
          {displayPct}%
        </button>
        <button
          type="button"
          className="rg-ccs__pill rg-ccs__pill--after"
          onClick={() => setPosition(14)}
          title="Slide to reveal After code"
        >
          {afterTitle}
        </button>
      </div>

      <div
        ref={stageRef}
        className="rg-ccs__stage"
        data-dragging={dragging ? "on" : undefined}
        onPointerDown={(e) => {
          draggingRef.current = true
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
          // Smooth glide on click jump
          updateFromClientX(e.clientX, false)
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return
          // Zero-lag sub-pixel tracking while actively dragging
          updateFromClientX(e.clientX, true)
        }}
        onPointerUp={() => {
          draggingRef.current = false
          setDragging(false)
        }}
        onPointerCancel={() => {
          draggingRef.current = false
          setDragging(false)
        }}
      >
        <pre className="rg-ccs__pane rg-ccs__pane--after" aria-label={afterTitle}>
          <code>{afterCode}</code>
        </pre>

        <motion.pre
          className="rg-ccs__pane rg-ccs__pane--before"
          aria-label={beforeTitle}
          style={{ clipPath }}
        >
          <code>{beforeCode}</code>
        </motion.pre>

        <motion.div
          role="slider"
          tabIndex={0}
          aria-label="Comparison divider"
          aria-valuemin={10}
          aria-valuemax={90}
          aria-valuenow={displayPct}
          className="rg-ccs__divider"
          style={{ left: dividerLeft }}
          onKeyDown={handleKeyDown}
        >
          <motion.span
            className="rg-ccs__handle"
            aria-hidden="true"
            animate={reduced ? undefined : { scale: dragging ? 1.12 : 1 }}
            transition={PRESS_SPRING}
          >
            <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 3 1.5 6 4 9M8 3l2.5 3L8 9" />
            </svg>
          </motion.span>
        </motion.div>
      </div>
    </div>
  )
}

export default CodeComparisonSlider
