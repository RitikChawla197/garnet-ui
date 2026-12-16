"use client"

import * as React from "react"
import "./magnifier-lens-card.css"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react"

export interface MagnifierLensCardProps {
  children: React.ReactNode
  /** Optical magnification factor inside the lens. Defaults to 1.65. */
  zoomFactor?: number
  /** Diameter of the circular lens in pixels. Defaults to 112. */
  lensSize?: number
  className?: string
}

const LENS_SPRING = { stiffness: 320, damping: 28, mass: 0.45 } as const

/**
 * Magnifier Lens Card — Circular optical zoom lens tracking cursor position
 * (or keyboard focus inspect toggle) over detailed previews and UI snapshots.
 */
export function MagnifierLensCard({
  children,
  zoomFactor = 1.65,
  lensSize = 112,
  className = "",
}: MagnifierLensCardProps) {
  const reduced = Boolean(useReducedMotion())
  const boxRef = React.useRef<HTMLDivElement | null>(null)
  const [active, setActive] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  const [size, setSize] = React.useState({ w: 320, h: 180 })

  const rawX = useMotionValue(160)
  const rawY = useMotionValue(90)
  const smoothX = useSpring(rawX, LENS_SPRING)
  const smoothY = useSpring(rawY, LENS_SPRING)

  const radius = lensSize / 2
  const lensLeft = useMotionTemplate`calc(${smoothX}px - ${radius}px)`
  const lensTop = useMotionTemplate`calc(${smoothY}px - ${radius}px)`
  const innerX = useMotionTemplate`calc(${radius}px - ${smoothX}px * ${zoomFactor})`
  const innerY = useMotionTemplate`calc(${radius}px - ${smoothY}px * ${zoomFactor})`

  React.useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const update = () => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const updatePointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = boxRef.current
    if (!el || pinned) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top))
    if (reduced) {
      rawX.jump(x)
      rawY.jump(y)
      smoothX.jump(x)
      smoothY.jump(y)
    } else {
      rawX.set(x)
      rawY.set(y)
    }
  }

  const toggleCenterInspect = () => {
    setPinned((prev) => {
      const next = !prev
      if (next) {
        const cx = size.w / 2
        const cy = size.h / 2
        rawX.set(cx)
        rawY.set(cy)
        if (reduced) {
          smoothX.jump(cx)
          smoothY.jump(cy)
        }
      }
      return next
    })
  }

  const showLens = active || pinned

  return (
    <div
      ref={boxRef}
      className={`rg-mlc ${className}`.trim()}
      data-lens={showLens ? "on" : undefined}
      onMouseEnter={(e) => {
        setActive(true)
        updatePointer(e)
      }}
      onMouseMove={updatePointer}
      onMouseLeave={() => setActive(false)}
    >
      <div className="rg-mlc__base">{children}</div>

      <button
        type="button"
        className="rg-mlc__toggle"
        aria-pressed={pinned}
        aria-label={pinned ? "Disable zoom lens" : "Pin zoom lens at center"}
        onClick={toggleCenterInspect}
      >
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
        <span>{pinned ? "Lens pinned" : `${zoomFactor.toFixed(1)}x`}</span>
      </button>

      {showLens ? (
        <motion.div
          className="rg-mlc__lens"
          style={{
            width: lensSize,
            height: lensSize,
            left: lensLeft,
            top: lensTop,
          }}
          initial={reduced ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.16 }}
          aria-hidden="true"
        >
          <motion.div
            className="rg-mlc__zoom"
            style={{
              width: size.w,
              height: size.h,
              x: innerX,
              y: innerY,
              scale: zoomFactor,
            }}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </div>
  )
}

export default MagnifierLensCard
