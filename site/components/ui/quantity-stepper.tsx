"use client"

import * as React from "react"
import "./quantity-stepper.css"
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react"

export interface QuantityStepperProps {
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
  disabled?: boolean
  size?: "sm" | "md" | "lg"
  /** Submitted with the surrounding form. */
  name?: string
  id?: string
  "aria-label"?: string
  /** Shown under the control once the value is pinned to max — stock limits, per-order caps. */
  maxNotice?: string
  className?: string
}

/** The first repeat waits, the rest accelerate — the way a held key behaves. */
const FIRST_REPEAT = 420
const FASTEST_REPEAT = 55

export function QuantityStepper({
  value,
  defaultValue,
  min = 1,
  max = 99,
  step = 1,
  onValueChange,
  disabled = false,
  size = "md",
  name,
  id,
  "aria-label": ariaLabel,
  maxNotice,
  className,
}: QuantityStepperProps) {
  const reduce = useReducedMotion()
  const controls = useAnimationControls()
  const autoId = React.useId()
  const inputId = id ?? autoId

  const clamp = React.useCallback(
    (n: number) => Math.min(max, Math.max(min, n)),
    [min, max],
  )

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(() => clamp(defaultValue ?? min))
  const current = controlled ? clamp(value) : internal

  // Mirrors `current` so a fast repeat never reads a value React has not
  // committed yet — without this, holding the button steps once per frame
  // from the same stale number.
  const currentRef = React.useRef(current)
  currentRef.current = current

  const [dir, setDir] = React.useState<1 | -1>(1)
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState("")

  const commit = React.useCallback(
    (next: number) => {
      if (next === currentRef.current) return
      currentRef.current = next
      if (!controlled) setInternal(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  const refuse = React.useCallback(
    (d: 1 | -1) => {
      if (reduce) return
      controls.start({ x: [0, d * 4, 0], transition: { duration: 0.22, ease: "easeOut" } })
    },
    [controls, reduce],
  )

  const bump = React.useCallback(
    (d: 1 | -1) => {
      const next = clamp(currentRef.current + d * step)
      if (next === currentRef.current) {
        refuse(d)
        return false
      }
      setDir(d)
      commit(next)
      return true
    },
    [clamp, commit, refuse, step],
  )

  // --- hold to repeat -------------------------------------------------
  const timer = React.useRef(0)
  const steppedByPointer = React.useRef(false)

  const stop = React.useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = 0
  }, [])

  const hold = React.useCallback(
    (d: 1 | -1) => {
      steppedByPointer.current = true
      if (!bump(d)) return
      let delay = FIRST_REPEAT
      const tick = () => {
        if (!bump(d)) {
          stop()
          return
        }
        delay = Math.max(FASTEST_REPEAT, delay * 0.78)
        timer.current = window.setTimeout(tick, delay)
      }
      timer.current = window.setTimeout(tick, delay)
    },
    [bump, stop],
  )

  // A pointerup outside the button still has to end the repeat, or the
  // number keeps climbing after the user has let go somewhere else.
  React.useEffect(() => {
    if (!timer.current) return
    window.addEventListener("pointerup", stop)
    window.addEventListener("pointercancel", stop)
    return () => {
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
  })

  React.useEffect(() => stop, [stop])

  // --- typing ---------------------------------------------------------
  const shown = editing ? draft : String(current)

  function onInput(e: React.ChangeEvent<HTMLInputElement>) {
    setDraft(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
  }

  function settle() {
    setEditing(false)
    const parsed = parseInt(draft, 10)
    // An empty or unparseable box falls back to what it had, rather than
    // silently becoming the minimum.
    if (Number.isNaN(parsed)) return
    const next = clamp(parsed)
    setDir(next >= currentRef.current ? 1 : -1)
    commit(next)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp") {
      e.preventDefault()
      bump(1)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      bump(-1)
    } else if (e.key === "Enter") {
      e.preventDefault()
      e.currentTarget.blur()
    } else if (e.key === "Escape") {
      e.preventDefault()
      setDraft(String(current))
      e.currentTarget.blur()
    }
  }

  const atMin = current <= min
  const atMax = current >= max

  function stepButton(d: 1 | -1) {
    const bound = d === 1 ? atMax : atMin
    return (
      <button
        type="button"
        className="rg-qty__btn"
        data-dir={d === 1 ? "up" : "down"}
        disabled={disabled || bound}
        aria-label={d === 1 ? "Increase quantity" : "Decrease quantity"}
        aria-controls={inputId}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          hold(d)
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onClick={() => {
          // Pointer input already stepped on pointerdown; this is the
          // keyboard path (Space / Enter), which fires no pointer events.
          if (steppedByPointer.current) {
            steppedByPointer.current = false
            return
          }
          bump(d)
        }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3.5 8h9" />
          {d === 1 ? <path d="M8 3.5v9" /> : null}
        </svg>
      </button>
    )
  }

  return (
    <div className={["rg-qty-wrap", className].filter(Boolean).join(" ")}>
      <motion.div
        className="rg-qty"
        data-size={size}
        data-disabled={disabled || undefined}
        animate={controls}
      >
        {stepButton(-1)}

        <div className="rg-qty__field" data-editing={editing || undefined}>
          <input
            id={inputId}
            className="rg-qty__input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="spinbutton"
            aria-label={ariaLabel ?? "Quantity"}
            aria-valuenow={current}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={String(current)}
            disabled={disabled}
            value={shown}
            onChange={onInput}
            onFocus={() => {
              setEditing(true)
              setDraft(String(current))
            }}
            onBlur={settle}
            onKeyDown={onKeyDown}
          />
          {/* Decorative: the input above already carries the value for
              assistive tech, so the roll must not be announced twice. */}
          <span className="rg-qty__roll" aria-hidden="true">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={current}
                className="rg-qty__digit"
                initial={reduce ? false : { y: dir * 13, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { y: dir * -13, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.6 }}
              >
                {current}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>

        {stepButton(1)}
      </motion.div>

      {name ? <input type="hidden" name={name} value={current} /> : null}

      <AnimatePresence initial={false}>
        {maxNotice && atMax ? (
          <motion.p
            className="rg-qty__notice"
            role="status"
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {maxNotice}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default QuantityStepper
