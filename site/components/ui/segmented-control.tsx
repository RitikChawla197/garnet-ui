"use client"

import * as React from "react"
import "./segmented-control.css"
import { motion, useReducedMotion } from "motion/react"

export interface SegmentedOption {
  value: string
  label: React.ReactNode
  icon?: React.ReactNode
  disabled?: boolean
  /** Short text announced instead of a decorative label. */
  srLabel?: string
}

export interface SegmentedControlProps {
  options: SegmentedOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /**
   * "auto" selects as focus moves (right for a view switch); "manual"
   * waits for Enter or Space (right when selecting is expensive).
   */
  activation?: "auto" | "manual"
  size?: "sm" | "md"
  fullWidth?: boolean
  disabled?: boolean
  name?: string
  "aria-label"?: string
  className?: string
}

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  activation = "auto",
  size = "md",
  fullWidth = false,
  disabled = false,
  name,
  "aria-label": ariaLabel,
  className,
}: SegmentedControlProps) {
  const reduce = useReducedMotion()
  const groupId = React.useId()

  const enabled = options.filter((o) => !o.disabled)
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue ?? enabled[0]?.value ?? "")
  const current = controlled ? value : internal

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === current))
  // Focus is tracked separately so manual activation can move the ring
  // without changing the selection.
  const [focusIndex, setFocusIndex] = React.useState(selectedIndex)
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])

  React.useEffect(() => setFocusIndex(selectedIndex), [selectedIndex])

  const select = React.useCallback(
    (next: string) => {
      if (!controlled) setInternal(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  /** Step to the next enabled option, wrapping, skipping disabled ones. */
  function step(from: number, dir: 1 | -1) {
    const n = options.length
    for (let i = 1; i <= n; i++) {
      const idx = (from + dir * i + n * i) % n
      if (!options[idx].disabled) return idx
    }
    return from
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = step(focusIndex, 1)
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = step(focusIndex, -1)
    else if (e.key === "Home") next = options.findIndex((o) => !o.disabled)
    else if (e.key === "End") next = options.map((o) => !o.disabled).lastIndexOf(true)
    else if ((e.key === "Enter" || e.key === " ") && activation === "manual") {
      e.preventDefault()
      const o = options[focusIndex]
      if (o && !o.disabled) select(o.value)
      return
    } else return

    e.preventDefault()
    if (next === null || next < 0) return
    setFocusIndex(next)
    refs.current[next]?.focus()
    if (activation === "auto") select(options[next].value)
  }

  return (
    <div
      className={["rg-seg", className].filter(Boolean).join(" ")}
      data-size={size}
      data-full={fullWidth || undefined}
      data-disabled={disabled || undefined}
      // radiogroup, not tablist: this returns a value and controls no
      // tabpanel, and a tab without aria-controls is a half-implemented
      // promise to a screen reader.
      role="radiogroup"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
    >
      {options.map((o, i) => {
        const on = o.value === current
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el }}
            type="button"
            role="radio"
            className="rg-seg__item"
            aria-checked={on}
            aria-label={o.srLabel}
            disabled={disabled || o.disabled}
            // Roving tabindex: one stop for the whole group, so Tab moves
            // past the control rather than through every option.
            tabIndex={i === focusIndex ? 0 : -1}
            onFocus={() => setFocusIndex(i)}
            onClick={() => !o.disabled && select(o.value)}
          >
            {on ? (
              <motion.span
                className="rg-seg__pill"
                layoutId={`rg-seg-pill-${groupId}`}
                aria-hidden="true"
                transition={
                  reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38, mass: 0.7 }
                }
              />
            ) : null}
            <span className="rg-seg__face">
              {o.icon ? <span className="rg-seg__icon" aria-hidden="true">{o.icon}</span> : null}
              {o.label}
            </span>
          </button>
        )
      })}

      {name ? <input type="hidden" name={name} value={current} /> : null}
    </div>
  )
}

export default SegmentedControl
