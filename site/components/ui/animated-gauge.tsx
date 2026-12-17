"use client"

import * as React from "react"
import "./animated-gauge.css"
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react"

export interface AnimatedGaugeProps {
  /** Current metric value between 0 and 100. */
  value?: number
  label?: string
  unit?: string
  className?: string
}

const NEEDLE_SPRING = { stiffness: 240, damping: 14, mass: 0.75 } as const

/**
 * Animated Gauge — Semicircle SLO / capacity meter whose needle springs
 * cleanly with overshoot settle across semantic threshold bands.
 */
export function AnimatedGauge({
  value: controlledValue,
  label = "Capacity Load",
  unit = "%",
  className = "",
}: AnimatedGaugeProps) {
  const reduced = Boolean(useReducedMotion())
  const [internalVal, setInternalVal] = React.useState(74)
  const val = Math.max(0, Math.min(100, controlledValue ?? internalVal))

  // Semicircle: -90deg (left) to +90deg (right)
  const targetAngle = -90 + (val / 100) * 180
  const rawAngle = useMotionValue(targetAngle)
  const springAngle = useSpring(rawAngle, NEEDLE_SPRING)
  const needleRef = React.useRef<SVGGElement>(null)

  React.useEffect(() => {
    if (reduced) {
      rawAngle.jump(targetAngle)
      needleRef.current?.setAttribute("transform", `rotate(${targetAngle} 90 90)`)
    } else {
      rawAngle.set(targetAngle)
    }
  }, [rawAngle, reduced, targetAngle])

  useMotionValueEvent(springAngle, "change", (v) => {
    if (!reduced) {
      needleRef.current?.setAttribute("transform", `rotate(${v.toFixed(2)} 90 90)`)
    }
  })

  const tone = val >= 85 ? "danger" : val >= 60 ? "warn" : "ok"

  return (
    <div className={`rg-agg ${className}`.trim()} data-tone={tone}>
      <svg viewBox="0 0 180 105" className="rg-agg__svg" aria-hidden="true">
        {/* Background semicircle track */}
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          fill="none"
          className="rg-agg__track"
        />

        {/* Semantic threshold arcs (0-60 ok, 60-85 warn, 85-100 crit) */}
        <path
          d="M 20 90 A 70 70 0 0 1 111.6 23.4"
          fill="none"
          className="rg-agg__band rg-agg__band--ok"
        />
        <path
          d="M 111.6 23.4 A 70 70 0 0 1 152.3 58.3"
          fill="none"
          className="rg-agg__band rg-agg__band--warn"
        />
        <path
          d="M 152.3 58.3 A 70 70 0 0 1 160 90"
          fill="none"
          className="rg-agg__band rg-agg__band--crit"
        />

        {/* Native SVG pivot rotation driven by overshoot spring */}
        <g ref={needleRef} transform={`rotate(${targetAngle} 90 90)`}>
          <line x1="90" y1="90" x2="90" y2="30" className="rg-agg__needle" />
        </g>
        <circle cx="90" cy="90" r="4.5" className="rg-agg__pivot" />
      </svg>

      <div className="rg-agg__readout">
        <span className="rg-agg__val">
          {val}
          {unit}
        </span>
        <span className="rg-agg__label">{label}</span>
      </div>

      {controlledValue === undefined ? (
        <div className="rg-agg__presets">
          {[32, 74, 94].map((p) => (
            <button
              key={p}
              type="button"
              data-active={val === p ? "on" : undefined}
              onClick={() => setInternalVal(p)}
            >
              {p}%
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default AnimatedGauge
