"use client"

import * as React from "react"
import "./rotary-scrubber.css"
import { useReducedMotion } from "motion/react"

export interface RotaryScrubberProps {
  label?: string
  min?: number
  max?: number
  step?: number
  defaultValue?: number
  decimals?: number
  unit?: string
  onValueChange?: (value: number) => void
  className?: string
}

const MIN_ANGLE = -135
const MAX_ANGLE = 135
const TICKS = 21

/**
 * Tactile Rotary Scrubber — Precision hairline SVG jog-wheel with degree ticks,
 * glowing --accent arc sweep, and pointer drag + keyboard parameter scrubbing.
 */
export function RotaryScrubber({
  label = "Temperature",
  min = 0,
  max = 2,
  step = 0.05,
  defaultValue = 0.7,
  decimals = 2,
  unit = "",
  onValueChange,
  className = "",
}: RotaryScrubberProps) {
  const reduced = Boolean(useReducedMotion())
  const dialRef = React.useRef<HTMLDivElement>(null)
  const [value, setValue] = React.useState(defaultValue)
  const [dragging, setDragging] = React.useState(false)
  const dragStartRef = React.useRef({ y: 0, startVal: defaultValue })

  const pct = Math.max(0, Math.min(1, (value - min) / Math.max(0.0001, max - min)))
  const angle = MIN_ANGLE + pct * (MAX_ANGLE - MIN_ANGLE)

  const commit = React.useCallback(
    (raw: number) => {
      const snapped = Math.round(raw / step) * step
      const clamped = Number(Math.max(min, Math.min(max, snapped)).toFixed(decimals))
      setValue(clamped)
      onValueChange?.(clamped)
    },
    [decimals, max, min, onValueChange, step],
  )

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartRef.current = { y: e.clientY, startVal: value }
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const dy = dragStartRef.current.y - e.clientY
    const span = max - min
    commit(dragStartRef.current.startVal + (dy / 130) * span)
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    setDragging(false)
  }

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return
    e.preventDefault()
    commit(value + (e.deltaY < 0 ? step : -step))
  }

  const r = 46
  const circ = 2 * Math.PI * r
  const sweepFrac = (MAX_ANGLE - MIN_ANGLE) / 360
  const trackLen = circ * sweepFrac
  const activeLen = trackLen * pct

  return (
    <div className={`rg-rsc ${className}`.trim()} data-dragging={dragging ? "on" : undefined}>
      <div
        ref={dialRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        className="rg-rsc__dial"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onKeyDown={(e) => {
          const mul = e.shiftKey ? 4 : 1
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault()
            commit(value + step * mul)
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault()
            commit(value - step * mul)
          } else if (e.key === "Home") {
            e.preventDefault()
            commit(min)
          } else if (e.key === "End") {
            e.preventDefault()
            commit(max)
          }
        }}
      >
        <svg viewBox="0 0 120 120" className="rg-rsc__svg" aria-hidden="true">
          {/* Hairline degree ticks */}
          {Array.from({ length: TICKS }).map((_, i) => {
            const tPct = i / (TICKS - 1)
            const tAng = ((MIN_ANGLE + tPct * (MAX_ANGLE - MIN_ANGLE) - 90) * Math.PI) / 180
            const lit = tPct <= pct
            const r1 = i % 5 === 0 ? 52 : 53.5
            const r2 = 57.5
            return (
              <line
                key={i}
                x1={(60 + Math.cos(tAng) * r1).toFixed(1)}
                y1={(60 + Math.sin(tAng) * r1).toFixed(1)}
                x2={(60 + Math.cos(tAng) * r2).toFixed(1)}
                y2={(60 + Math.sin(tAng) * r2).toFixed(1)}
                className="rg-rsc__tick"
                data-lit={lit ? "on" : undefined}
              />
            )
          })}

          {/* Track arc */}
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            className="rg-rsc__track"
            strokeDasharray={`${trackLen} ${circ}`}
            transform="rotate(135 60 60)"
          />

          {/* Active accent arc */}
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            className="rg-rsc__arc"
            strokeDasharray={`${activeLen} ${circ}`}
            transform="rotate(135 60 60)"
          />

          {/* Inner hairline cap + indicator needle */}
          <circle cx="60" cy="60" r="34" className="rg-rsc__cap" />
          <g transform={`rotate(${angle} 60 60)`} style={reduced ? undefined : { transition: dragging ? "none" : "transform 0.14s ease-out" }}>
            <line x1="60" y1="30" x2="60" y2="39" className="rg-rsc__needle" />
          </g>
        </svg>

        <div className="rg-rsc__readout">
          <span className="rg-rsc__val">
            {value.toFixed(decimals)}
            {unit}
          </span>
        </div>
      </div>

      <div className="rg-rsc__foot">
        <span className="rg-rsc__label">{label}</span>
        <span className="rg-rsc__hint">Drag vertically or ↑↓</span>
      </div>
    </div>
  )
}

export default RotaryScrubber
