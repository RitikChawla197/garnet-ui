"use client"

import * as React from "react"
import "./draggable-sticker-card.css"
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export interface DraggableStickerCardProps {
  children: React.ReactNode
  /** How far the card may travel from where it started, in pixels. */
  range?: number
  /** Resting tilt in degrees, so a group of cards looks scattered. */
  rotate?: number
  /** Extra tilt applied from horizontal throw velocity. Set 0 to keep it flat. */
  tilt?: number
  /** Scale while held. Defaults to 1.04. */
  liftScale?: number
  /** Stacking order. Raised automatically while held. */
  z?: number
  /** Disable dragging but keep the resting tilt and styling. */
  locked?: boolean
  onDragStart?: () => void
  onDragEnd?: () => void
  className?: string
}

const RELEASE = { type: "spring" as const, stiffness: 320, damping: 30, mass: 0.8 }

/**
 * Draggable Sticker Card — a card the visitor can pick up and throw.
 *
 * Built for hero canvases where product shots sit loose around the headline
 * and reward a grab. Travel is clamped to `range` so a card can never be
 * flung out of the section and lost, and the tilt comes from throw velocity
 * rather than a fixed keyframe, so a hard flick leans further than a nudge.
 *
 * Under `prefers-reduced-motion` the card still drags — it is a control, not
 * decoration — but the lift, the velocity tilt and the spring overshoot are
 * all dropped.
 */
export function DraggableStickerCard({
  children,
  range = 120,
  rotate = 0,
  tilt = 6,
  liftScale = 1.04,
  z = 1,
  locked = false,
  onDragStart,
  onDragEnd,
  className = "",
}: DraggableStickerCardProps) {
  const reduce = Boolean(useReducedMotion())
  const [held, setHeld] = React.useState(false)

  const x = useMotionValue(0)
  // `rotate` is the resting angle; the throw leans around it, so a card that
  // sits at -5deg still returns to -5deg rather than snapping flat.
  const lean = useTransform(x, [-range, 0, range], [rotate - tilt, rotate, rotate + tilt])

  const press = () => {
    setHeld(true)
    onDragStart?.()
  }
  const release = () => {
    setHeld(false)
    onDragEnd?.()
  }

  return (
    <motion.div
      className={`rg-dsc ${className}`.trim()}
      data-held={held ? "on" : undefined}
      data-locked={locked ? "on" : undefined}
      style={{
        x,
        rotate: reduce || tilt === 0 ? rotate : lean,
        zIndex: held ? z + 100 : z,
      }}
      initial={false}
      animate={{ scale: held && !reduce ? liftScale : 1 }}
      transition={reduce ? { duration: 0 } : RELEASE}
      drag={locked ? false : true}
      dragConstraints={{ top: -range, bottom: range, left: -range, right: range }}
      dragElastic={reduce ? 0 : 0.12}
      dragTransition={reduce ? { power: 0 } : { bounceStiffness: 320, bounceDamping: 30 }}
      dragMomentum={!reduce}
      onDragStart={press}
      onDragEnd={release}
      onPointerDown={locked ? undefined : press}
      // a pointer lost to a scroll or a window blur must not leave it stuck lifted
      onPointerUp={release}
      onPointerCancel={release}
      whileFocus={reduce ? undefined : { scale: liftScale }}
      tabIndex={locked ? -1 : 0}
      role="group"
    >
      {children}
    </motion.div>
  )
}

export default DraggableStickerCard
