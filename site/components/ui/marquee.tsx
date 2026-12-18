"use client"

import * as React from "react"
import "./marquee.css"
import { useReducedMotion } from "motion/react"

export interface MarqueeProps {
  children: React.ReactNode
  /** Duration in seconds for one complete loop. Defaults to 22. */
  speed?: number
  /** Scroll right-to-left (default) or left-to-right when true. In vertical
   * mode this flips bottom-to-top into top-to-bottom. */
  reverse?: boolean
  /** Axis the track travels along. Defaults to horizontal. */
  orientation?: "horizontal" | "vertical"
  /**
   * Visible height of a vertical marquee. Ignored when horizontal. Vertical
   * mode needs a bounded height or there is nothing to scroll within.
   */
  height?: number | string
  /** Pause track scroll on hover or keyboard focus-within. Defaults to true. */
  pauseOnHover?: boolean
  /** Apply soft gradient fade at start/end edges. Defaults to true. */
  fadeEdges?: boolean
  /** Pixel gap between items. Defaults to 14. */
  gap?: number
  className?: string
}

export function Marquee({
  children,
  speed = 22,
  reverse = false,
  orientation = "horizontal",
  height,
  pauseOnHover = true,
  fadeEdges = true,
  gap = 14,
  className = "",
}: MarqueeProps) {
  const reduce = useReducedMotion()

  const vertical = orientation === "vertical"

  const style: React.CSSProperties = {
    ["--mq-dur" as string]: `${Math.max(4, speed)}s`,
    ["--mq-gap" as string]: `${gap}px`,
  }
  if (vertical && height !== undefined) {
    style.height = typeof height === "number" ? `${height}px` : height
  }

  return (
    <div
      className={`rg-mq ${className}`}
      data-orientation={vertical ? "vertical" : undefined}
      data-pause={pauseOnHover ? "on" : undefined}
      data-reverse={reverse ? "on" : undefined}
      data-fade={fadeEdges ? "on" : undefined}
      data-reduced={reduce ? "on" : undefined}
      style={style}
    >
      <div className="rg-mq__track">
        <div className="rg-mq__group">{children}</div>
        <div className="rg-mq__group" aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}

export default Marquee
