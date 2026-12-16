"use client"

import * as React from "react"
import "./border-beam.css"
import { useReducedMotion } from "motion/react"

export interface BorderBeamProps {
  /** Sweep cycle duration in seconds. Defaults to 5. */
  duration?: number
  /** Beam border stroke thickness in pixels. Defaults to 1.5. */
  borderWidth?: number
  /** Initial animation delay in seconds. Defaults to 0. */
  delay?: number
  /** Leading beam color (CSS color). Defaults to Garnet accent. */
  colorFrom?: string
  /** Trailing fade color (CSS color). Defaults to warm highlight. */
  colorTo?: string
  /** Toggle beam sweep without unmounting. Defaults to true. */
  active?: boolean
  className?: string
}

export function BorderBeam({
  duration = 5,
  borderWidth = 1.5,
  delay = 0,
  colorFrom,
  colorTo,
  active = true,
  className = "",
}: BorderBeamProps) {
  const reduce = useReducedMotion()

  const style: React.CSSProperties = {
    ["--bb-dur" as string]: `${duration}s`,
    ["--bb-delay" as string]: `${delay}s`,
    ["--bb-width" as string]: `${borderWidth}px`,
    ...(colorFrom ? { ["--bb-from" as string]: colorFrom } : null),
    ...(colorTo ? { ["--bb-to" as string]: colorTo } : null),
  }

  return (
    <span
      aria-hidden="true"
      className={`rg-beam ${className}`}
      data-active={active && !reduce ? "on" : "off"}
      style={style}
    >
      <span className="rg-beam__sweep" />
    </span>
  )
}

export default BorderBeam
