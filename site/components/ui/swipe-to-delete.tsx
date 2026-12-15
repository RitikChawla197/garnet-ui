"use client"

import * as React from "react"
import "./swipe-to-delete.css"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export interface SwipeToDeleteProps {
  children: React.ReactNode
  /** Called once the row has collapsed. */
  onDelete?: () => void
  /** Pixels of drag before a release commits. */
  threshold?: number
  /** Width of the action drawer behind the row. */
  revealWidth?: number
  actionLabel?: string
  disabled?: boolean
  className?: string
}

function Bin() {
  return (
    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.2 5h11.6M7.3 5V3.7A1 1 0 0 1 8.3 2.7h1.4a1 1 0 0 1 1 1V5" />
      <path d="M5.1 5l.7 9a1.2 1.2 0 0 0 1.2 1.1h4a1.2 1.2 0 0 0 1.2-1.1l.7-9" />
      <path d="M7.7 7.9v4.3M10.3 7.9v4.3" />
    </svg>
  )
}

export function SwipeToDelete({
  children,
  onDelete,
  threshold = 88,
  revealWidth = 96,
  actionLabel = "Delete",
  disabled = false,
  className = "",
}: SwipeToDeleteProps) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const [gone, setGone] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  /* the drawer fades and scales in as the row clears it */
  const actionOpacity = useTransform(x, [-revealWidth, -14, 0], [1, 0.45, 0])
  const actionScale = useTransform(x, [-revealWidth, 0], [1, 0.82])

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 38, mass: 0.8 }

  const commit = React.useCallback(() => {
    if (gone) return
    setOpen(false)
    setGone(true)
  }, [gone])

  /* x is driven through style as a MotionValue, so it has to be animated
     directly — animation controls on the element cannot reach it. */
  const settle = React.useCallback(
    (to: number) => {
      animate(x, to, spring)
    },
    [x, spring],
  )

  return (
    <motion.div
      className={`rg-swipe ${className}`}
      data-gone={gone ? "on" : undefined}
      initial={false}
      animate={gone ? { height: 0, opacity: 0, marginBottom: 0 } : { height: "auto", opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => {
        if (gone) onDelete?.()
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        if (!open) return
        setOpen(false)
        settle(0)
      }}
    >
      <div className="rg-swipe__drawer">
        <motion.button
          type="button"
          className="rg-swipe__action"
          style={{ opacity: actionOpacity, scale: actionScale, width: revealWidth }}
          onClick={commit}
          onFocus={() => {
            if (disabled) return
            setOpen(true)
            settle(-revealWidth)
          }}
          disabled={disabled || gone}
        >
          <Bin />
          <span>{actionLabel}</span>
        </motion.button>
      </div>

      <motion.div
        className="rg-swipe__panel"
        drag={disabled || gone ? false : "x"}
        dragDirectionLock
        dragConstraints={{ left: -revealWidth, right: 0 }}
        dragElastic={{ left: 0.06, right: 0 }}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={(_, info) => {
          const curX = x.get()
          const flickLeft = info.velocity.x < -520 && info.offset.x < -36
          if (curX <= -threshold || flickLeft) {
            settle(-revealWidth * 1.6)
            commit()
          } else if (curX < -revealWidth * 0.45 && info.offset.x <= 24) {
            setOpen(true)
            settle(-revealWidth)
          } else {
            setOpen(false)
            settle(0)
          }
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export default SwipeToDelete
