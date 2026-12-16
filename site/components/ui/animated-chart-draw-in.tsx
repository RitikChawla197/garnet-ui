"use client"

import * as React from "react"
import "./animated-chart-draw-in.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ChartPoint {
  label: string
  value: number
}

export type ChartVariant = "line" | "bar"

export interface AnimatedChartDrawInProps {
  data: ChartPoint[]
  variant?: ChartVariant
  title?: string
  unit?: string
  /** SVG plot height in pixels. Defaults to 116. */
  height?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const EASE_OUT = [0.22, 1, 0.36, 1] as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Animated Chart Draw-In — Pure SVG line path draw (`pathLength`) and
 * baseline-growing bar chart with hover/focus point readout and reduced-motion safety.
 */
export function AnimatedChartDrawIn({
  data,
  variant = "line",
  title = "Throughput",
  unit = "",
  height = 116,
  className = "",
}: AnimatedChartDrawInProps) {
  const reduced = Boolean(useReducedMotion())
  const gradId = React.useId()
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null)

  const width = 320
  const padX = 18
  const padTop = 14
  const padBottom = 18
  const plotW = width - padX * 2
  const plotH = Math.max(48, height - padTop - padBottom)

  const { minVal, maxVal } = React.useMemo(() => {
    if (!data.length) return { minVal: 0, maxVal: 100 }
    const vals = data.map((d) => d.value)
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const floor = variant === "bar" ? Math.min(0, min) : min - (max - min) * 0.14
    return { minVal: floor, maxVal: max === floor ? floor + 1 : max }
  }, [data, variant])

  const points = React.useMemo(() => {
    return data.map((d, i) => {
      const x =
        data.length === 1
          ? padX + plotW / 2
          : padX + (i / (data.length - 1)) * plotW
      const ratio = (d.value - minVal) / (maxVal - minVal)
      const y = padTop + plotH - ratio * plotH
      return { ...d, x, y, ratio }
    })
  }, [data, minVal, maxVal, plotW, plotH, padX, padTop])

  const linePath = React.useMemo(() => {
    if (!points.length) return ""
    return points
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ")
  }, [points])

  const areaPath = React.useMemo(() => {
    if (!points.length) return ""
    const baseline = (padTop + plotH).toFixed(1)
    const first = points[0]
    const last = points[points.length - 1]
    return `${linePath} L ${last.x.toFixed(1)} ${baseline} L ${first.x.toFixed(1)} ${baseline} Z`
  }, [linePath, points, padTop, plotH])

  const activePoint = activeIdx !== null ? points[activeIdx] : points[points.length - 1]
  const barWidth = Math.max(10, Math.min(28, plotW / Math.max(1, data.length) - 8))

  return (
    <div className={`rg-acd ${className}`.trim()}>
      <div className="rg-acd__head">
        <span className="rg-acd__title">{title}</span>
        {activePoint ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${activePoint.label}-${activePoint.value}`}
              className="rg-acd__readout"
              initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
            >
              <span className="rg-acd__readout-lbl">{activePoint.label}</span>
              <span className="rg-acd__readout-val">
                {activePoint.value}
                {unit}
              </span>
            </motion.div>
          </AnimatePresence>
        ) : null}
      </div>

      <div className="rg-acd__canvas">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="rg-acd__svg"
          role="img"
          aria-label={`${title} ${variant} chart`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--acd-accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--acd-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.62, 1].map((step) => {
            const gy = padTop + plotH * step
            return (
              <line
                key={step}
                x1={padX}
                x2={width - padX}
                y1={gy}
                y2={gy}
                className="rg-acd__grid"
              />
            )
          })}

          {variant === "line" ? (
            <>
              <motion.path
                d={areaPath}
                fill={`url(#${gradId})`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduced ? INSTANT : { duration: 0.55, delay: 0.25, ease: EASE_OUT }}
              />
              <motion.path
                d={linePath}
                fill="none"
                stroke="var(--acd-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduced ? INSTANT : { duration: 0.85, ease: EASE_OUT }}
              />
              {points.map((pt, idx) => {
                const isActive = activeIdx === idx
                return (
                  <g key={pt.label}>
                    {isActive ? (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={padTop}
                        y2={padTop + plotH}
                        className="rg-acd__guide"
                      />
                    ) : null}
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 4.5 : 3}
                      className="rg-acd__dot"
                      data-active={isActive ? "on" : undefined}
                      initial={reduced ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={
                        reduced ? INSTANT : { duration: 0.22, delay: 0.3 + idx * 0.05, ease: EASE_OUT }
                      }
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill="transparent"
                      tabIndex={0}
                      role="button"
                      aria-label={`${pt.label}: ${pt.value}${unit}`}
                      className="rg-acd__hit"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onMouseLeave={() => setActiveIdx(null)}
                      onFocus={() => setActiveIdx(idx)}
                      onBlur={() => setActiveIdx(null)}
                    />
                  </g>
                )
              })}
            </>
          ) : (
            points.map((pt, idx) => {
              const bx =
                padX +
                (idx + 0.5) * (plotW / Math.max(1, points.length)) -
                barWidth / 2
              const barH = Math.max(4, pt.ratio * plotH)
              const by = padTop + plotH - barH
              const isActive = activeIdx === idx
              return (
                <motion.rect
                  key={pt.label}
                  x={bx}
                  y={by}
                  width={barWidth}
                  height={barH}
                  rx={5}
                  tabIndex={0}
                  role="button"
                  aria-label={`${pt.label}: ${pt.value}${unit}`}
                  className="rg-acd__bar"
                  data-active={isActive ? "on" : undefined}
                  style={{ transformOrigin: `${bx + barWidth / 2}px ${padTop + plotH}px` }}
                  initial={reduced ? false : { scaleY: 0, opacity: 0.4 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  transition={
                    reduced
                      ? INSTANT
                      : { type: "spring", stiffness: 320, damping: 26, delay: idx * 0.055 }
                  }
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                />
              )
            })
          )}
        </svg>

        <div className="rg-acd__labels" aria-hidden="true">
          {points.map((pt, idx) => (
            <span
              key={pt.label}
              className="rg-acd__xlabel"
              data-active={activeIdx === idx ? "on" : undefined}
            >
              {pt.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AnimatedChartDrawIn
