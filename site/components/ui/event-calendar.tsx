"use client"

import * as React from "react"
import { motion } from "motion/react"
import {
  monthLayout, toISODate, fromISODate, addDays, daysBetween,
  type CalendarEvent, type ISODate,
} from "@/lib/calendar-month"
import "./event-calendar.css"

export type { CalendarEvent } from "@/lib/calendar-month"

export interface EventCalendarProps {
  events?: CalendarEvent[]
  /** Month shown on first render, "YYYY-MM". Defaults to the current month. */
  defaultMonth?: string
  /** 0 = Sunday, 1 = Monday. Defaults to Sunday. */
  weekStartsOn?: number
  /** Event rows per week before the rest collapse behind "+N more".
   *  One of these is spent on the button, so 3 shows two bars. */
  maxLanes?: number
  locale?: string
  onSelectDay?: (date: ISODate) => void
  onSelectEvent?: (event: CalendarEvent) => void
  className?: string
}

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`

export function EventCalendar({
  events = [],
  defaultMonth,
  weekStartsOn = 0,
  maxLanes = 4,
  locale,
  onSelectDay,
  onSelectEvent,
  className,
}: EventCalendarProps) {
  /* The current month and today are read once on mount rather than at
     module load. A calendar rendered on the server and hydrated on the
     client can straddle midnight, and "today" differs by a day between
     the two - which React reports as a hydration mismatch. Starting
     from the prop and filling in the real date after mount keeps both
     passes identical. */
  const [cursor, setCursor] = React.useState(() => {
    const m = defaultMonth && /^\d{4}-\d{2}$/.test(defaultMonth) ? defaultMonth : "1970-01"
    const [y, mo] = m.split("-").map(Number)
    return { year: y, month: mo - 1 }
  })
  const [today, setToday] = React.useState<ISODate | null>(null)
  const [expanded, setExpanded] = React.useState<number | null>(null)
  const [focusDate, setFocusDate] = React.useState<ISODate | null>(null)
  const gridRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const now = new Date()
    setToday(toISODate(now))
    if (!defaultMonth) setCursor({ year: now.getFullYear(), month: now.getMonth() })
  }, [defaultMonth])

  const weeks = React.useMemo(
    () => monthLayout(cursor.year, cursor.month, events, { weekStartsOn, maxLanes }),
    [cursor, events, weekStartsOn, maxLanes],
  )
  const uncapped = React.useMemo(
    () => monthLayout(cursor.year, cursor.month, events, { weekStartsOn }),
    [cursor, events, weekStartsOn],
  )

  const fmtMonth = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  )
  const fmtDay = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    [locale],
  )
  const weekdayNames = React.useMemo(() => {
    const fmtShort = new Intl.DateTimeFormat(locale, { weekday: "short" })
    const fmtLong = new Intl.DateTimeFormat(locale, { weekday: "long" })
    // 4 Jan 1970 was a Sunday, so it anchors the week without any
    // dependence on what month is currently shown.
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(1970, 0, 4 + ((weekStartsOn + i) % 7))
      return { short: fmtShort.format(d), long: fmtLong.format(d) }
    })
  }, [locale, weekStartsOn])

  const monthLabel = fmtMonth.format(new Date(cursor.year, cursor.month, 1))
  const step = (n: number) => {
    setExpanded(null)
    setCursor((c) => {
      const d = new Date(c.year, c.month + n, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }
  const goToday = () => {
    const now = new Date()
    setExpanded(null)
    setCursor({ year: now.getFullYear(), month: now.getMonth() })
    focusCell(toISODate(now))
  }

  const allDates = React.useMemo(() => weeks.flatMap((w) => w.days.map((d) => d.date)), [weeks])
  const tabDate =
    focusDate && allDates.includes(focusDate)
      ? focusDate
      : today && allDates.includes(today)
        ? today
        : weeks[0]?.days.find((d) => d.inMonth)?.date ?? allDates[0]

  /* Moving focus is a two-step job because the target cell may not
     exist yet: an arrow key at the edge of the grid pages the month,
     and that day only appears after the re-render. So the intent is
     recorded and a layout effect does the focusing once the DOM is
     settled.
     This deliberately does not use requestAnimationFrame. A browser
     throttles rAF in a background or inactive tab - as little as once
     a second - which would leave focus trailing the key press by an
     unusable margin. useLayoutEffect runs synchronously after commit
     and is never throttled. */
  const wantFocus = React.useRef(false)
  const focusCell = React.useCallback((date: ISODate) => {
    wantFocus.current = true
    setFocusDate(date)
  }, [])

  React.useLayoutEffect(() => {
    if (!wantFocus.current || !focusDate) return
    const el = gridRef.current?.querySelector<HTMLElement>(`[data-date="${focusDate}"]`)
    if (!el) return // month still paging; the next commit will have it
    wantFocus.current = false
    el.focus()
  }, [focusDate, cursor])

  /* Arrow keys are handled on the grid, not on each cell. A grid is a
     composite widget: one cell is tabbable at a time and the container
     owns the movement, so Tab leaves the calendar instead of walking
     through forty-two cells. */
  const onGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-date]")
    if (!cell) return
    const from = cell.dataset.date as ISODate
    let to: ISODate | null = null
    switch (e.key) {
      case "ArrowRight": to = addDays(from, 1); break
      case "ArrowLeft": to = addDays(from, -1); break
      case "ArrowDown": to = addDays(from, 7); break
      case "ArrowUp": to = addDays(from, -7); break
      case "Home": to = addDays(from, -((daysBetween(allDates[0], from)) % 7)); break
      case "End": to = addDays(from, 6 - ((daysBetween(allDates[0], from)) % 7)); break
      /* Paging has to carry focus with it. Changing the month unmounts
         the cell that currently holds focus, and a focused element that
         disappears drops focus to the body - after which no key reaches
         the grid at all and the calendar looks dead. The same day of the
         month is the natural landing place, clamped for the months that
         are too short to have one. */
      case "PageUp":
      case "PageDown": {
        e.preventDefault()
        const dir = e.key === "PageDown" ? 1 : -1
        const d = fromISODate(from)
        if (!d) return
        const target = new Date(d.getFullYear(), d.getMonth() + dir, 1)
        const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
        const day = Math.min(d.getDate(), lastDay)
        setCursor({ year: target.getFullYear(), month: target.getMonth() })
        setExpanded(null)
        focusCell(toISODate(new Date(target.getFullYear(), target.getMonth(), day)))
        return
      }
      case "Enter":
      case " ":
        e.preventDefault()
        onSelectDay?.(from)
        return
      default: return
    }
    if (!to) return
    e.preventDefault()
    // Stepping off either edge pages the month and follows the date.
    if (!allDates.includes(to)) {
      const d = new Date(cursor.year, cursor.month + (daysBetween(allDates[0], to) < 0 ? -1 : 1), 1)
      setCursor({ year: d.getFullYear(), month: d.getMonth() })
      setExpanded(null)
    }
    focusCell(to)
  }

  const byDate = React.useMemo(() => {
    const m = new Map<ISODate, number>()
    for (const ev of events) {
      const end = ev.end && daysBetween(ev.start, ev.end) >= 0 ? ev.end : ev.start
      for (let d = ev.start; daysBetween(d, end) >= 0; d = addDays(d, 1)) {
        m.set(d, (m.get(d) ?? 0) + 1)
      }
    }
    return m
  }, [events])

  return (
    <div className={["rg-evc", className].filter(Boolean).join(" ")}>
      <div className="rg-evc__bar">
        <h2 className="rg-evc__title" aria-live="polite">{monthLabel}</h2>
        <div className="rg-evc__nav">
          <button type="button" className="rg-evc__btn" onClick={() => step(-1)} aria-label="Previous month">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button type="button" className="rg-evc__btn rg-evc__btn--text" onClick={goToday}>Today</button>
          <button type="button" className="rg-evc__btn" onClick={() => step(1)} aria-label="Next month">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>

      <div
        className="rg-evc__grid"
        role="grid"
        aria-label={`${monthLabel}. Use the arrow keys to move between days.`}
        ref={gridRef}
        onKeyDown={onGridKeyDown}
      >
        <div className="rg-evc__head" role="row">
          {weekdayNames.map((w) => (
            <div key={w.long} className="rg-evc__wd" role="columnheader" aria-label={w.long}>
              <span aria-hidden="true">{w.short}</span>
            </div>
          ))}
        </div>

        {weeks.map((week, wi) => {
          const open = expanded === wi
          const shown = open ? uncapped[wi] : week
          const lanes = open ? Math.max(1, shown.laneCount) : Math.max(1, maxLanes - 1)
          const overflowRow = lanes + 2
          return (
            <div
              key={week.days[0].date}
              className="rg-evc__week"
              role="row"
              /* The first row is given a real height rather than auto.
                 Nothing is placed in it - the day cells span every row so
                 they can back the bars - and an auto row with no items in
                 it collapses to nothing, which would let the first lane of
                 events sit on top of the date numbers. */
              style={{ gridTemplateRows: `1.875rem repeat(${lanes}, auto) auto` }}
            >
              {week.days.map((d) => {
                const count = byDate.get(d.date) ?? 0
                return (
                  <div
                    key={d.date}
                    role="gridcell"
                    data-date={d.date}
                    tabIndex={d.date === tabDate ? 0 : -1}
                    aria-selected={d.date === focusDate || undefined}
                    aria-label={`${fmtDay.format(new Date(d.date + "T12:00:00"))}${
                      count ? `, ${count} event${count === 1 ? "" : "s"}` : ", no events"
                    }`}
                    className={[
                      "rg-evc__day",
                      d.inMonth ? "" : "rg-evc__day--out",
                      d.date === today ? "rg-evc__day--today" : "",
                    ].filter(Boolean).join(" ")}
                    style={{ gridColumn: d.column + 1, gridRow: "1 / -1" }}
                    onClick={() => { setFocusDate(d.date); onSelectDay?.(d.date) }}
                  >
                    <span className="rg-evc__num" aria-hidden="true">{d.day}</span>
                  </div>
                )
              })}

              {shown.segments.map((s) => (
                <motion.button
                  key={`${s.event.id}-${s.from}`}
                  type="button"
                  layout
                  initial={{ opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={[
                    "rg-evc__ev",
                    s.continuesBefore ? "rg-evc__ev--cont-l" : "",
                    s.continuesAfter ? "rg-evc__ev--cont-r" : "",
                  ].filter(Boolean).join(" ")}
                  style={{
                    gridColumn: `${s.from + 1} / ${s.to + 2}`,
                    gridRow: s.lane + 2,
                    ...(s.event.tone ? ({ "--rg-evc-tone": s.event.tone } as React.CSSProperties) : null),
                  }}
                  onClick={(e) => { e.stopPropagation(); onSelectEvent?.(s.event) }}
                >
                  {/* The arrows are decoration; the sentence carries the
                      same fact for anyone not looking at the bar. */}
                  {s.continuesBefore ? <span aria-hidden="true">←&nbsp;</span> : null}
                  <span className="rg-evc__ev-t">{s.event.title}</span>
                  {s.continuesAfter ? <span aria-hidden="true">&nbsp;→</span> : null}
                  <span className="rg-sr">
                    {s.continuesBefore || s.continuesAfter ? " (continues outside this week)" : ""}
                  </span>
                </motion.button>
              ))}

              {!open &&
                week.hidden.map((n, c) =>
                  n > 0 ? (
                    <button
                      key={`more-${c}`}
                      type="button"
                      className="rg-evc__more"
                      style={{ gridColumn: c + 1, gridRow: overflowRow }}
                      onClick={(e) => { e.stopPropagation(); setExpanded(wi) }}
                    >
                      +{n} more
                    </button>
                  ) : null,
                )}

              {open ? (
                <button
                  type="button"
                  className="rg-evc__more rg-evc__more--less"
                  style={{ gridColumn: "1 / -1", gridRow: overflowRow }}
                  onClick={(e) => { e.stopPropagation(); setExpanded(null) }}
                >
                  Show fewer
                </button>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
