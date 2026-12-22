"use client"

import * as React from "react"
import "./duration-input.css"

export interface DurationInputProps {
  /** Minutes. */
  value?: number | null
  defaultValue?: number | null
  onChange?: (minutes: number | null) => void
  min?: number
  max?: number
  /** Round to this many minutes on commit — 15 for calendar slots. */
  snap?: number
  placeholder?: string
  disabled?: boolean
  name?: string
  id?: string
  label?: string
  "aria-label"?: string
  className?: string
}

/**
 * People type durations four different ways and expect all of them to
 * work: "1h 30m", "90m", "1:30", and a bare "90". Rejecting three of the
 * four is how a duration field earns a reputation for being fussy.
 */
export function parseDuration(raw: string): number | null {
  const text = raw.trim().toLowerCase()
  if (!text) return null

  // 1:30 — hours and minutes, colon separated.
  const clock = text.match(/^(\d{1,3})\s*:\s*([0-5]?\d)$/)
  if (clock) return Number(clock[1]) * 60 + Number(clock[2])

  // 1h 30m, 1 hr, 90 min, 1.5h — any mix, either unit, decimals allowed.
  const unit = /(\d+(?:\.\d+)?)\s*(h(?:ours?|rs?)?|m(?:in(?:ute)?s?)?|d(?:ays?)?)/g
  let total = 0
  let matched = false
  for (const m of text.matchAll(unit)) {
    const n = Number(m[1])
    const u = m[2][0]
    total += u === "h" ? n * 60 : u === "d" ? n * 1440 : n
    matched = true
  }
  if (matched) return Math.round(total)

  // A bare number is minutes — the most common thing typed, and the one
  // most parsers drop on the floor.
  const bare = text.match(/^\d+(?:\.\d+)?$/)
  if (bare) return Math.round(Number(bare[0]))

  return null
}

export function formatDuration(mins: number) {
  if (mins <= 0) return "0m"
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = Math.round(mins % 60)
  return [d ? `${d}d` : "", h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ")
}

export function DurationInput({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  snap,
  placeholder = "1h 30m",
  disabled = false,
  name,
  id,
  label,
  "aria-label": ariaLabel,
  className,
}: DurationInputProps) {
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<number | null>(defaultValue)
  const current = controlled ? value : internal

  const [text, setText] = React.useState(() => (current == null ? "" : formatDuration(current)))
  const [focused, setFocused] = React.useState(false)

  React.useEffect(() => {
    if (focused) return
    setText(current == null ? "" : formatDuration(current))
  }, [current, focused])

  const live = focused ? parseDuration(text) : current
  const bad = focused && text.trim() !== "" && live === null

  const outOfRange =
    live != null && ((min != null && live < min) || (max != null && live > max))

  function commit() {
    setFocused(false)
    const parsed = parseDuration(text)
    if (parsed === null) {
      // Unparseable input reverts rather than silently becoming zero.
      setText(current == null ? "" : formatDuration(current))
      return
    }
    let n = parsed
    if (snap && snap > 0) n = Math.round(n / snap) * snap
    if (min != null && n < min) n = min
    if (max != null && n > max) n = max
    if (!controlled) setInternal(n)
    if (n !== current) onChange?.(n)
    setText(formatDuration(n))
  }

  return (
    <div className={["rg-dur", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {label ? (
        <label className="rg-dur__label" htmlFor={fieldId}>
          {label}
        </label>
      ) : null}

      <input
        id={fieldId}
        className="rg-dur__input"
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={text}
        disabled={disabled}
        aria-label={ariaLabel ?? label ?? "Duration"}
        aria-describedby={`${fieldId}-hint`}
        aria-invalid={bad || outOfRange || undefined}
        onFocus={() => setFocused(true)}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            e.currentTarget.blur()
          } else if (e.key === "Escape") {
            setText(current == null ? "" : formatDuration(current))
            e.currentTarget.blur()
          }
        }}
      />

      {/* Echoing the interpretation while typing is what makes a loose
          parser trustworthy — you can see it understood you. */}
      <p className="rg-dur__hint" id={`${fieldId}-hint`} data-bad={bad || outOfRange ? "" : undefined}>
        {bad
          ? "Try 1h 30m, 90m or 1:30"
          : outOfRange
            ? min != null && live! < min
              ? `Minimum ${formatDuration(min)}`
              : `Maximum ${formatDuration(max!)}`
            : live != null
              ? `${formatDuration(live)} · ${live} min${snap ? ` · snaps to ${snap}m` : ""}`
              : "Accepts 1h 30m, 90m, 1:30 or 90"}
      </p>

      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
    </div>
  )
}

export default DurationInput
