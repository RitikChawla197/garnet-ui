"use client"

import * as React from "react"
import "./parallax-layers.css"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react"

export interface ParallaxLayersProps {
  /** Optional scroll viewport height in pixels. Omit to bind to page scroll. */
  height?: number
  title?: string
  subtitle?: string
  className?: string
}

const PARALLAX_SPRING = { stiffness: 220, damping: 26, mass: 0.45 } as const
const POINTER_SPRING = { stiffness: 240, damping: 28, mass: 0.4 } as const

/**
 * Parallax Layers — 5-depth interactive spatial canvas combining scroll-driven
 * vertical velocity bands with live cursor depth parallax.
 */
export function ParallaxLayers({
  height = 196,
  title = "Multi-depth parallax",
  subtitle = "Scroll or move pointer across 5 velocity planes",
  className = "",
}: ParallaxLayersProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const targetRef = React.useRef<HTMLDivElement | null>(null)
  const [depthPct, setDepthPct] = React.useState(0)

  const { scrollYProgress } = useScroll(
    height !== undefined
      ? { container: scrollerRef }
      : { target: targetRef, offset: ["start end", "end start"] },
  )

  const smooth = useSpring(scrollYProgress, PARALLAX_SPRING)

  React.useEffect(() => {
    return smooth.on("change", (v) => setDepthPct(Math.round(v * 100)))
  }, [smooth])

  // Interactive pointer offset (-1 .. +1) for immediate spatial feedback on hover
  const ptrX = useMotionValue(0)
  const ptrY = useMotionValue(0)
  const smoothPtrX = useSpring(ptrX, POINTER_SPRING)
  const smoothPtrY = useSpring(ptrY, POINTER_SPRING)

  // Vertical scroll parallax across 5 distinct depth planes (all visible at 0% scroll)
  const gridY = useTransform(smooth, [0, 1], [4, -10])
  const farY = useTransform(smooth, [0, 1], [8, -22])
  const midY = useTransform(smooth, [0, 1], [12, -34])
  const nearY = useTransform(smooth, [0, 1], [16, -48])
  const frontY = useTransform(smooth, [0, 1], [0, -64])

  // Horizontal counter-drift for dramatic depth separation on scroll + pointer
  const gridX = useTransform(smoothPtrX, (x) => x * -4)
  const farX = useTransform([smooth, smoothPtrX], ([s, x]) => ((s as number) - 0.5) * -14 + (x as number) * -8)
  const midX = useTransform(smoothPtrX, (x) => x * 10)
  const nearX = useTransform([smooth, smoothPtrX], ([s, x]) => ((s as number) - 0.5) * 18 + (x as number) * 16)
  const frontX = useTransform([smooth, smoothPtrX], ([s, x]) => ((s as number) - 0.5) * 26 + (x as number) * 24)

  const gridPtrY = useTransform(smoothPtrY, (y) => y * -3)
  const midPtrY = useTransform(smoothPtrY, (y) => y * 6)
  const frontPtrY = useTransform(smoothPtrY, (y) => y * 12)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    ptrX.set(nx)
    ptrY.set(ny)
  }

  const handlePointerLeave = () => {
    ptrX.set(0)
    ptrY.set(0)
  }

  const scrollByStep = () => {
    const el = scrollerRef.current
    if (!el) return
    const maxScroll = el.scrollHeight - el.clientHeight
    const next = el.scrollTop < maxScroll * 0.65 ? maxScroll * 0.8 : 0
    el.scrollTo({ top: next, behavior: reduced ? "auto" : "smooth" })
  }

  const content = (
    <div
      ref={targetRef}
      className="rg-plx__runway"
      style={{ height: (height ?? 240) + 320 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="rg-plx__sticky" style={height !== undefined ? { height } : undefined}>
        {/* Plane 0: 0.15x distant dot-matrix grid */}
        <motion.div
          className="rg-plx__grid"
          style={reduced ? undefined : { x: gridX, y: gridY, translateY: gridPtrY }}
          aria-hidden="true"
        />

        {/* Plane 1: 0.35x far wireframe + depth gauge */}
        <motion.div
          className="rg-plx__far"
          style={reduced ? undefined : { x: farX, y: farY }}
          aria-hidden="true"
        >
          <span className="rg-plx__ruler-tag">0.35x Plane</span>
          <span className="rg-plx__ruler-bars">
            <i /><i /><i /><i />
          </span>
        </motion.div>

        {/* Plane 2: 0.65x primary showcase window */}
        <motion.div
          className="rg-plx__mid"
          style={reduced ? undefined : { x: midX, y: midY, translateY: midPtrY }}
        >
          <span className="rg-plx__eyebrow">0.65x Mid · Scroll {depthPct}%</span>
          <h3 className="rg-plx__title">{title}</h3>
          <p className="rg-plx__sub">{subtitle}</p>
        </motion.div>

        {/* Plane 3: 0.95x floating near telemetry card */}
        <motion.div
          className="rg-plx__near"
          style={reduced ? undefined : { x: nearX, y: nearY }}
          aria-hidden="true"
        >
          <span className="rg-plx__near-lbl">0.95x GPU</span>
          <span className="rg-plx__near-val">60fps</span>
        </motion.div>

        {/* Plane 4: 1.25x foreground floating chip */}
        <motion.button
          type="button"
          className="rg-plx__front"
          style={reduced ? undefined : { x: frontX, y: frontY, translateY: frontPtrY }}
          onClick={scrollByStep}
          title="Click to jump scroll depth"
        >
          <span className="rg-plx__dot" aria-hidden="true" />
          <span>1.25x Foreground · Scrub</span>
        </motion.button>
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
          aria-label="Scroll vertically to preview 5 parallax depth layers"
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
