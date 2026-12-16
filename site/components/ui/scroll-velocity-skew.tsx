"use client"

import * as React from "react"
import "./scroll-velocity-skew.css"
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react"

export interface VelocitySkewItem {
  id: string
  tag?: string
  title: string
  detail: string
}

export interface ScrollVelocitySkewProps {
  items: VelocitySkewItem[]
  /** Optional scroll container height in pixels. Omit to bind to page scroll. */
  height?: number
  /** Maximum skew angle in degrees during fast scrolls. Defaults to 4.5. */
  maxSkew?: number
  className?: string
}

const SKEW_SPRING = { damping: 38, stiffness: 360, mass: 0.5 } as const

/**
 * Scroll Velocity Skew — Measures real-time scroll velocity and applies subtle
 * GPU skewY tilt that settles smoothly to rest when scrolling stops.
 */
export function ScrollVelocitySkew({
  items,
  height = 196,
  maxSkew = 4.5,
  className = "",
}: ScrollVelocitySkewProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const [speedReadout, setSpeedReadout] = React.useState(0)

  const { scrollY } = useScroll(
    height !== undefined ? { container: scrollerRef } : undefined,
  )
  const velocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(velocity, SKEW_SPRING)
  const skewY = useTransform(smoothVelocity, [-1600, 0, 1600], [-maxSkew, 0, maxSkew])

  React.useEffect(() => {
    if (reduced) return
    return smoothVelocity.on("change", (v) => {
      const next = Math.round(Math.abs(v))
      setSpeedReadout((prev) => (Math.abs(prev - next) >= 12 || next === 0 ? next : prev))
    })
  }, [smoothVelocity, reduced])

  const track = (
    <div className="rg-svs__list">
      {items.map((item, idx) => (
        <motion.article
          key={item.id}
          className="rg-svs__card"
          style={reduced ? undefined : { skewY }}
        >
          <div className="rg-svs__head">
            <span className="rg-svs__idx">{String(idx + 1).padStart(2, "0")}</span>
            {item.tag ? <span className="rg-svs__tag">{item.tag}</span> : null}
          </div>
          <h3 className="rg-svs__title">{item.title}</h3>
          <p className="rg-svs__detail">{item.detail}</p>
        </motion.article>
      ))}
    </div>
  )

  return (
    <div className={`rg-svs ${className}`.trim()}>
      <div className="rg-svs__hud">
        <span className="rg-svs__label">Scroll to tilt · settles at rest</span>
        <span className="rg-svs__vel">
          {reduced ? "0 px/s" : `${speedReadout} px/s`}
        </span>
      </div>

      {height !== undefined ? (
        <div
          ref={scrollerRef}
          className="rg-svs__scroller"
          style={{ height }}
          tabIndex={0}
          aria-label="Scrollable velocity skew list"
        >
          {track}
        </div>
      ) : (
        track
      )}
    </div>
  )
}

export default ScrollVelocitySkew
