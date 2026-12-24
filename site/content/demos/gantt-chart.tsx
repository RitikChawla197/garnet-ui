"use client"

import * as React from "react"
import { GanttChart, type GanttTask } from "@/components/ui/gantt-chart"
import { toISODate, addDays } from "@/lib/calendar-month"

export function GanttChartDemo() {
  const tasks = React.useMemo<GanttTask[]>(() => {
    const now = new Date()
    const base = toISODate(new Date(now.getFullYear(), now.getMonth(), 1))
    const on = (n: number) => addDays(base, n)
    return [
      { id: "disc", name: "Discovery", start: on(0), end: on(4), progress: 1 },
      { id: "spec", name: "Spec & sign-off", start: on(5), end: on(9), deps: ["disc"], progress: 1 },
      { id: "api", name: "API build", start: on(10), end: on(21), deps: ["spec"], progress: 0.6 },
      { id: "ui", name: "UI build", start: on(10), end: on(17), deps: ["spec"], progress: 0.75 },
      { id: "copy", name: "Copy pass", start: on(12), end: on(14) },
      { id: "qa", name: "QA", start: on(22), end: on(26), deps: ["api", "ui"] },
      { id: "ship", name: "Launch", start: on(27), end: on(27), deps: ["qa"] },
    ]
  }, [])

  return (
    <div className="demo-wide">
      <GanttChart tasks={tasks} />
    </div>
  )
}

export default GanttChartDemo
