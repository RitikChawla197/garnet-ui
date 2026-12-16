"use client"

import * as React from "react"
import "./slider-range.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SliderRangeProps {
  label?: string
  min?: number
  max?: number
  step?: number
  mode?: "single" | "range"
  defaultValue?: [number, number]
  ticks?: number[]
  unit?: string
  onValueChange?: (value: [number, number]) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.22, bounce: 0.24 }

export function SliderRange({
  label = "Threshold",
  min = 0,
  max = 100,
  step = 5,
  mode = "range",
  defaultValue = [25, 75],
  ticks = [0, 25, 50, 75, 100],
  unit = "%",
  onValueChange,
  className = "",
}: SliderRangeProps) {
  const reduce = useReducedMotion()
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const [range, setRange] = React.useState<[number, number]>(defaultValue)
  const [dragging, setDragging] = React.useState<0 | 1 | null>(null)

  const clampSnap = React.useCallback(
    (raw: number) => {
      const snapped = Math.round(raw / step) * step
      return Math.min(max, Math.max(min, snapped))
    },
    [min, max, step],
  )

  const updateFromClientX = React.useCallback(
    (clientX: number, handleIdx: 0 | 1) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      const val = clampSnap(min + ratio * (max - min))
      setRange((prev) => {
        const next: [number, number] =
          mode === "single"
            ? [min, val]
            : handleIdx === 0
              ? [Math.min(val, prev[1] - step), prev[1]]
              : [prev[0], Math.max(val, prev[0] + step)]
        onValueChange?.(next)
        return next
      })
    },
    [clampSnap, min, max, mode, step, onValueChange],
  )

  const nudge = (handleIdx: 0 | 1, dir: number) => {
    setRange((prev) => {
      const target = clampSnap(prev[handleIdx] + dir * step)
      const next: [number, number] =
        mode === "single"
          ? [min, target]
          : handleIdx === 0
            ? [Math.min(target, prev[1] - step), prev[1]]
            : [prev[0], Math.max(target, prev[0] + step)]
      onValueChange?.(next)
      return next
    })
  }

  const pct = (v: number) => ((v - min) / (max - min || 1)) * 100
  const startPct = mode === "single" ? 0 : pct(range[0])
  const endPct = pct(range[1])

  return (
    <div className={`rg-sld ${className}`}>
      <div className="rg-sld__head">
        <span className="rg-sld__label">{label}</span>
        <span className="rg-sld__readout">
          {mode === "single" ? `${range[1]}${unit}` : `${range[0]}${unit} – ${range[1]}${unit}`}
        </span>
      </div>

      <div
        ref={trackRef}
        className="rg-sld__track"
        onPointerDown={(e) => {
          const rect = trackRef.current?.getBoundingClientRect()
          if (!rect) return
          const ratio = (e.clientX - rect.left) / rect.width
          const clickedVal = min + ratio * (max - min)
          const idx: 0 | 1 =
            mode === "single"
              ? 1
              : Math.abs(clickedVal - range[0]) < Math.abs(clickedVal - range[1])
                ? 0
                : 1
          setDragging(idx)
          updateFromClientX(e.clientX, idx)
        }}
        onPointerMove={(e) => {
          if (dragging !== null) updateFromClientX(e.clientX, dragging)
        }}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        <div
          className="rg-sld__fill"
          style={{ left: `${startPct}%`, width: `${Math.max(0, endPct - startPct)}%` }}
        />

        {(mode === "single" ? ([1] as const) : ([0, 1] as const)).map((idx) => {
          const val = range[idx]
          const active = dragging === idx
          return (
            <button
              key={idx}
              type="button"
              role="slider"
              aria-label={`${label} handle ${idx + 1}`}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={val}
              className="rg-sld__thumb"
              data-active={active ? "on" : undefined}
              style={{ left: `${pct(val)}%` }}
              onPointerDown={(e) => {
                e.stopPropagation()
                e.currentTarget.setPointerCapture(e.pointerId)
                setDragging(idx)
              }}
              onPointerMove={(e) => {
                if (dragging === idx) updateFromClientX(e.clientX, idx)
              }}
              onPointerUp={(e) => {
                e.stopPropagation()
                setDragging(null)
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                  e.preventDefault()
                  nudge(idx, 1)
                } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                  e.preventDefault()
                  nudge(idx, -1)
                }
              }}
            >
              <AnimatePresence>
                {active && (
                  <motion.span
                    className="rg-sld__tip"
                    initial={reduce ? false : { opacity: 0, y: 4, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={reduce ? INSTANT : POP}
                  >
                    {val}
                    {unit}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )
        })}
      </div>

      {ticks.length > 0 && (
        <div className="rg-sld__ticks">
          {ticks.map((t) => (
            <span key={t} className="rg-sld__tick">
              {t}
              {unit}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
