"use client"

import { GanttScheduler } from "@/components/ui/gantt-scheduler"

export function GanttSchedulerDemo() {
  return (
    <div className="demo-center">
      <GanttScheduler
        tasks={[
          { id: "g1", resource: "API", title: "OAuth rotation", startDay: 0, duration: 2, tone: "accent" },
          { id: "g2", resource: "RAG", title: "Chunk index", startDay: 1, duration: 3, dependsOn: "OAuth rotation", tone: "ok" },
          { id: "g3", resource: "Eval", title: "Rubric gate", startDay: 3, duration: 2, dependsOn: "Chunk index", tone: "info" },
        ]}
      />
    </div>
  )
}

export default GanttSchedulerDemo
