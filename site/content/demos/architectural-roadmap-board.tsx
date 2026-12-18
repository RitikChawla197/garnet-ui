"use client"

import * as React from "react"
import { ArchitecturalRoadmapBoard, type RoadmapColumn, type RoadmapItem } from "@/components/ui/architectural-roadmap-board"

const COLUMNS: RoadmapColumn[] = [
  { id: "explore", title: "Exploring", hint: "No commitment yet" },
  { id: "planned", title: "Planned", hint: "Scoped, not started" },
  { id: "building", title: "Building" },
  { id: "shipped", title: "Shipped" },
]

const ITEMS: RoadmapItem[] = [
  { id: "i1", columnId: "explore", title: "Offline editing", detail: "Queue writes and replay on reconnect.", category: "sync", votes: 184 },
  { id: "i2", columnId: "explore", title: "Custom domains per course", category: "platform", votes: 97 },
  { id: "i3", columnId: "planned", title: "Cohort analytics by lesson", detail: "See the paragraph where people stop.", category: "insights", votes: 241, etaLabel: "Q2" },
  { id: "i4", columnId: "planned", title: "Bulk enrolment via CSV", category: "admin", votes: 63, etaLabel: "Q2" },
  { id: "i5", columnId: "building", title: "Exercise review queue", detail: "Routes submissions to a reviewer without losing anyone.", category: "teaching", votes: 312, etaLabel: "Mar" },
  { id: "i6", columnId: "shipped", title: "Ordered waitlist", category: "launch", votes: 428, voted: true },
  { id: "i7", columnId: "shipped", title: "Revenue share payouts", category: "billing", votes: 156 },
]

export function ArchitecturalRoadmapBoardDemo() {
  return (
    <div className="demo-center">
      <ArchitecturalRoadmapBoard columns={COLUMNS} items={ITEMS} />
    </div>
  )
}

export default ArchitecturalRoadmapBoardDemo
