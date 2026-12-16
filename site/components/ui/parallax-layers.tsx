"use client"

import * as React from "react"
import "./parallax-layers.css"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"

export interface ParallaxLayersProps {
  /** Optional scroll viewport height in pixels. Omit to bind to page scroll. */
  height?: number
  title?: string
  subtitle?: string
  className?: string
}

const PARALLAX_SPRING = { stiffness: 260, damping: 28, mass: 0.5 } as const

/**
 * Parallax Layers — Multi-depth stacked bands moving at distinct GPU transform
 * velocities against scroll progress, flattening cleanly under reduced motion.
 */
export function ParallaxLayers({
  height = 196,
  title = "Multi-depth parallax",
  subtitle = "GPU transforms across 3 velocity bands",
  className = "",
}: ParallaxLayersProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const targetRef = React.useRef<HTMLDivElement | null>(null)

  const { scrollYProgress } = useScroll(
    height !== undefined
      ? { container: scrollerRef }
      : { target: targetRef, offset: ["start end", "end start"] },
  )

  const smooth = useSpring(scrollYProgress, PARALLAX_SPRING)
  const backY = useTransform(smooth, [0, 1], [14, -20])
  const midY = useTransform(smooth, [0, 1], [28, -42])
  const frontY = useTransform(smooth, [0, 1], [44, -68])

  const content = (
    <div ref={targetRef} className="rg-plx__runway" style={{ height: (height ?? 240) + 260 }}>
      <div className="rg-plx__sticky" style={height !== undefined ? { height } : undefined}>
        <motion.div
          className="rg-plx__back"
          style={reduced ? undefined : { y: backY }}
          aria-hidden="true"
        >
          <span className="rg-plx__depth">0.2x</span>
        </motion.div>

        <motion.div
          className="rg-plx__mid"
          style={reduced ? undefined : { y: midY }}
        >
          <span className="rg-plx__eyebrow">Depth Band · 0.6x</span>
          <h3 className="rg-plx__title">{title}</h3>
          <p className="rg-plx__sub">{subtitle}</p>
        </motion.div>

        <motion.div
          className="rg-plx__front"
          style={reduced ? undefined : { y: frontY }}
        >
          <span className="rg-plx__dot" aria-hidden="true" />
          <span>Foreground 1.0x</span>
        </motion.div>
      </div>
    </div>
  )

  return (
    <div className={`rg-plx ${className}`.trim()}>
      {height !== undefined ? (
        <div
          ref={scrollerRef}
          className="rg-plx__scroller"
          style={{ height }}
          tabIndex={0}
          aria-label="Scroll vertically to preview parallax layer depths"
        >
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  )
}

export default ParallaxLayers
