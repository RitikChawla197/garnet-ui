"use client"

import * as React from "react"
import { SlidingTabs } from "@/components/ui/sliding-tabs"

const TAB_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
]

export function SlidingTabsDemo() {
  const [tab, setTab] = React.useState("overview")
  const tabId = React.useId()
  const blurbs: Record<string, string> = {
    overview: "Summary metrics and live telemetry.",
    activity: "14 commits and 3 deploys today.",
    settings: "Access keys, webhooks, and billing.",
  }

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <SlidingTabs tabs={TAB_ITEMS} value={tab} onChange={setTab} layoutId={`demo-${tabId}`} />
      <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted, #8a8a96)", textAlign: "center" }}>
        {blurbs[tab]}
      </p>
    </div>
  )
}

export default SlidingTabsDemo
