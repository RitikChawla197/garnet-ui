"use client"

import * as React from "react"
import { CaseStudyResultCard } from "@/components/ui/case-study-result-card"

const WORK = [
  {
    client: "Lexos",
    summary:
      "Redesigned the landing page to improve conversions and built a high-performance dashboard with an integrated affiliate programme.",
    categories: ["Developer Tool", "Design"],
    statValue: "40%",
    statLabel: "faster page loads",
    deliverables: ["Landing Page Redesign", "Dashboard Development", "Affiliate System"],
    href: "#lexos",
  },
  {
    client: "Oddsmith",
    summary:
      "Designed and built a prediction model that forecasts match outcomes and surfaces them through a custom web application.",
    categories: ["AI Insights"],
    statValue: "85%",
    statLabel: "prediction accuracy",
    deliverables: ["Algorithm Design", "Prediction Model", "Web App"],
    href: "#oddsmith",
  },
  {
    client: "Verda",
    summary: "Rebuilt checkout as a single step and cut the drop-off between cart and payment by more than half.",
    categories: ["Commerce", "CRO"],
    statValue: "2.4x",
    statLabel: "checkout completion",
    deliverables: ["Checkout Rebuild", "A/B Testing"],
    href: "#verda",
  },
]

export default function Demo() {
  return (
    <div style={{ display: "grid" }}>
      {WORK.map((w, i) => (
        <CaseStudyResultCard key={w.client} {...w} index={i} />
      ))}
    </div>
  )
}
