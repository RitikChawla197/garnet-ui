"use client"

import * as React from "react"
import "./date-picker.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface DatePickerProps {
  /** Local calendar date. Time is ignored. */
  value?: Date | null
  defaultValue?: Date | null
  onChange?: (date: Date | null) => void
  min?: Date
  max?: Date
  isDisabled?: (date: Date) => boolean
  locale?: string
  /** 0 Sunday, 1 Monday. */
  weekStartsOn?: 0 | 1
  label?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  id?: string
  className?: string
}

/* Local Y/M/D only — constructing from parts avoids the UTC shift that
   turns the 1st into the 31st of the month before. */
const ymd = (y: number, m: number, d: number) => new Date(y, m, d)
const startOfDay = (d: Date) => ymd(d.getFullYear(), d.getMonth(), d.getDate())
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const addDays = (d: Date, n: number) => ymd(d.getFullYear(), d.getMonth(), d.getDate() + n)
const addMonths = (d: Date, n: number) => {
  const target = ymd(d.getFullYear(), d.getMonth() + n, 1)
  const lastDay = ymd(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  // Clamp so 31 January plus a month is 28 February, not 3 March.
  return ymd(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay))
}

export function parseDate(raw: string, locale = "en-US"): Date | null {
  const t = raw.trim()
  if (!t) return null

  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (iso) return ymd(+iso[1], +iso[2] - 1, +iso[3])

  const parts = t.split(/[/.\-\s]+/).filter(Boolean)
  if (parts.length === 3 && parts.every((p) => /^\d+$/.test(p))) {
    // Field order follows the locale rather than assuming American order.
    const order = new Intl.DateTimeFormat(locale)
      .formatToParts(new Date(2000, 0, 2))
      .filter((p) => p.type === "day" || p.type === "month" || p.type === "year")
      .map((p) => p.type)
    const map: Record<string, number> = {}
    order.forEach((k, i) => (map[k] = +parts[i]))
    let year = map.year ?? new Date().getFullYear()
    if (year < 100) year += year < 70 ? 2000 : 1900
    return ymd(year, (map.month ?? 1) - 1, map.day ?? 1)
  }

  const loose = new Date(t)
  return Number.isNaN(loose.getTime()) ? null : startOfDay(loose)
}

export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  isDisabled,
  locale = "en-US",
  weekStartsOn = 1,
  label,
  placeholder = "YYYY-MM-DD",
  disabled = false,
  name,
  id,
  className,
}: DatePickerProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const gridId = `${fieldId}-grid`

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<Date | null>(defaultValue)
  const selected = controlled ? value : internal

  const fmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" }),
    [locale],
  )
  const monthFmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  )
  const dayFmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short" }),
    [locale],
  )
  const fullFmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
    [locale],
  )

  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState(() => (selected ? fmt.format(selected) : ""))
  const [focusDay, setFocusDay] = React.useState<Date>(() => selected ?? startOfDay(new Date()))
  const [typing, setTyping] = React.useState(false)

  const inputRef = React.useRef<HTMLInputElement>(null)
  const gridRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (typing) return
    setText(selected ? fmt.format(selected) : "")
  }, [selected, fmt, typing])

  const blocked = React.useCallback(
    (d: Date) => {
      if (min && d < startOfDay(min)) return true
      if (max && d > startOfDay(max)) return true
      return Boolean(isDisabled?.(d))
    },
    [isDisabled, max, min],
  )

  const commit = React.useCallback(
    (d: Date | null) => {
      if (d && blocked(d)) return
      if (!controlled) setInternal(d)
      onChange?.(d)
    },
    [blocked, controlled, onChange],
  )

  const weekdays = React.useMemo(() => {
    const out: string[] = []
    // 2024-01-07 was a Sunday; offsetting from it gives the right labels
    // without hardcoding English.
    for (let i = 0; i < 7; i++) out.push(dayFmt.format(ymd(2024, 0, 7 + ((i + weekStartsOn) % 7))))
    return out
  }, [dayFmt, weekStartsOn])

  const grid = React.useMemo(() => {
    const firstOfMonth = ymd(focusDay.getFullYear(), focusDay.getMonth(), 1)
    const shift = (firstOfMonth.getDay() - weekStartsOn + 7) % 7
    const start = addDays(firstOfMonth, -shift)
    return Array.from({ length: 42 }, (_, i) => addDays(start, i))
  }, [focusDay, weekStartsOn])

  React.useEffect(() => {
    if (!open) return
    const el = gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')
    el?.focus()
  }, [open, focusDay])

  function onGridKey(e: React.KeyboardEvent) {
    let next: Date | null = null
    if (e.key === "ArrowRight") next = addDays(focusDay, 1)
    else if (e.key === "ArrowLeft") next = addDays(focusDay, -1)
    else if (e.key === "ArrowDown") next = addDays(focusDay, 7)
    else if (e.key === "ArrowUp") next = addDays(focusDay, -7)
    else if (e.key === "PageDown") next = addMonths(focusDay, e.shiftKey ? 12 : 1)
    else if (e.key === "PageUp") next = addMonths(focusDay, e.shiftKey ? -12 : -1)
    else if (e.key === "Home") next = addDays(focusDay, -((focusDay.getDay() - weekStartsOn + 7) % 7))
    else if (e.key === "End") next = addDays(focusDay, 6 - ((focusDay.getDay() - weekStartsOn + 7) % 7))
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      commit(focusDay)
      setOpen(false)
      inputRef.current?.focus()
      return
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      inputRef.current?.focus()
      return
    } else return

    e.preventDefault()
    if (next) setFocusDay(next)
  }

  const today = startOfDay(new Date())

  return (
    <div className={["rg-dp", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {label ? (
        <label className="rg-dp__label" htmlFor={fieldId}>
          {label}
        </label>
      ) : null}

      <div className="rg-dp__wrap">
        <input
          ref={inputRef}
          id={fieldId}
          className="rg-dp__input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? gridId : undefined}
          onFocus={() => setTyping(true)}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setTyping(false)
            const d = parseDate(text, locale)
            if (d && !blocked(d)) {
              commit(d)
              setFocusDay(d)
            } else {
              setText(selected ? fmt.format(selected) : "")
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setOpen(true)
            } else if (e.key === "Enter") {
              e.currentTarget.blur()
            }
          }}
        />

        <button
          type="button"
          className="rg-dp__toggle"
          disabled={disabled}
          aria-label={open ? "Hide calendar" : "Show calendar"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="2.5" y="3.5" width="11" height="10" rx="1.6" />
            <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
          </svg>
        </button>

        <AnimatePresence>
          {open ? (
            <motion.div
              id={gridId}
              className="rg-dp__panel"
              role="dialog"
              aria-label="Choose a date"
              initial={reduce ? false : { opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rg-dp__head">
                <button type="button" aria-label="Previous month" onClick={() => setFocusDay(addMonths(focusDay, -1))}>
                  <svg viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
                </button>
                <span className="rg-dp__month" aria-live="polite">
                  {monthFmt.format(focusDay)}
                </span>
                <button type="button" aria-label="Next month" onClick={() => setFocusDay(addMonths(focusDay, 1))}>
                  <svg viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
                </button>
              </div>

              <div className="rg-dp__week" aria-hidden="true">
                {weekdays.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>

              <div ref={gridRef} className="rg-dp__grid" role="grid" onKeyDown={onGridKey}>
                {grid.map((d) => {
                  const outside = d.getMonth() !== focusDay.getMonth()
                  const off = blocked(d)
                  const on = selected ? sameDay(d, selected) : false
                  return (
                    <button
                      key={d.toISOString()}
                      type="button"
                      role="gridcell"
                      className="rg-dp__day"
                      data-outside={outside || undefined}
                      data-today={sameDay(d, today) || undefined}
                      data-on={on || undefined}
                      disabled={off}
                      aria-selected={on}
                      aria-label={fullFmt.format(d)}
                      // One tab stop for the grid; arrows do the rest.
                      tabIndex={sameDay(d, focusDay) ? 0 : -1}
                      onClick={() => {
                        commit(d)
                        setFocusDay(d)
                        setOpen(false)
                        inputRef.current?.focus()
                      }}
                    >
                      {d.getDate()}
                    </button>
                  )
                })}
              </div>

              <div className="rg-dp__foot">
                <button type="button" onClick={() => { setFocusDay(today); commit(today); setOpen(false) }} disabled={blocked(today)}>
                  Today
                </button>
                <button type="button" onClick={() => { commit(null); setText(""); setOpen(false) }}>
                  Clear
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {name ? (
        <input
          type="hidden"
          name={name}
          value={selected ? `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, "0")}-${String(selected.getDate()).padStart(2, "0")}` : ""}
        />
      ) : null}
    </div>
  )
}

export default DatePicker
