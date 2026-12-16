"use client"

import * as React from "react"
import "./hold-to-delete.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.28, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const POP = { type: "spring" as const, duration: 0.36, bounce: 0.3 }

export interface HoldToDeleteProps {
  /** Milliseconds the user must hold before it fires. */
  duration?: number
  children?: React.ReactNode
  /** Shown while the hold is in progress. */
  holdingLabel?: string
  /** Fired once the hold completes. */
  onComplete?: () => void
  /** Fired when a hold is abandoned before completing. */
  onCancel?: () => void
  /** Short vibration on completion, where the device supports it. */
  haptics?: boolean
  disabled?: boolean
  className?: string
}

export function HoldToDelete({
  duration = 1200,
  children = "Hold to delete",
  holdingLabel = "Keep holding…",
  onComplete,
  onCancel,
  haptics = true,
  disabled = false,
  className = "",
}: HoldToDeleteProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLButtonElement>(null)
  const raf = React.useRef(0)
  const startedAt = React.useRef(0)
  const holdingRef = React.useRef(false)
  const [holding, setHolding] = React.useState(false)
  const [done, setDone] = React.useState(false)

  const paint = (p: number) => {
    rootRef.current?.style.setProperty("--hd-p", String(p))
  }

  const stop = React.useCallback(() => {
    cancelAnimationFrame(raf.current)
    raf.current = 0
  }, [])

  const cancel = React.useCallback(() => {
    if (!holdingRef.current) return
    holdingRef.current = false
    stop()
    setHolding(false)
    paint(0)
    onCancel?.()
  }, [onCancel, stop])

  const finish = React.useCallback(() => {
    holdingRef.current = false
    stop()
    setHolding(false)
    setDone(true)
    paint(1)
    if (haptics && typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(18)
      } catch {
        /* vibration refused — not important */
      }
    }
    onComplete?.()
    window.setTimeout(() => {
      setDone(false)
      paint(0)
    }, 420)
  }, [haptics, onComplete, stop])

  const tick = React.useCallback(() => {
    const p = Math.min(1, (Date.now() - startedAt.current) / duration)
    paint(p)
    if (p >= 1) {
      finish()
      return
    }
    raf.current = requestAnimationFrame(tick)
  }, [duration, finish])

  const begin = React.useCallback(() => {
    if (disabled || holdingRef.current || done) return
    holdingRef.current = true
    setHolding(true)
    startedAt.current = Date.now()
    raf.current = requestAnimationFrame(tick)
  }, [disabled, done, tick])

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return
    e.preventDefault()
    if (e.repeat) return
    begin()
  }

  const onKeyUp = (e: React.KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return
    cancel()
  }

  const statusKey = done ? "done" : holding ? "holding" : "idle"
  const statusText = done ? "Deleted" : holding ? holdingLabel : children

  return (
    <motion.button
      ref={rootRef}
      type="button"
      className={`rg-hold ${className}`}
      data-holding={holding ? "on" : undefined}
      data-done={done ? "on" : undefined}
      style={{ ["--hd-ms" as string]: `${duration}ms` }}
      disabled={disabled}
      aria-label={typeof children === "string" ? children : undefined}
      animate={reduce ? undefined : { scale: done ? 1.03 : holding ? 0.97 : 1 }}
      transition={reduce ? INSTANT : done ? POP : PRESS}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        begin()
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={cancel}
    >
      <span className="rg-hold__fill" aria-hidden="true" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={statusKey}
          className="rg-hold__label"
          initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={reduce ? INSTANT : SWAP}
        >
          {statusText}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

export default HoldToDelete
