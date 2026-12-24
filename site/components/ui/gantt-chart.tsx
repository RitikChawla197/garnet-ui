"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { addDays } from "@/lib/calendar-month"
import {
  ganttScale, ganttBars, criticalPath, scheduleConflicts, topoOrder, duration,
  type GanttTask,
} from "@/lib/gantt"
import "./gantt-chart.css"

export type { GanttTask } from "@/lib/gantt"

export interface GanttChartProps {
  tasks: GanttTask[]
  /** Blank days kept either side of the work. */
  padDays?: number
  /** Width of one day in pixels. */
  dayWidth?: number
  /** Dim everything that is not on the longest dependency chain. */
  highlightCritical?: boolean
  locale?: string
  onSelectTask?: (task: GanttTask) => void
  className?: string
}

export function GanttChart({
  tasks,
  padDays = 1,
  dayWidth = 26,
  highlightCritical = true,
  locale,
  onSelectTask,
  className,
}: GanttChartProps) {
  const reduce = useReducedMotion()
  const scale = React.useMemo(() => ganttScale(tasks, { padDays }), [tasks, padDays])
  const bars = React.useMemo(() => (scale ? ganttBars(tasks, scale) : []), [tasks, scale])
  const critical = React.useMemo(() => new Set(criticalPath(tasks)), [tasks])
  const conflicts = React.useMemo(() => scheduleConflicts(tasks), [tasks])
  const cyclic = React.useMemo(() => new Set(topoOrder(tasks).cyclic), [tasks])

  const fmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
    [locale],
  )
  const fmtLong = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }),
    [locale],
  )
  const day = (d: string) => fmtLong.format(new Date(d + "T12:00:00"))

  if (!scale) {
    return (
      <div className={["rg-gantt", "rg-gantt--empty", className].filter(Boolean).join(" ")}>
        <p className="rg-gantt__empty">Nothing scheduled yet.</p>
      </div>
    )
  }

  // A tick every seven days keeps the header readable at any zoom; the
  // grid lines behind the bars stay at one per day.
  const ticks = Array.from({ length: Math.ceil(scale.days / 7) }, (_, i) => {
    const date = addDays(scale.start, i * 7)
    return { date, offset: i * 7 }
  })

  const conflictFor = (id: string) => conflicts.filter((c) => c.task === id).map((c) => c.dependsOn)

  return (
    <div className={["rg-gantt", className].filter(Boolean).join(" ")}>
      {/* The chart repeats itself as a table for anyone who is not
          looking at the bars. Position on a timeline is not information
          a screen reader can convey, so the dates are given plainly. */}
      <table className="rg-sr">
        <caption>Schedule of {tasks.length} task{tasks.length === 1 ? "" : "s"}</caption>
        <thead>
          <tr><th scope="col">Task</th><th scope="col">Start</th><th scope="col">End</th><th scope="col">Days</th><th scope="col">Notes</th></tr>
        </thead>
        <tbody>
          {bars.map(({ task }) => (
            <tr key={task.id}>
              <th scope="row">{task.name}</th>
              <td>{day(task.start)}</td>
              <td>{day(task.end ?? task.start)}</td>
              <td>{duration(task)}</td>
              <td>
                {[
                  critical.has(task.id) ? "on the critical path" : "",
                  cyclic.has(task.id) ? "part of a circular dependency" : "",
                  conflictFor(task.id).length ? `starts before ${conflictFor(task.id).join(", ")} finishes` : "",
                ].filter(Boolean).join("; ") || "no issues"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="rg-gantt__scroll" aria-hidden="true">
        <div className="rg-gantt__inner" style={{ ["--rg-gantt-dw" as string]: `${dayWidth}px`, ["--rg-gantt-days" as string]: scale.days }}>
          <div className="rg-gantt__head">
            <div className="rg-gantt__namecol" />
            <div className="rg-gantt__track rg-gantt__track--head">
              {ticks.map((t) => (
                <span key={t.date} className="rg-gantt__tick" style={{ gridColumn: `${t.offset + 1} / span 7` }}>
                  {fmt.format(new Date(t.date + "T12:00:00"))}
                </span>
              ))}
            </div>
          </div>

          {bars.map((bar, i) => {
            const isCritical = bar.critical
            const bad = conflictFor(bar.task.id)
            const inCycle = cyclic.has(bar.task.id)
            const dim = highlightCritical && !isCritical
            return (
              <div className="rg-gantt__row" key={bar.task.id}>
                <div className="rg-gantt__namecol">
                  <span className="rg-gantt__name">{bar.task.name}</span>
                  {(bad.length || inCycle) ? <span className="rg-gantt__warn" title={inCycle ? "Circular dependency" : "Starts before a dependency finishes"}>!</span> : null}
                </div>
                <div className="rg-gantt__track">
                  <motion.button
                    type="button"
                    className={[
                      "rg-gantt__bar",
                      isCritical ? "rg-gantt__bar--crit" : "",
                      dim ? "rg-gantt__bar--dim" : "",
                      (bad.length || inCycle) ? "rg-gantt__bar--bad" : "",
                    ].filter(Boolean).join(" ")}
                    style={{
                      gridColumn: `${bar.offset + 1} / span ${bar.span}`,
                      ...(bar.task.tone ? ({ "--rg-gantt-tone": bar.task.tone } as React.CSSProperties) : null),
                    }}
                    initial={reduce ? false : { scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: reduce ? 0 : 0.32, delay: reduce ? 0 : i * 0.035, ease: [0.22, 0.61, 0.36, 1] }}
                    onClick={() => onSelectTask?.(bar.task)}
                    tabIndex={-1}
                  >
                    {typeof bar.task.progress === "number" ? (
                      <span className="rg-gantt__fill" style={{ width: `${Math.max(0, Math.min(1, bar.task.progress)) * 100}%` }} />
                    ) : null}
                    <span className="rg-gantt__label">{bar.task.name}</span>
                  </motion.button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {(conflicts.length > 0 || cyclic.size > 0) && (
        <p className="rg-gantt__note" role="status">
          {cyclic.size > 0
            ? `${cyclic.size} task${cyclic.size === 1 ? "" : "s"} are in a circular dependency and could not be ordered.`
            : `${conflicts.length} dependenc${conflicts.length === 1 ? "y starts" : "ies start"} before the task they wait on has finished.`}
        </p>
      )}
    </div>
  )
}
