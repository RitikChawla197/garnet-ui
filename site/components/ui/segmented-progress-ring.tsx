"use client"

import * as React from "react"
import "./segmented-progress-ring.css"
import { useReducedMotion } from "motion/react"

export interface RingStage {
  id: string
  label: string
  status: "done" | "active" | "pending"
}

export interface SegmentedProgressRingProps {
  stages?: RingStage[]
  className?: string
}

const DEFAULT_STAGES: RingStage[] = [
  { id: "st1", label: "Validate", status: "done" },
  { id: "st2", label: "Bundle", status: "done" },
  { id: "st3", label: "Sign", status: "active" },
  { id: "st4", label: "Publish", status: "pending" },
]

/**
 * Segmented Progress Ring — Circular progress split into distinct labelled
 * arc segments, each filling sequentially in its stage state colour.
 */
export function SegmentedProgressRing({
  stages = DEFAULT_STAGES,
  className = "",
}: SegmentedProgressRingProps) {
  const reduced = Boolean(useReducedMotion())
  const [completedCount, setCompletedCount] = React.useState(() =>
    stages.filter((s) => s.status === "done").length,
  )

  const total = stages.length
  const r = 42
  const circ = 2 * Math.PI * r
  const gapPx = 7
  const segLen = circ / total - gapPx

  const advance = () => {
    setCompletedCount((c) => (c >= total ? 1 : c + 1))
  }

  return (
    <div className={`rg-spr ${className}`.trim()} data-reduced={reduced ? "on" : undefined}>
      <div className="rg-spr__dial">
        <svg viewBox="0 0 110 110" className="rg-spr__svg" aria-hidden="true">
          {stages.map((s, idx) => {
            const rot = -90 + idx * (360 / total) + 3
            const isDone = idx < completedCount
            const isActive = idx === completedCount
            return (
              <g key={s.id} transform={`rotate(${rot} 55 55)`}>
                <circle
                  cx="55"
                  cy="55"
                  r={r}
                  fill="none"
                  className="rg-spr__track"
                  strokeDasharray={`${segLen} ${circ}`}
                />
                <circle
                  cx="55"
                  cy="55"
                  r={r}
                  fill="none"
                  className="rg-spr__arc"
                  data-state={isDone ? "done" : isActive ? "active" : "pending"}
                  strokeDasharray={`${isDone ? segLen : isActive ? segLen * 0.55 : 0} ${circ}`}
                />
              </g>
            )
          })}
        </svg>
        <div className="rg-spr__center">
          <span className="rg-spr__num">
            {completedCount}/{total}
          </span>
        </div>
      </div>

      <div className="rg-spr__list">
        {stages.map((s, idx) => {
          const isDone = idx < completedCount
          const isActive = idx === completedCount
          return (
            <div
              key={s.id}
              className="rg-spr__row"
              data-state={isDone ? "done" : isActive ? "active" : "pending"}
            >
              <span className="rg-spr__dot" aria-hidden="true" />
              <span>{s.label}</span>
            </div>
          )
        })}
        <button type="button" className="rg-spr__btn" onClick={advance}>
          {completedCount >= total ? "Reset ↻" : "Advance stage →"}
        </button>
      </div>
    </div>
  )
}

export default SegmentedProgressRing
