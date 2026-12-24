/**
 * Month-grid maths for the event calendar.
 *
 * Kept out of the component so it can be tested in plain Node: a .tsx
 * file can't be type-stripped by `node --experimental-strip-types`.
 *
 * Two decisions worth stating, because calendars get both wrong:
 *
 * 1. Dates are civil dates - "2026-03-08", a square on a wall calendar -
 *    never instants. Nothing here constructs a UTC timestamp or does
 *    arithmetic in milliseconds. Adding 24*60*60*1000 to a Date is the
 *    classic calendar bug: on the day a daylight-saving shift happens
 *    that lands you on the same day at 23:00, or skips one entirely.
 *    Day arithmetic goes through setDate, which the runtime normalises
 *    across month and year ends for us.
 *
 * 2. `end` is INCLUSIVE. An event on the 3rd to the 5th covers three
 *    days. iCalendar's DTEND is exclusive for all-day events and half
 *    the libraries that copy it never say so, which is how you get a
 *    booking that renders one day short. Inclusive is what someone
 *    typing "Mon to Fri" means, so that is what this takes.
 */

export type ISODate = string // "YYYY-MM-DD"

export interface CalendarEvent {
  id: string
  title: string
  /** First day the event covers, "YYYY-MM-DD". */
  start: ISODate
  /** Last day it covers, inclusive. Omit for a single-day event. */
  end?: ISODate
  tone?: string
}

export interface MonthDay {
  date: ISODate
  /** Day of the month, 1-31. */
  day: number
  /** False for the leading and trailing days borrowed from the
   *  neighbouring months to square off the grid. */
  inMonth: boolean
  /** Day of the week as the grid lays it out, 0 = leftmost column. */
  column: number
}

/** A single event as it appears in one week's strip. */
export interface LaneSegment {
  event: CalendarEvent
  /** Column it starts in for this week, 0-6. */
  from: number
  /** Column it ends in for this week, inclusive. */
  to: number
  /** Row within the week's stack of event bars. */
  lane: number
  /** True when the event began before this week started. */
  continuesBefore: boolean
  /** True when it runs on past this week. */
  continuesAfter: boolean
}

export interface WeekLayout {
  days: MonthDay[]
  segments: LaneSegment[]
  /** Lanes actually used, before any cap is applied. */
  laneCount: number
  /** Per column, how many events the cap hides. Zero when none. */
  hidden: number[]
}

const PAD = (n: number) => String(n).padStart(2, "0")

/** "2026-03-08" from a Date, read in local time - never toISOString(),
 *  which converts to UTC and can hand back the previous day. */
export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`
}

/** A local Date at midnight for a civil date. Returns null if the string
 *  is not a well-formed date, so callers can skip bad input instead of
 *  propagating an Invalid Date through the grid. */
export function fromISODate(s: ISODate): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
  const dt = new Date(y, mo - 1, d)
  // Rejects 2026-02-30, which the Date constructor would roll to March.
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null
  return dt
}

export function addDays(s: ISODate, n: number): ISODate {
  const d = fromISODate(s)
  if (!d) return s
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

/** Whole days from a to b, b - a. Computed by counting calendar days,
 *  not by subtracting timestamps, so a DST boundary cannot shave it. */
export function daysBetween(a: ISODate, b: ISODate): number {
  const da = fromISODate(a), db = fromISODate(b)
  if (!da || !db) return 0
  // Midday anchors the subtraction away from any transition, which
  // happens in the small hours everywhere that has one.
  da.setHours(12, 0, 0, 0)
  db.setHours(12, 0, 0, 0)
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}

/**
 * The six-week grid for a month, including the borrowed days that
 * square it off.
 *
 * Always six rows. A month can be laid out in four, five or six
 * depending on its length and which day it starts on, and a grid that
 * changes height as you page through the year makes the whole page
 * jump. Paying for one mostly-empty row buys a calendar that stays put.
 */
export function monthGrid(
  year: number,
  month: number, // 0-11
  options: { weekStartsOn?: number } = {},
): MonthDay[][] {
  const weekStartsOn = ((options.weekStartsOn ?? 0) % 7 + 7) % 7
  const first = new Date(year, month, 1)
  const lead = (first.getDay() - weekStartsOn + 7) % 7
  const start = new Date(year, month, 1 - lead)

  const weeks: MonthDay[][] = []
  const cursor = new Date(start)
  for (let w = 0; w < 6; w++) {
    const days: MonthDay[] = []
    for (let c = 0; c < 7; c++) {
      days.push({
        date: toISODate(cursor),
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === month && cursor.getFullYear() === year,
        column: c,
      })
      cursor.setDate(cursor.getDate() + 1)
    }
    weeks.push(days)
  }
  return weeks
}

/** The event's span clipped to one week, or null when it misses it. */
export function clipToWeek(ev: CalendarEvent, days: MonthDay[]): Omit<LaneSegment, "lane"> | null {
  if (!days.length) return null
  const weekStart = days[0].date
  const weekEnd = days[days.length - 1].date
  const start = ev.start
  const end = ev.end && daysBetween(ev.start, ev.end) >= 0 ? ev.end : ev.start
  if (daysBetween(end, weekStart) > 0) return null  // ended before the week
  if (daysBetween(weekEnd, start) > 0) return null  // starts after it
  const from = Math.max(0, daysBetween(weekStart, start))
  const to = Math.min(days.length - 1, daysBetween(weekStart, end))
  return {
    event: ev,
    from,
    to,
    continuesBefore: daysBetween(weekStart, start) < 0,
    continuesAfter: daysBetween(weekStart, end) > days.length - 1,
  }
}

/**
 * Stack a week's events into lanes so none overlap.
 *
 * Each event takes the lowest lane free across every column it covers,
 * which is what keeps a bar straight: a multi-day event occupies one
 * row for its whole run rather than stepping down as it crosses days.
 *
 * Longer events are placed first, then earlier ones, so the bars that
 * span the week settle at the top and the single days fill in beneath.
 * Ordering by id last keeps the layout stable for events that are
 * otherwise identical - without it, two equal events could swap lanes
 * between renders and flicker.
 */
export function packWeekLanes(
  events: CalendarEvent[],
  days: MonthDay[],
  options: { maxLanes?: number } = {},
): WeekLayout {
  const clipped = events
    .map((e) => clipToWeek(e, days))
    .filter((s): s is Omit<LaneSegment, "lane"> => s !== null)
    .sort((a, b) => {
      const spanA = a.to - a.from, spanB = b.to - b.from
      if (spanB !== spanA) return spanB - spanA
      if (a.from !== b.from) return a.from - b.from
      return a.event.id < b.event.id ? -1 : a.event.id > b.event.id ? 1 : 0
    })

  const lanes: boolean[][] = [] // lanes[lane][column]
  const placed: LaneSegment[] = []
  for (const seg of clipped) {
    let lane = 0
    for (;; lane++) {
      if (!lanes[lane]) lanes[lane] = new Array(days.length).fill(false)
      let free = true
      for (let c = seg.from; c <= seg.to; c++) if (lanes[lane][c]) { free = false; break }
      if (free) break
    }
    for (let c = seg.from; c <= seg.to; c++) lanes[lane][c] = true
    placed.push({ ...seg, lane })
  }

  const laneCount = lanes.length
  const max = options.maxLanes
  const hidden = new Array(days.length).fill(0)
  let visible = placed
  if (typeof max === "number" && laneCount > max) {
    /* One lane of the cap is spent on the "+N more" control itself.
       Showing `max` bars and then adding a row of counts beneath would
       make the week taller than the cap the caller asked for, which is
       the whole point of passing one. */
    const keep = Math.max(0, max - 1)
    visible = placed.filter((s) => s.lane < keep)
    for (const s of placed) {
      if (s.lane < keep) continue
      for (let c = s.from; c <= s.to; c++) hidden[c]++
    }
  }
  return { days, segments: visible, laneCount, hidden }
}

/** Grid plus per-week lane packing - what the component renders. */
export function monthLayout(
  year: number,
  month: number,
  events: CalendarEvent[],
  options: { weekStartsOn?: number; maxLanes?: number } = {},
): WeekLayout[] {
  const weeks = monthGrid(year, month, options)
  return weeks.map((days) => packWeekLanes(events, days, options))
}
