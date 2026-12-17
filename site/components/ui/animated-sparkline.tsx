"use client"

import * as React from "react"
import "./animated-sparkline.css"
import { useReducedMotion } from "motion/react"

export interface AnimatedSparklineProps {
  label?: string
  unit?: string
  /** Interval in ms between simulated live points. Defaults to 900. */
  intervalMs?: number
  className?: string
}

const INITIAL = [24, 31, 28, 36, 33, 42, 39, 46, 44, 52, 48, 56, 51, 59]

/**
 * Animated Sparkline — Continuous live-appending telemetry SVG line with
 * dynamic Y-axis rescaling and a glowing live endpoint marker.
 */
export function AnimatedSparkline({
  label = "Requests / sec",
  unit = "k",
  intervalMs = 950,
  className = "",
}: AnimatedSparklineProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const [series, setSeries] = React.useState<number[]>(INITIAL)

  const pushPoint = React.useCallback((spike = false) => {
    setSeries((prev) => {
      const last = prev[prev.length - 1] ?? 45
      const delta = spike ? 18 : (Math.random() - 0.46) * 14
      const next = Math.round(Math.max(12, Math.min(98, last + delta)))
      return [...prev.slice(1), next]
    })
  }, [])

  React.useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => pushPoint(false), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs, pushPoint, reduced])

  const W = 280
  const H = 74
  const padY = 8
  const min = Math.min(...series) - 4
  const max = Math.max(...series) + 4
  const span = Math.max(10, max - min)

  const pts = series.map((v, i) => {
    const x = (i / Math.max(1, series.length - 1)) * (W - 10) + 4
    const y = H - padY - ((v - min) / span) * (H - padY * 2)
    return { x, y }
  })

  const dLine = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ")
  const dArea = `${dLine} L${pts[pts.length - 1].x.toFixed(1)} ${H} L${pts[0].x.toFixed(1)} ${H} Z`
  const tip = pts[pts.length - 1]
  const latest = series[series.length - 1]

  return (
    <div className={`rg-asl ${className}`.trim()}>
      <div className="rg-asl__head">
        <div>
          <span className="rg-asl__label">{label}</span>
          <span className="rg-asl__val">
            {latest}
            {unit}
          </span>
        </div>
        <button type="button" className="rg-asl__spike" onClick={() => pushPoint(true)}>
          +Spike
        </button>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="rg-asl__svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-grad`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--asl-accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--asl-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={dArea} fill={`url(#${uid}-grad)`} />
        <path d={dLine} fill="none" className="rg-asl__stroke" />
        <circle cx={tip.x} cy={tip.y} r="6" className="rg-asl__halo" />
        <circle cx={tip.x} cy={tip.y} r="2.8" className="rg-asl__tip" />
      </svg>
    </div>
  )
}

export default AnimatedSparkline
