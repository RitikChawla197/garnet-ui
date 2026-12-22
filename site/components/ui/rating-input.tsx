"use client"

import * as React from "react"
import "./rating-input.css"

export interface RatingInputProps {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  count?: number
  /** 1 for whole stars, 0.5 for halves, 0.1 for a display-only aggregate. */
  step?: number
  /** Render as a static aggregate — no focus, no pointer, no keyboard. */
  readOnly?: boolean
  /** Allow clicking the current value again to clear it. */
  clearable?: boolean
  size?: number
  disabled?: boolean
  name?: string
  id?: string
  label?: string
  /** Shown beside the stars — a count, an average, anything. */
  caption?: React.ReactNode
  className?: string
}

const STAR =
  "M8 1.6l1.9 3.98 4.3.6-3.12 3.08.75 4.34L8 11.56 4.17 13.6l.75-4.34L1.8 6.18l4.3-.6z"

export function RatingInput({
  value,
  defaultValue = 0,
  onChange,
  count = 5,
  step = 1,
  readOnly = false,
  clearable = true,
  size = 22,
  disabled = false,
  name,
  id,
  label = "Rating",
  caption,
  className,
}: RatingInputProps) {
  const autoId = React.useId()
  const rootId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue)
  const current = controlled ? value : internal

  const [preview, setPreview] = React.useState<number | null>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)

  // Mirrors `current` so two key presses landing in one React tick compose
  // instead of both reading the same pre-render value — key repeat can
  // outrun a render.
  const currentRef = React.useRef(current)
  currentRef.current = current

  // What the eye should see: the hover preview while pointing, otherwise
  // the committed value.
  const shown = preview ?? current
  const pct = Math.max(0, Math.min(1, shown / count)) * 100

  const commit = React.useCallback(
    (n: number) => {
      const clamped = Math.max(0, Math.min(count, n))
      currentRef.current = clamped
      if (!controlled) setInternal(clamped)
      onChange?.(clamped)
    },
    [controlled, count, onChange],
  )

  /** Snap a 0..count position to the nearest allowed step. */
  const snap = React.useCallback(
    (raw: number) => {
      const s = Math.max(step, 0.01)
      return Math.round(raw / s) * s
    },
    [step],
  )

  function fromPointer(clientX: number) {
    const el = trackRef.current
    if (!el) return 0
    const r = el.getBoundingClientRect()
    const ratio = (clientX - r.left) / r.width
    // Half-step ratings need the first half of a star to read as 0.5, so
    // round up from the left edge rather than to the nearest centre.
    const raw = ratio * count
    const s = Math.max(step, 0.01)
    return Math.min(count, Math.max(s, Math.ceil(raw / s) * s))
  }

  const interactive = !readOnly && !disabled

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!interactive) return
    const s = Math.max(step, 0.01)
    const from = currentRef.current
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = from + s
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = from - s
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = count
    else if (/^[0-9]$/.test(e.key)) next = Math.min(count, Number(e.key))
    else return
    e.preventDefault()
    commit(snap(next))
  }

  const rounded = Math.round(shown * 100) / 100
  const valueText = `${rounded} out of ${count}`

  return (
    <div
      className={["rg-rate", className].filter(Boolean).join(" ")}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || undefined}
    >
      <div
        ref={trackRef}
        className="rg-rate__track"
        id={rootId}
        role={readOnly ? "img" : "slider"}
        aria-label={label}
        aria-roledescription={readOnly ? undefined : "star rating"}
        aria-valuenow={readOnly ? undefined : rounded}
        aria-valuemin={readOnly ? undefined : 0}
        aria-valuemax={readOnly ? undefined : count}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        tabIndex={interactive ? 0 : -1}
        style={{ ["--rg-rate-size" as string]: `${size}px` }}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => interactive && setPreview(fromPointer(e.clientX))}
        onPointerLeave={() => setPreview(null)}
        onPointerDown={(e) => {
          if (!interactive) return
          const next = fromPointer(e.clientX)
          // Tapping the value you already have clears it, which is the
          // only way to undo a rating on a touch screen.
          commit(clearable && next === currentRef.current ? 0 : next)
        }}
      >
        <div className="rg-rate__row" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <svg key={i} viewBox="0 0 16 16" width={size} height={size}>
              <path d={STAR} />
            </svg>
          ))}
        </div>

        {/* Clipped copy on top — gives exact fractional fill for an
            aggregate like 4.3 without per-star maths. */}
        <div className="rg-rate__fill" style={{ width: `${pct}%` }} aria-hidden="true">
          <div className="rg-rate__row">
            {Array.from({ length: count }, (_, i) => (
              <svg key={i} viewBox="0 0 16 16" width={size} height={size}>
                <path d={STAR} />
              </svg>
            ))}
          </div>
        </div>
      </div>

      {caption !== undefined ? (
        <span className="rg-rate__caption">{caption}</span>
      ) : null}

      {name ? <input type="hidden" name={name} value={current} /> : null}
    </div>
  )
}

export default RatingInput
