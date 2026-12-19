"use client"

import * as React from "react"
import { ProjectIndexTable, type ProjectIndexRow } from "@/components/ui/project-index-table"

const swatch = (a: string, b: string, label: string) => (
  <div
    style={{
      display: "grid",
      placeItems: "center",
      aspectRatio: "4 / 3",
      background: `linear-gradient(135deg, ${a}, ${b})`,
      color: "rgba(255,255,255,0.92)",
      fontSize: 12,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
    }}
  >
    {label}
  </div>
)

const ROWS: ProjectIndexRow[] = [
  { id: "r1", project: "Astrae", meta: ["Design", "3 weeks", "2025"], href: "#astrae", preview: swatch("#6366f1", "#0ea5e9", "Astrae") },
  { id: "r2", project: "Meeting IQ", meta: ["Design", "2 weeks", "2025"], href: "#meetingiq", preview: swatch("#f43f5e", "#f59e0b", "Meeting IQ") },
  { id: "r3", project: "Built With Atlas", meta: ["Design, Branding", "4 weeks", "2024"], href: "#atlas", preview: swatch("#10b981", "#0ea5e9", "Atlas") },
  { id: "r4", project: "Stakenet", meta: ["Design, Branding", "10 weeks", "2024"], href: "#stakenet", preview: swatch("#8b5cf6", "#ec4899", "Stakenet") },
  { id: "r5", project: "Studio IX", meta: ["Design", "6 weeks", "2023"], href: "#studioix", preview: swatch("#f59e0b", "#ef4444", "Studio IX") },
]

export default function Demo() {
  return <ProjectIndexTable rows={ROWS} />
}
