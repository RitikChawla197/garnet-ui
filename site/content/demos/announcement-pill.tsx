"use client"

import * as React from "react"
import { AnnouncementPill } from "@/components/ui/announcement-pill"

const RELEASE_ANNOUNCEMENTS = [
  { badge: "New", label: "Agent orchestration v2 is live" },
  { badge: "v4.7", label: "Deterministic PII policy guardrails" },
  { badge: "Scale", label: "Multi-region edge routing enabled" },
]

export function AnnouncementPillDemo() {
  const [idx, setIdx] = React.useState(0)
  const item = RELEASE_ANNOUNCEMENTS[idx % RELEASE_ANNOUNCEMENTS.length]
  return (
    <div className="demo-center" style={{ gap: 12 }}>
      <AnnouncementPill
        badge={item.badge}
        label={item.label}
        onClick={() => setIdx((i) => i + 1)}
      />
      <button className="ctl" onClick={() => setIdx((i) => i + 1)}>
        Cycle release note
      </button>
    </div>
  )
}

export default AnnouncementPillDemo
