"use client"

import * as React from "react"
import "./code-comparison-slider.css"
import { useReducedMotion } from "motion/react"

export interface CodeComparisonSliderProps {
  beforeTitle?: string
  afterTitle?: string
  beforeCode: string
  afterCode: string
  /** Initial divider percentage (10-90). Defaults to 50. */
  defaultPosition?: number
  className?: string
}

/**
 * Code Comparison Slider — Draggable and keyboard-accessible before/after
 * split comparator for code diffs and configuration transformations.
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
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = React.useState(Math.max(10, Math.min(90, defaultPosition)))
  const [dragging, setDragging] = React.useState(false)

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100
    setPos(Math.round(Math.max(10, Math.min(90, pct))))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      setPos((p) => Math.max(10, p - 5))
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      setPos((p) => Math.min(90, p + 5))
    } else if (e.key === "Home") {
      e.preventDefault()
      setPos(10)
    } else if (e.key === "End") {
      e.preventDefault()
      setPos(90)
    }
  }

  return (
    <div className={`rg-ccs ${className}`.trim()} data-reduced={reduced ? "on" : undefined}>
      <div className="rg-ccs__head">
        <span className="rg-ccs__pill rg-ccs__pill--before">{beforeTitle}</span>
        <span className="rg-ccs__pct">{pos}%</span>
        <span className="rg-ccs__pill rg-ccs__pill--after">{afterTitle}</span>
      </div>

      <div
        ref={stageRef}
        className="rg-ccs__stage"
        data-dragging={dragging ? "on" : undefined}
        onPointerDown={(e) => {
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (!dragging) return
          updateFromClientX(e.clientX)
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <pre className="rg-ccs__pane rg-ccs__pane--after" aria-label={afterTitle}>
          <code>{afterCode}</code>
        </pre>

        <pre
          className="rg-ccs__pane rg-ccs__pane--before"
          aria-label={beforeTitle}
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <code>{beforeCode}</code>
        </pre>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparison divider"
          aria-valuemin={10}
          aria-valuemax={90}
          aria-valuenow={pos}
          className="rg-ccs__divider"
          style={{ left: `${pos}%` }}
          onKeyDown={handleKeyDown}
        >
          <span className="rg-ccs__handle" aria-hidden="true">
            <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 3 1.5 6 4 9M8 3l2.5 3L8 9" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  )
}

export default CodeComparisonSlider
