"use client"

import * as React from "react"
import "./slider-range.css"
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react"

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
const POP = { type: "spring" as const, duration: 0.2, bounce: 0.2 }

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
  const draggingRef = React.useRef<0 | 1 | null>(null)
  const [range, setRange] = React.useState<[number, number]>(defaultValue)
  const [dragging, setDragging] = React.useState<0 | 1 | null>(null)

  const span = max - min || 1
  const toPct = React.useCallback((v: number) => ((v - min) / span) * 100, [min, span])

  const clampSnap = React.useCallback(
    (raw: number) => {
      const snapped = Math.round(raw / step) * step
      return Math.min(max, Math.max(min, snapped))
    },
    [min, max, step],
  )

  // Continuous spring-tracked percentages for buttery 60fps glide even on discrete steps
  const pctSpring0 = useSpring(mode === "single" ? 0 : toPct(defaultValue[0]), {
    stiffness: 520,
    damping: 38,
    mass: 0.26,
  })
  const pctSpring1 = useSpring(toPct(defaultValue[1]), {
    stiffness: 520,
    damping: 38,
    mass: 0.26,
  })

  const fillLeft = useTransform(pctSpring0, (v) => `${mode === "single" ? 0 : v}%`)
  const fillWidth = useTransform([pctSpring0, pctSpring1], ([a, b]) =>
    `${Math.max(0, (b as number) - (mode === "single" ? 0 : (a as number)))}%`,
  )
  const thumbLeft0 = useTransform(pctSpring0, (v) => `${v}%`)
  const thumbLeft1 = useTransform(pctSpring1, (v) => `${v}%`)

  // Sync visual springs whenever not actively dragging (e.g. keyboard nudge or initial mount)
  React.useEffect(() => {
    if (draggingRef.current !== null) return
    const p0 = mode === "single" ? 0 : toPct(range[0])
    const p1 = toPct(range[1])
    if (reduce) {
      pctSpring0.jump(p0)
      pctSpring1.jump(p1)
    } else {
      pctSpring0.set(p0)
      pctSpring1.set(p1)
    }
  }, [range, mode, toPct, pctSpring0, pctSpring1, reduce])

  const updateFromClientX = React.useCallback(
    (clientX: number, handleIdx: 0 | 1, immediateVisual = false) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      const rawVal = min + ratio * span
      const snappedVal = clampSnap(rawVal)

      setRange((prev) => {
        // Compute clamped visual percentage immediately so thumb sticks effortlessly under pointer
        const minGapPct = (step / span) * 100
        const rawPct = ratio * 100
        if (handleIdx === 0 && mode === "range") {
          const maxAllowedPct = toPct(prev[1]) - minGapPct
          const clampedPct = Math.max(0, Math.min(maxAllowedPct, rawPct))
          if (immediateVisual || reduce) pctSpring0.jump(clampedPct)
          else pctSpring0.set(clampedPct)
        } else {
          const minAllowedPct = mode === "single" ? 0 : toPct(prev[0]) + minGapPct
          const clampedPct = Math.min(100, Math.max(minAllowedPct, rawPct))
          if (immediateVisual || reduce) pctSpring1.jump(clampedPct)
          else pctSpring1.set(clampedPct)
        }

        const next: [number, number] =
          mode === "single"
            ? [min, snappedVal]
            : handleIdx === 0
              ? [Math.min(snappedVal, prev[1] - step), prev[1]]
              : [prev[0], Math.max(snappedVal, prev[0] + step)]
        if (next[0] === prev[0] && next[1] === prev[1]) return prev
        onValueChange?.(next)
        return next
      })
    },
    [clampSnap, min, mode, onValueChange, pctSpring0, pctSpring1, reduce, span, step, toPct],
  )

  const settleVisualToSnapped = React.useCallback(() => {
    draggingRef.current = null
    setDragging(null)
    setRange((curr) => {
      const p0 = mode === "single" ? 0 : toPct(curr[0])
      const p1 = toPct(curr[1])
      pctSpring0.set(p0)
      pctSpring1.set(p1)
      return curr
    })
  }, [mode, pctSpring0, pctSpring1, toPct])

  const nudge = (handleIdx: 0 | 1, dir: number) => {
    setRange((prev) => {
      const target = clampSnap(prev[handleIdx] + dir * step)
      const next: [number, number] =
        mode === "single"
          ? [min, target]
          : handleIdx === 0
            ? [Math.min(target, prev[1] - step), prev[1]]
            : [prev[0], Math.max(target, prev[0] + step)]
      if (next[0] === prev[0] && next[1] === prev[1]) return prev
      onValueChange?.(next)
      return next
    })
  }

  return (
    <div className={`rg-sld ${className}`.trim()}>
      <div className="rg-sld__head">
        <span className="rg-sld__label">{label}</span>
        <span className="rg-sld__readout">
          {mode === "single" ? `${range[1]}${unit}` : `${range[0]}${unit} – ${range[1]}${unit}`}
        </span>
      </div>

      <div
        ref={trackRef}
        className="rg-sld__hit"
        onPointerDown={(e) => {
          const rect = trackRef.current?.getBoundingClientRect()
          if (!rect) return
          e.currentTarget.setPointerCapture(e.pointerId)
          const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
          const clickedVal = min + ratio * span
          const idx: 0 | 1 =
            mode === "single"
              ? 1
              : Math.abs(clickedVal - range[0]) <= Math.abs(clickedVal - range[1])
                ? 0
                : 1
          draggingRef.current = idx
          setDragging(idx)
          // Smooth spring on initial track click jump
          updateFromClientX(e.clientX, idx, false)
        }}
        onPointerMove={(e) => {
          if (draggingRef.current !== null) {
            updateFromClientX(e.clientX, draggingRef.current, true)
          }
        }}
        onPointerUp={settleVisualToSnapped}
        onPointerCancel={settleVisualToSnapped}
      >
        <div className="rg-sld__track">
          <motion.div
            className="rg-sld__fill"
            style={{ left: fillLeft, width: fillWidth }}
          />

          {(mode === "single" ? ([1] as const) : ([0, 1] as const)).map((idx) => {
            const val = range[idx]
            const active = dragging === idx
            return (
              <motion.button
                key={idx}
                type="button"
                role="slider"
                aria-label={`${label} handle ${idx + 1}`}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={val}
                className="rg-sld__thumb"
                data-active={active ? "on" : undefined}
                style={{ left: idx === 0 ? thumbLeft0 : thumbLeft1 }}
                animate={{ scale: active ? 1.15 : 1 }}
                whileHover={{ scale: active ? 1.15 : 1.08 }}
                transition={{ type: "spring", stiffness: 520, damping: 32 }}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  e.currentTarget.setPointerCapture(e.pointerId)
                  draggingRef.current = idx
                  setDragging(idx)
                }}
                onPointerMove={(e) => {
                  if (draggingRef.current === idx) {
                    updateFromClientX(e.clientX, idx, true)
                  }
                }}
                onPointerUp={(e) => {
                  e.stopPropagation()
                  settleVisualToSnapped()
                }}
                onPointerCancel={(e) => {
                  e.stopPropagation()
                  settleVisualToSnapped()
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
              </motion.button>
            )
          })}
        </div>
      </div>

      {ticks.length > 0 && (
        <div className="rg-sld__ticks">
          {ticks.map((t) => (
            <button
              key={t}
              type="button"
              className="rg-sld__tick"
              onClick={() => {
                const idx: 0 | 1 =
                  mode === "single"
                    ? 1
                    : Math.abs(t - range[0]) <= Math.abs(t - range[1])
                      ? 0
                      : 1
                setRange((prev) => {
                  const next: [number, number] =
                    mode === "single"
                      ? [min, t]
                      : idx === 0
                        ? [Math.min(t, prev[1] - step), prev[1]]
                        : [prev[0], Math.max(t, prev[0] + step)]
                  onValueChange?.(next)
                  return next
                })
              }}
            >
              {t}
              {unit}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SliderRange
