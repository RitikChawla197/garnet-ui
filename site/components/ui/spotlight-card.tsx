"use client"

import * as React from "react"
import "./spotlight-card.css"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react"

export interface SpotlightCardProps {
  children: React.ReactNode
  /** Maximum 3D tilt angle in degrees. Defaults to 8. */
  maxTilt?: number
  /** Spotlight radial radius in pixels. Defaults to 220. */
  spotlightSize?: number
  /** Optional custom CSS spotlight color. Defaults to theme accent mix. */
  spotlightColor?: string
  className?: string
}

const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.5 } as const

export function SpotlightCard({
  children,
  maxTilt = 8,
  spotlightSize = 220,
  spotlightColor,
  className = "",
}: SpotlightCardProps) {
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)

  const rx = useSpring(0, TILT_SPRING)
  const ry = useSpring(0, TILT_SPRING)
  const smoothX = useSpring(spotX, TILT_SPRING)
  const smoothY = useSpring(spotY, TILT_SPRING)

  const spotBg = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${smoothX}px ${smoothY}px, ${
    spotlightColor ?? "var(--sc-spot)"
  }, transparent 75%)`

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el || reduce) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const nx = x / rect.width - 0.5
    const ny = y / rect.height - 0.5
    px.set(nx + 0.5)
    py.set(ny + 0.5)
    spotX.set(x)
    spotY.set(y)
    rx.set(-ny * maxTilt * 2)
    ry.set(nx * maxTilt * 2)
  }

  const reset = () => {
    setHovered(false)
    rx.set(0)
    ry.set(0)
  }

  return (
    <div className="rg-spot__stage">
      <motion.div
        ref={cardRef}
        className={`rg-spot ${className}`}
        data-hover={hovered ? "on" : undefined}
        onMouseEnter={(e) => {
          setHovered(true)
          handleMove(e)
        }}
        onMouseMove={handleMove}
        onMouseLeave={reset}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
      >
        <motion.span
          className="rg-spot__glow"
          style={{ backgroundImage: spotBg, opacity: hovered && !reduce ? 1 : 0 }}
          aria-hidden="true"
        />
        <div className="rg-spot__content">{children}</div>
      </motion.div>
    </div>
  )
}

export default SpotlightCard
