"use client"

import * as React from "react"
import "./undo-toast.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface UndoToastProps {
  open: boolean
  message: string
  /** Milliseconds before the action expires. */
  duration?: number
  actionLabel?: string
  onUndo?: () => void
  /** Fired when the countdown runs out — commit the change here. */
  onTimeout?: () => void
  /** Pin to the bottom centre of the viewport instead of flowing inline. */
  floating?: boolean
  className?: string
}

export function UndoToast({
  open,
  message,
  duration = 5000,
  actionLabel = "Undo",
  onUndo,
  onTimeout,
  floating = false,
  className = "",
}: UndoToastProps) {
  const reduce = useReducedMotion()
  const [paused, setPaused] = React.useState(false)
  const remaining = React.useRef(duration)
  const startedAt = React.useRef(0)
  const timer = React.useRef<number | undefined>(undefined)

  const clear = () => window.clearTimeout(timer.current)

  const run = React.useCallback(() => {
    clear()
    startedAt.current = Date.now()
    timer.current = window.setTimeout(() => onTimeout?.(), remaining.current)
  }, [onTimeout])

  React.useEffect(() => {
    if (!open) {
      clear()
      remaining.current = duration
      setPaused(false)
      return
    }
    remaining.current = duration
    run()
    return clear
  }, [open, duration, run])

  const hold = () => {
    if (!open || paused) return
    clear()
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current))
    setPaused(true)
  }

  const resume = () => {
    if (!open || !paused) return
    setPaused(false)
    run()
  }

  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 34, mass: 0.8 }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          className={`rg-undo ${floating ? "rg-undo--float" : ""} ${className}`}
          role="status"
          aria-live="polite"
          data-paused={paused ? "on" : undefined}
          style={{ ["--ut-dur" as string]: `${duration}ms` }}
          initial={reduce ? false : { opacity: 0, y: 12, scale: 0.95, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
          transition={spring}
          onMouseEnter={hold}
          onMouseLeave={resume}
          onFocusCapture={hold}
          onBlurCapture={resume}
        >
          <span className="rg-undo__dot" aria-hidden="true" />
          <span className="rg-undo__msg">{message}</span>

          <motion.button
            type="button"
            className="rg-undo__action"
            onClick={onUndo}
            whileTap={reduce ? undefined : { scale: 0.95 }}
            transition={{ type: "spring", stiffness: 520, damping: 26 }}
          >
            <span className="rg-undo__ring" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="28" height="28">
                <circle className="rg-undo__track" cx="14" cy="14" r="12" fill="none" strokeWidth="2" />
                <circle className="rg-undo__arc" cx="14" cy="14" r="12" fill="none" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="rg-undo__action-label">{actionLabel}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default UndoToast
