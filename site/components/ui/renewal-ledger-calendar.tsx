"use client"

import * as React from "react"
import "./renewal-ledger-calendar.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface RenewalEvent {
  day: number
  title: string
  amount: string
  tone?: "accent" | "ok" | "warn"
}

export interface RenewalLedgerCalendarProps {
  monthLabel?: string
  events?: RenewalEvent[]
  /** Offset of weekday 0..6 for day 1. Defaults to 2 (Tue). */
  startOffset?: number
  daysInMonth?: number
  className?: string
}

const DEFAULT_EVENTS: RenewalEvent[] = [
  { day: 5, title: "Figma Organization", amount: "$45/mo", tone: "accent" },
  { day: 12, title: "SOC2 Edge Audit", amount: "Scheduled", tone: "ok" },
  { day: 19, title: "Cloudflare Workers", amount: "$20/mo", tone: "accent" },
  { day: 26, title: "Anthropic API Cap", amount: "$120 limit", tone: "warn" },
]

const SWAP = { type: "spring", duration: 0.34, bounce: 0.14 } as const
const INSTANT = { duration: 0 } as const

/**
 * Renewal Ledger Calendar — Minimal hairline month grid marking scheduled
 * renewals and audit dates with an inline spring day inspector.
 */
export function RenewalLedgerCalendar({
  monthLabel = "December 2026",
  events = DEFAULT_EVENTS,
  startOffset = 2,
  daysInMonth = 31,
  className = "",
}: RenewalLedgerCalendarProps) {
  const reduced = Boolean(useReducedMotion())
  const [selectedDay, setSelectedDay] = React.useState<number>(events[0]?.day ?? 5)

  const eventMap = React.useMemo(() => {
    const m = new Map<number, RenewalEvent>()
    events.forEach((ev) => m.set(ev.day, ev))
    return m
  }, [events])

  const selectedEvent = eventMap.get(selectedDay)

  return (
    <div className={`rg-rlc ${className}`.trim()}>
      <div className="rg-rlc__head">
        <span className="rg-rlc__month">{monthLabel}</span>
        <span className="rg-rlc__summary">{events.length} scheduled</span>
      </div>

      <div className="rg-rlc__weekdays" aria-hidden="true">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      <div className="rg-rlc__grid" role="grid" aria-label={monthLabel}>
        {Array.from({ length: startOffset }).map((_, i) => (
          <span key={`pad-${i}`} className="rg-rlc__pad" aria-hidden="true" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1
          const ev = eventMap.get(day)
          const isSel = selectedDay === day
          return (
            <button
              key={day}
              type="button"
              className="rg-rlc__day"
              data-marked={ev ? ev.tone ?? "accent" : undefined}
              data-selected={isSel ? "on" : undefined}
              aria-pressed={isSel}
              onClick={() => setSelectedDay(day)}
            >
              <span>{day}</span>
              {ev ? <span className="rg-rlc__dot" aria-hidden="true" /> : null}
            </button>
          )
        })}
      </div>

      <div className="rg-rlc__ledger">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedDay}
            className="rg-rlc__ledger-row"
            initial={reduced ? undefined : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduced ? INSTANT : SWAP}
          >
            <span className="rg-rlc__ledger-title">
              {selectedEvent ? selectedEvent.title : `Dec ${selectedDay} — Clear`}
            </span>
            <span className="rg-rlc__ledger-amt" data-tone={selectedEvent?.tone}>
              {selectedEvent ? selectedEvent.amount : "No events"}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default RenewalLedgerCalendar
