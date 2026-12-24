"use client"

import * as React from "react"
import { EventCalendar, type CalendarEvent } from "@/components/ui/event-calendar"
import { toISODate, addDays } from "@/lib/calendar-month"

export function EventCalendarDemo() {
  /* Events are pinned to the month the reader is actually looking at,
     so the demo is never an empty grid. Computed on mount - this demo
     is loaded with ssr: false, so there is no server pass to match. */
  const events = React.useMemo<CalendarEvent[]>(() => {
    const now = new Date()
    const first = toISODate(new Date(now.getFullYear(), now.getMonth(), 1))
    const on = (n: number) => addDays(first, n)
    return [
      { id: "a", title: "Design review", start: on(2), tone: "#c01c3c" },
      { id: "b", title: "Launch week", start: on(4), end: on(10), tone: "#2563eb" },
      { id: "c", title: "Offsite", start: on(8), end: on(9), tone: "#0d9488" },
      { id: "d", title: "1:1 with Ana", start: on(8), tone: "#a855f7" },
      { id: "e", title: "Board deck due", start: on(8), tone: "#ea580c" },
      { id: "f", title: "Retro", start: on(8), tone: "#64748b" },
      { id: "g", title: "Hiring panel", start: on(15), end: on(16), tone: "#2563eb" },
      { id: "h", title: "Release 4.2", start: on(21), tone: "#c01c3c" },
      { id: "i", title: "Support rota", start: on(18), end: on(24), tone: "#0d9488" },
    ]
  }, [])

  return (
    <div className="demo-wide">
      <EventCalendar events={events} maxLanes={4} />
    </div>
  )
}

export default EventCalendarDemo
