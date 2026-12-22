"use client"

import * as React from "react"
import "./time-picker.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TimePickerProps {
  /** Minutes from midnight, 0–1439. */
  value?: number | null
  defaultValue?: number | null
  onChange?: (minutes: number | null) => void
  /** Interval between suggested slots. */
  step?: number
  hour12?: boolean
  min?: number
  max?: number
  placeholder?: string
  disabled?: boolean
  name?: string
  id?: string
  label?: string
  "aria-label"?: string
  className?: string
}

/**
 * Accepts the four things people type: "9", "930", "9:30", and any of
 * those with am/pm. A picker that only takes 09:30 is a picker people
 * fight.
 */
export function parseTime(raw: string, hour12 = true): number | null {
  const t = raw.trim().toLowerCase().replace(/\./g, "")
  if (!t) return null

  const ampm = /(^|\s|\d)(a|p)m?\b/.exec(t)
  const pm = ampm?.[2] === "p"
  const am = ampm?.[2] === "a"
  const digits = t.replace(/[^\d:]/g, "")
  if (!digits) return null

  let h: number
  let m = 0

  if (digits.includes(":")) {
    const [hs, ms] = digits.split(":")
    h = Number(hs)
    m = Number(ms ?? 0)
  } else if (digits.length <= 2) {
    h = Number(digits)
  } else {
    // 930 and 0930 both mean half past nine.
    h = Number(digits.slice(0, digits.length - 2))
    m = Number(digits.slice(-2))
  }

  if (Number.isNaN(h) || Number.isNaN(m) || m > 59) return null

  if (pm && h < 12) h += 12
  else if (am && h === 12) h = 0
  // A bare hour in a 12-hour field is read as working hours, which is what
  // "9" almost always means on a form.
  else if (!pm && !am && hour12 && h < 7) h += 12

  if (h > 23) return null
  return h * 60 + m
}

export function formatTime(mins: number, hour12 = true) {
  const h24 = Math.floor(mins / 60) % 24
  const m = mins % 60
  const mm = String(m).padStart(2, "0")
  if (!hour12) return `${String(h24).padStart(2, "0")}:${mm}`
  const suffix = h24 < 12 ? "AM" : "PM"
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${mm} ${suffix}`
}

export function TimePicker({
  value,
  defaultValue = null,
  onChange,
  step = 30,
  hour12 = true,
  min = 0,
  max = 1439,
  placeholder = "9:30 AM",
  disabled = false,
  name,
  id,
  label,
  "aria-label": ariaLabel,
  className,
}: TimePickerProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const listId = `${fieldId}-list`

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<number | null>(defaultValue)
  const current = controlled ? value : internal

  const [text, setText] = React.useState(() => (current == null ? "" : formatTime(current, hour12)))
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const [focused, setFocused] = React.useState(false)

  const listRef = React.useRef<HTMLUListElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const slots = React.useMemo(() => {
    const out: number[] = []
    for (let t = min; t <= max; t += step) out.push(t)
    return out
  }, [min, max, step])

  React.useEffect(() => {
    if (focused) return
    setText(current == null ? "" : formatTime(current, hour12))
  }, [current, hour12, focused])

  const commit = React.useCallback(
    (mins: number | null) => {
      if (mins !== null && (mins < min || mins > max)) return
      if (!controlled) setInternal(mins)
      onChange?.(mins)
    },
    [controlled, max, min, onChange],
  )

  /** Nearest slot at or after the typed time, for scrolling the list. */
  const nearest = React.useCallback(
    (mins: number) => {
      let best = 0
      let gap = Infinity
      slots.forEach((s, i) => {
        const d = Math.abs(s - mins)
        if (d < gap) { gap = d; best = i }
      })
      return best
    },
    [slots],
  )

  React.useEffect(() => {
    if (!open) return
    const el = listRef.current?.children[active] as HTMLElement | undefined
    el?.scrollIntoView({ block: "nearest" })
  }, [open, active])

  function openList() {
    setActive(current != null ? nearest(current) : nearest(9 * 60))
    setOpen(true)
  }

  function pick(mins: number) {
    commit(mins)
    setText(formatTime(mins, hour12))
    setOpen(false)
    inputRef.current?.focus()
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!open) return openList()
      setActive((i) => Math.min(slots.length - 1, i + 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (!open) return openList()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (open) pick(slots[active])
      else settle()
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault()
        setOpen(false)
      }
    } else if (e.key === "Tab" && open) {
      setOpen(false)
    }
  }

  function settle() {
    setFocused(false)
    setOpen(false)
    const parsed = parseTime(text, hour12)
    if (parsed === null) {
      setText(current == null ? "" : formatTime(current, hour12))
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    commit(clamped)
    setText(formatTime(clamped, hour12))
  }

  const preview = focused ? parseTime(text, hour12) : null
  const bad = focused && text.trim() !== "" && preview === null

  return (
    <div className={["rg-tp", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {label ? (
        <label className="rg-tp__label" htmlFor={fieldId}>
          {label}
        </label>
      ) : null}

      <div className="rg-tp__wrap">
        <input
          ref={inputRef}
          id={fieldId}
          className="rg-tp__input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          aria-label={ariaLabel ?? label ?? "Time"}
          aria-invalid={bad || undefined}
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            setText(e.target.value)
            if (!open) setOpen(true)
            const p = parseTime(e.target.value, hour12)
            if (p !== null) setActive(nearest(p))
          }}
          onKeyDown={onKeyDown}
          onBlur={() => window.setTimeout(settle, 110)}
        />

        <button
          type="button"
          className="rg-tp__toggle"
          tabIndex={-1}
          disabled={disabled}
          aria-label={open ? "Hide times" : "Show times"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => (open ? setOpen(false) : (inputRef.current?.focus(), openList()))}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="5.6" />
            <path d="M8 4.8V8l2.1 1.4" />
          </svg>
        </button>

        <AnimatePresence>
          {open ? (
            <motion.ul
              ref={listRef}
              id={listId}
              className="rg-tp__list"
              role="listbox"
              aria-label="Times"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              {slots.map((s, i) => (
                <li
                  key={s}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={current === s}
                  className="rg-tp__opt"
                  data-active={i === active ? "" : undefined}
                  data-on={current === s ? "" : undefined}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    pick(s)
                  }}
                >
                  {formatTime(s, hour12)}
                </li>
              ))}
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </div>

      <p className="rg-tp__hint" data-bad={bad || undefined}>
        {bad ? "Try 9, 930, 9:30 or 9:30pm" : preview !== null ? formatTime(preview, hour12) : "Type or pick a time"}
      </p>

      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
    </div>
  )
}

export default TimePicker
