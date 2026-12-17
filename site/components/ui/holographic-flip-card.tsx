"use client"

import * as React from "react"
import "./holographic-flip-card.css"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

export interface HolographicFlipCardProps {
  /** Primary pass / card title on front face. */
  title?: string
  /** Small uppercase eyebrow badge. */
  eyebrow?: string
  /** Holder or organization label. */
  holder?: string
  /** Masked or short card/token ID shown on front. */
  serial?: string
  /** Secret verification code revealed on back face. */
  secretCode?: string
  /** Back face caption text. */
  backNote?: string
  /** Controlled flipped state. */
  flipped?: boolean
  onFlipChange?: (flipped: boolean) => void
  className?: string
}

const FLIP_SPRING = { type: "spring", stiffness: 260, damping: 24, mass: 0.9 } as const
const TILT_SPRING = { stiffness: 280, damping: 24, mass: 0.6 } as const
const INSTANT = { duration: 0 } as const

/**
 * 3D Flip & Holographic Card — Click-to-flip 3D pass with pointer-steered
 * holographic foil sheen, depth tilt, and hairline specular rim.
 */
export function HolographicFlipCard({
  title = "GARNET PASS",
  eyebrow = "Edge Tier · 2026",
  holder = "Ritik Chawla",
  serial = "GRN •••• 4092",
  secretCode = "KEY-9F4A",
  backNote = "Signed cryptographic token. Hover foil to inspect prism angle.",
  flipped: controlledFlipped,
  onFlipChange,
  className = "",
}: HolographicFlipCardProps) {
  const reduced = Boolean(useReducedMotion())
  const cardRef = React.useRef<HTMLDivElement>(null)
  const [internalFlipped, setInternalFlipped] = React.useState(false)
  const [foilPos, setFoilPos] = React.useState({ x: 50, y: 35, active: false })

  const isFlipped = controlledFlipped ?? internalFlipped

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const tiltX = useSpring(useTransform(rawY, [-0.5, 0.5], [10, -10]), TILT_SPRING)
  const tiltY = useSpring(useTransform(rawX, [-0.5, 0.5], [-12, 12]), TILT_SPRING)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setFoilPos({ x: Math.round(px * 100), y: Math.round(py * 100), active: true })
    if (!reduced) {
      rawX.set(px - 0.5)
      rawY.set(py - 0.5)
    }
  }

  const handlePointerLeave = () => {
    rawX.set(0)
    rawY.set(0)
    setFoilPos({ x: 50, y: 35, active: false })
  }

  const toggleFlip = () => {
    const next = !isFlipped
    if (controlledFlipped === undefined) setInternalFlipped(next)
    onFlipChange?.(next)
  }

  return (
    <div
      ref={cardRef}
      className={`rg-hfc ${className}`.trim()}
      data-flipped={isFlipped ? "on" : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--hfc-mx": `${foilPos.x}%`,
          "--hfc-my": `${foilPos.y}%`,
        } as React.CSSProperties
      }
    >
      <motion.div
        className="rg-hfc__tilt"
        style={reduced ? undefined : { rotateX: tiltX, rotateY: tiltY }}
      >
        <motion.button
          type="button"
          className="rg-hfc__flipper"
          aria-pressed={isFlipped}
          aria-label={`${title}, ${isFlipped ? "showing back face" : "showing front face"}. Activate to flip.`}
          animate={reduced ? undefined : { rotateY: isFlipped ? 180 : 0 }}
          transition={reduced ? INSTANT : FLIP_SPRING}
          onClick={toggleFlip}
        >
          {/* Front Face */}
          <span
            className="rg-hfc__face rg-hfc__face--front"
            style={reduced && isFlipped ? { opacity: 0, pointerEvents: "none" } : undefined}
          >
            <span className="rg-hfc__foil" data-active={foilPos.active ? "on" : undefined} aria-hidden="true" />
            <span className="rg-hfc__top">
              <span className="rg-hfc__eyebrow">{eyebrow}</span>
              <span className="rg-hfc__hint">Click to flip ↻</span>
            </span>

            <span className="rg-hfc__mid">
              <span className="rg-hfc__chip" aria-hidden="true">
                <span />
                <span />
              </span>
              <span className="rg-hfc__title">{title}</span>
            </span>

            <span className="rg-hfc__bot">
              <span>
                <span className="rg-hfc__meta-label">HOLDER</span>
                <span className="rg-hfc__meta-val">{holder}</span>
              </span>
              <span className="rg-hfc__serial">{serial}</span>
            </span>
          </span>

          {/* Back Face */}
          <span
            className="rg-hfc__face rg-hfc__face--back"
            style={reduced && !isFlipped ? { opacity: 0, pointerEvents: "none" } : undefined}
          >
            <span className="rg-hfc__foil" data-active={foilPos.active ? "on" : undefined} aria-hidden="true" />
            <span className="rg-hfc__magstripe" aria-hidden="true" />
            <span className="rg-hfc__sig-row">
              <span className="rg-hfc__sig-strip">AUTHORIZED SIGNATURE</span>
              <span className="rg-hfc__cvc">{secretCode}</span>
            </span>
            <span className="rg-hfc__back-foot">
              <span className="rg-hfc__back-note">{backNote}</span>
              <span className="rg-hfc__hint">Front ↺</span>
            </span>
          </span>
        </motion.button>
      </motion.div>
    </div>
  )
}

export default HolographicFlipCard
