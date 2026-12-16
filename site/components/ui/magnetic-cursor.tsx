"use client"

import * as React from "react"
import "./magnetic-cursor.css"
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react"

export interface MagneticTargetItem {
  id: string
  label: string
}

export interface MagneticCursorProps {
  targets: MagneticTargetItem[]
  hint?: string
  className?: string
}

const CURSOR_SPRING = { stiffness: 420, damping: 32, mass: 0.45 } as const

/**
 * Magnetic Cursor — Scoped spring-tracked custom cursor that morphs cleanly
 * to wrap `[data-magnetic]` interactive elements on pointer hover.
 */
export function MagneticCursor({
  targets,
  hint = "Move cursor across targets",
  className = "",
}: MagneticCursorProps) {
  const reduced = Boolean(useReducedMotion())
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const lockedRef = React.useRef<string | null>(null)
  const [inside, setInside] = React.useState(false)
  const [lockedId, setLockedId] = React.useState<string | null>(null)
  const [selectedId, setSelectedId] = React.useState(targets[0]?.id ?? "")

  const rawX = useMotionValue(80)
  const rawY = useMotionValue(80)
  const rawW = useMotionValue(16)
  const rawH = useMotionValue(16)
  const rawR = useMotionValue(999)

  const x = useSpring(rawX, CURSOR_SPRING)
  const y = useSpring(rawY, CURSOR_SPRING)
  const w = useSpring(rawW, CURSOR_SPRING)
  const h = useSpring(rawH, CURSOR_SPRING)
  const r = useSpring(rawR, CURSOR_SPRING)

  const lockToTarget = (el: HTMLElement, id: string) => {
    if (reduced) return
    const stage = stageRef.current
    if (!stage) return
    const sRect = stage.getBoundingClientRect()
    const tRect = el.getBoundingClientRect()
    lockedRef.current = id
    setLockedId(id)
    rawX.set(tRect.left - sRect.left - 4)
    rawY.set(tRect.top - sRect.top - 4)
    rawW.set(tRect.width + 8)
    rawH.set(tRect.height + 8)
    rawR.set(999)
  }

  const unlockTarget = () => {
    lockedRef.current = null
    setLockedId(null)
    rawW.set(16)
    rawH.set(16)
    rawR.set(999)
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const magEl = (e.target as HTMLElement | null)?.closest("[data-magnetic]") as HTMLElement | null
    if (magEl) {
      const id = magEl.getAttribute("data-magnetic-id") ?? "target"
      if (lockedRef.current !== id) {
        lockToTarget(magEl, id)
      }
      return
    }
    if (lockedRef.current) return
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    rawX.set(e.clientX - rect.left - 8)
    rawY.set(e.clientY - rect.top - 8)
  }

  return (
    <div
      ref={stageRef}
      className={`rg-mgc ${className}`.trim()}
      data-active={inside && !reduced ? "on" : undefined}
      onMouseEnter={(e) => {
        setInside(true)
        handleMove(e)
      }}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setInside(false)
        unlockTarget()
      }}
    >
      <span className="rg-mgc__hint">{hint}</span>

      <div className="rg-mgc__row">
        {targets.map((target) => {
          const isSelected = selectedId === target.id
          return (
            <button
              key={target.id}
              type="button"
              data-magnetic="true"
              data-magnetic-id={target.id}
              aria-pressed={isSelected}
              className="rg-mgc__btn"
              data-selected={isSelected ? "on" : undefined}
              onMouseEnter={(e) => lockToTarget(e.currentTarget, target.id)}
              onMouseLeave={unlockTarget}
              onClick={() => setSelectedId(target.id)}
            >
              {target.label}
            </button>
          )
        })}
      </div>

      {inside && !reduced ? (
        <motion.span
          className="rg-mgc__cursor"
          data-locked={lockedId ? "on" : undefined}
          style={{ x, y, width: w, height: h, borderRadius: r }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  )
}

export default MagneticCursor
