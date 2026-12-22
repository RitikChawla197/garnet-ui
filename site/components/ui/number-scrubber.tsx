"use client"

import * as React from "react"
import "./number-scrubber.css"

export interface NumberScrubberProps {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Px of travel per step. Larger feels heavier. */
  sensitivity?: number
  precision?: number
  label?: string
  suffix?: string
  disabled?: boolean
  name?: string
  id?: string
  className?: string
}

export function NumberScrubber({
  value,
  defaultValue = 0,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  sensitivity = 4,
  precision,
  label,
  suffix,
  disabled = false,
  name,
  id,
  className,
}: NumberScrubberProps) {
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue)
  const current = controlled ? value : internal

  const [scrubbing, setScrubbing] = React.useState(false)
  const [typing, setTyping] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [locked, setLocked] = React.useState(false)

  const elRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const currentRef = React.useRef(current)
  currentRef.current = current
  // Sub-step movement is banked rather than discarded, so a slow drag
  // still moves instead of feeling dead.
  const carry = React.useRef(0)

  const dp = React.useMemo(() => {
    if (precision !== undefined) return precision
    const s = String(step)
    return s.includes(".") ? s.split(".")[1].length : 0
  }, [precision, step])

  const clamp = React.useCallback((n: number) => Math.min(max, Math.max(min, n)), [min, max])

  const commit = React.useCallback(
    (n: number) => {
      const next = Number(clamp(n).toFixed(dp))
      if (next === currentRef.current) return
      currentRef.current = next
      if (!controlled) setInternal(next)
      onValueChange?.(next)
    },
    [clamp, controlled, dp, onValueChange],
  )

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || typing || e.button !== 0) return
    e.preventDefault()
    carry.current = 0
    setScrubbing(true)

    const el = elRef.current
    // Pointer lock is what stops the cursor running out of screen on a
    // long drag. Where it is unavailable we fall back to movementX, which
    // still works, just bounded by the window.
    if (el?.requestPointerLock) {
      try {
        const res = el.requestPointerLock() as unknown as Promise<void> | void
        if (res && typeof (res as Promise<void>).then === "function") {
          ;(res as Promise<void>).then(() => setLocked(true)).catch(() => setLocked(false))
        } else {
          setLocked(true)
        }
      } catch {
        setLocked(false)
      }
    }

    const onMove = (ev: PointerEvent) => {
      const fine = ev.shiftKey ? 0.25 : ev.altKey ? 4 : 1
      carry.current += ev.movementX * fine
      const steps = Math.trunc(carry.current / sensitivity)
      if (steps !== 0) {
        carry.current -= steps * sensitivity
        commit(currentRef.current + steps * step)
      }
    }

    const onUp = () => {
      setScrubbing(false)
      setLocked(false)
      if (document.pointerLockElement) document.exitPointerLock()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
  }

  function startTyping() {
    if (disabled) return
    setDraft(String(current))
    setTyping(true)
    window.requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
  }

  function settle() {
    setTyping(false)
    const n = Number(draft.replace(/[^\d.-]/g, ""))
    if (!Number.isNaN(n) && draft.trim() !== "") commit(n)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    const mult = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault()
      commit(currentRef.current + step * mult)
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault()
      commit(currentRef.current - step * mult)
    } else if (e.key === "Home" && min !== -Infinity) {
      e.preventDefault()
      commit(min)
    } else if (e.key === "End" && max !== Infinity) {
      e.preventDefault()
      commit(max)
    } else if (e.key === "Enter" || /^[\d.-]$/.test(e.key)) {
      e.preventDefault()
      startTyping()
      if (/^[\d.-]$/.test(e.key)) setDraft(e.key)
    }
  }

  const shown = current.toFixed(dp)

  return (
    <div className={["rg-nsc", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {label ? (
        <span className="rg-nsc__label" id={`${fieldId}-label`}>
          {label}
        </span>
      ) : null}

      {typing ? (
        <input
          ref={inputRef}
          className="rg-nsc__input"
          type="text"
          inputMode="decimal"
          value={draft}
          aria-label={label ?? "Value"}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={settle}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              settle()
            } else if (e.key === "Escape") {
              e.preventDefault()
              setTyping(false)
            }
          }}
        />
      ) : (
        <div
          ref={elRef}
          id={fieldId}
          className="rg-nsc__value"
          data-scrubbing={scrubbing || undefined}
          role="spinbutton"
          aria-valuenow={current}
          aria-valuemin={min === -Infinity ? undefined : min}
          aria-valuemax={max === Infinity ? undefined : max}
          aria-valuetext={`${shown}${suffix ?? ""}`}
          aria-labelledby={label ? `${fieldId}-label` : undefined}
          aria-label={label ? undefined : "Value"}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onPointerDown={onPointerDown}
          onDoubleClick={startTyping}
          onKeyDown={onKeyDown}
        >
          <svg className="rg-nsc__grip" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5.5 5 3 8l2.5 3M10.5 5 13 8l-2.5 3" />
          </svg>
          <span className="rg-nsc__num">{shown}</span>
          {suffix ? <span className="rg-nsc__suffix">{suffix}</span> : null}
        </div>
      )}

      {scrubbing ? (
        <span className="rg-nsc__hint" aria-hidden="true">
          {locked ? "Shift fine · Alt coarse" : "Shift fine · Alt coarse · drag"}
        </span>
      ) : null}

      {name ? <input type="hidden" name={name} value={current} /> : null}
    </div>
  )
}

export default NumberScrubber
