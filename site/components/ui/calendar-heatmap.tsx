"use client"

import * as React from "react"
import "./calendar-heatmap.css"

export interface HeatmapDay {
  /** YYYY-MM-DD. Parsed as a local date - see below. */
  date: string
  value: number
}

export interface CalendarHeatmapProps {
  values: HeatmapDay[]
  label: string
  /** Shades above empty. Default 4. */
  levels?: number
  /** 0 Sunday, 1 Monday. Default 1. */
  weekStart?: 0 | 1
  format?: (n: number) => string
  className?: string
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

/* Entrance animation gate. Inlined rather than imported so the chart stays
   a single file with no dependency, which is the whole point of these.
   Falls open: if IntersectionObserver is missing the chart simply shows. */
function useInView<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = React.useRef<T | null>(null)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: "-30px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, shown]
}

const CELL = 11
const GAP = 3
const TOP = 16
const LEFT = 26

/**
 * Parses YYYY-MM-DD as a LOCAL date.
 *
 * new Date("2024-01-01") is specified to parse as UTC midnight, so anywhere
 * west of Greenwich it is the 31st of December locally and every cell in
 * the grid lands one day early. Splitting the string and using the numeric
 * constructor is the only way to get the day the string actually names.
 */
function parseLocal(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

/** The same problem in reverse: toISOString() converts to UTC first. */
function keyOf(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function CalendarHeatmap({
  values,
  label,
  levels = 4,
  weekStart = 1,
  format = (n) => String(n),
  className,
}: CalendarHeatmapProps) {
  const [figRef, shown] = useInView<HTMLElement>()

  const { columns, max, byKey, monthMarks, total, days } = React.useMemo(() => {
    const byKey = new Map<string, number>()
    for (const v of values) byKey.set(v.date, (byKey.get(v.date) ?? 0) + v.value)

    const parsed = values.map((v) => parseLocal(v.date)).sort((a, b) => +a - +b)
    if (parsed.length === 0) {
      return { columns: [] as Date[][], max: 0, byKey, monthMarks: [] as { col: number; name: string }[], total: 0, days: 0 }
    }

    const first = parsed[0]
    const last = parsed[parsed.length - 1]

    /* Pad back to the start of that week, so every row is one weekday the
       whole way across. Without this the rows are meaningless. */
    const startPad = (first.getDay() - weekStart + 7) % 7
    const cursor = new Date(first)
    cursor.setDate(cursor.getDate() - startPad)

    const columns: Date[][] = []
    let week: Date[] = []
    while (cursor <= last) {
      week.push(new Date(cursor))
      if (week.length === 7) {
        columns.push(week)
        week = []
      }
      cursor.setDate(cursor.getDate() + 1)
    }
    if (week.length) {
      while (week.length < 7) {
        week.push(new Date(cursor))
        cursor.setDate(cursor.getDate() + 1)
      }
      columns.push(week)
    }

    /* A month label sits at the column where the month actually changes,
       not at evenly spaced intervals - months are not the same length.
       Each column is attributed to the month holding its MIDWEEK day
       rather than its first: a column straddling a boundary belongs to
       whichever month owns most of it, so a two-day sliver of the old
       month cannot claim the leading label and crowd out the real one. */
    const monthMarks: { col: number; name: string }[] = []
    let lastMonth = -1
    columns.forEach((w, i) => {
      const m = w[3].getMonth()
      if (m !== lastMonth) {
        lastMonth = m
        /* Drop a label that would collide with the one before it. */
        if (monthMarks.length === 0 || i - monthMarks[monthMarks.length - 1].col >= 3) {
          monthMarks.push({ col: i, name: MONTH_NAMES[m] })
        }
      }
    })

    let max = 0
    let total = 0
    for (const v of byKey.values()) {
      if (v > max) max = v
      total += v
    }
    return { columns, max, byKey, monthMarks, total, days: byKey.size }
  }, [values, weekStart])

  const levelOf = (v: number | undefined) => {
    /* Zero is its own level, not the bottom of the scale. Otherwise a day
       with no activity and a day with a little look the same. */
    if (!v) return 0
    if (max <= 0) return 1
    return Math.min(levels, Math.max(1, Math.ceil((v / max) * levels)))
  }

  const width = LEFT + columns.length * (CELL + GAP)
  const height = TOP + 7 * (CELL + GAP)

  /* A grid of 365 cells is not a usable table, so the alternative is a
     summary by month rather than a row per day. */
  const months = React.useMemo(() => {
    const m = new Map<string, { total: number; best: number; days: number }>()
    for (const [k, v] of byKey) {
      const d = parseLocal(k)
      const key = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
      const e = m.get(key) ?? { total: 0, best: 0, days: 0 }
      e.total += v
      e.days += 1
      if (v > e.best) e.best = v
      m.set(key, e)
    }
    return [...m.entries()]
  }, [byKey])

  const weekdayRows = [0, 1, 2, 3, 4, 5, 6].map((i) => DAY_NAMES[(i + weekStart) % 7])

  return (
    <figure ref={figRef} data-shown={shown || undefined} className={["rg-hm", className].filter(Boolean).join(" ")}>
      <div className="rg-hm__scroll">
        <svg
          className="rg-hm__svg"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`${label}. ${format(total)} over ${days} days. A summary by month follows.`}
        >
          {monthMarks.map((m) => (
            <text key={`${m.name}${m.col}`} className="rg-hm__month" x={LEFT + m.col * (CELL + GAP)} y={10}>
              {m.name}
            </text>
          ))}
          {weekdayRows.map((d, i) =>
            i % 2 === 1 ? (
              <text key={d} className="rg-hm__wd" x={0} y={TOP + i * (CELL + GAP) + CELL - 1}>
                {d}
              </text>
            ) : null,
          )}
          {columns.map((week, ci) =>
            week.map((d, ri) => {
              const k = keyOf(d)
              const v = byKey.get(k)
              return (
                <rect
                  key={k}
                  className="rg-hm__cell"
                  data-level={levelOf(v)}
                  x={LEFT + ci * (CELL + GAP)}
                  y={TOP + ri * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  rx={2.5}
                  /* Delay by COLUMN, not by cell index: the grid then fills
                     left to right like a calendar rather than snaking. */
                  style={{ "--rg-hm-d": `${ci * 13}ms` } as React.CSSProperties}
                >
                  <title>{`${k}: ${format(v ?? 0)}`}</title>
                </rect>
              )
            }),
          )}
        </svg>
      </div>

      <div className="rg-hm__foot">
        <figcaption>{label}</figcaption>
        <div className="rg-hm__key" aria-hidden="true">
          Less
          {Array.from({ length: levels + 1 }, (_, i) => (
            <i key={i} data-level={i} />
          ))}
          More
        </div>
      </div>

      <table className="rg-sr">
        <caption>{label} by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Total</th>
            <th scope="col">Active days</th>
            <th scope="col">Best day</th>
          </tr>
        </thead>
        <tbody>
          {months.map(([name, e]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{format(e.total)}</td>
              <td>{e.days}</td>
              <td>{format(e.best)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
