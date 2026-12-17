"use client"

import * as React from "react"
import "./rubber-band-overscroll.css"
import { motion, useReducedMotion } from "motion/react"

export interface RubberBandOverscrollProps {
  items?: string[]
  className?: string
}

const DEFAULT_ITEMS = ["Edge Gateway", "Token Store", "Policy Filter", "Trace Engine"]
const SPRING = { type: "spring", stiffness: 420, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Rubber-Band Overscroll — Non-linear elastic resistance when dragging past
 * the top or bottom edge of a container, snapping smoothly back on release.
 */
export function RubberBandOverscroll({
  items = DEFAULT_ITEMS,
  className = "",
}: RubberBandOverscrollProps) {
  const reduced = Boolean(useReducedMotion())
  const [offset, setOffset] = React.useState(0)
  const startY = React.useRef<number | null>(null)

  const damp = (raw: number) => {
    const sign = raw < 0 ? -1 : 1
    const abs = Math.abs(raw)
    return sign * ((abs * 0.55) / (1 + abs * 0.009))
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startY.current = e.clientY
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startY.current === null || reduced) return
    setOffset(damp(e.clientY - startY.current))
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startY.current === null) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    startY.current = null
    setOffset(0)
  }

  return (
    <div className={`rg-rbo ${className}`.trim()}>
      <div className="rg-rbo__head">
        <span className="rg-rbo__meta">
          {offset === 0
            ? "Drag up or down to stretch bounds"
            : `Stretch ${offset > 0 ? "+" : ""}${Math.round(offset)}px`}
        </span>
      </div>

      <div
        className="rg-rbo__frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <motion.div
          className="rg-rbo__list"
          animate={reduced ? undefined : { y: offset }}
          transition={startY.current !== null ? INSTANT : SPRING}
        >
          {items.map((label, idx) => (
            <div key={label} className="rg-rbo__row">
              <span className="rg-rbo__idx">0{idx + 1}</span>
              <span>{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default RubberBandOverscroll
