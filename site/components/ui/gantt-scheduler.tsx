"use client"

import * as React from "react"
import "./gantt-scheduler.css"
import { motion, useReducedMotion } from "motion/react"

export interface GanttTask {
  id: string
  resource: string
  title: string
  startDay: number
  duration: number
  dependsOn?: string
  tone?: "accent" | "ok" | "info"
}

export interface GanttSchedulerProps {
  days?: string[]
  tasks: GanttTask[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const BAR_SPRING = { type: "spring" as const, duration: 0.28, bounce: 0.14 }

export function GanttScheduler({
  days = ["Mon", "Tue", "Wed", "Thu", "Fri"],
  tasks: initialTasks,
  className = "",
}: GanttSchedulerProps) {
  const reduce = useReducedMotion()
  const [tasks, setTasks] = React.useState<GanttTask[]>(initialTasks)
  const [selectedId, setSelectedId] = React.useState<string>(initialTasks[0]?.id ?? "")

  const shiftTask = (id: string, delta: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const nextStart = Math.max(0, Math.min(days.length - t.duration, t.startDay + delta))
        return { ...t, startDay: nextStart }
      }),
    )
  }

  const selected = tasks.find((t) => t.id === selectedId) ?? tasks[0]
  const totalCols = days.length

  return (
    <div className={`rg-gnt ${className}`}>
      <div className="rg-gnt__head">
        <span className="rg-gnt__title">Sprint Schedule</span>
        {selected && (
          <div className="rg-gnt__shift">
            <span className="rg-gnt__sel">{selected.title}</span>
            <button
              type="button"
              className="rg-gnt__sbtn"
              onClick={() => shiftTask(selected.id, -1)}
              aria-label="Move earlier"
            >
              ‹
            </button>
            <button
              type="button"
              className="rg-gnt__sbtn"
              onClick={() => shiftTask(selected.id, 1)}
              aria-label="Move later"
            >
              ›
            </button>
          </div>
        )}
      </div>

      <div className="rg-gnt__grid">
        <div className="rg-gnt__days">
          <span className="rg-gnt__rhead">Resource</span>
          <div className="rg-gnt__dcols" style={{ gridTemplateColumns: `repeat(${totalCols}, 1fr)` }}>
            {days.map((d) => (
              <span key={d} className="rg-gnt__day">{d}</span>
            ))}
          </div>
        </div>

        <div className="rg-gnt__rows">
          {tasks.map((task) => {
            const leftPct = (task.startDay / totalCols) * 100
            const widthPct = (task.duration / totalCols) * 100
            const active = selected?.id === task.id
            return (
              <div key={task.id} className="rg-gnt__row">
                <span className="rg-gnt__res">{task.resource}</span>
                <div className="rg-gnt__lane">
                  <motion.button
                    type="button"
                    className="rg-gnt__bar"
                    data-tone={task.tone ?? "accent"}
                    data-active={active ? "on" : undefined}
                    onClick={() => setSelectedId(task.id)}
                    animate={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    transition={reduce ? INSTANT : BAR_SPRING}
                  >
                    <span className="rg-gnt__btitle">{task.title}</span>
                    {task.dependsOn && <span className="rg-gnt__dep" title={`Depends on ${task.dependsOn}`}>↳</span>}
                  </motion.button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
