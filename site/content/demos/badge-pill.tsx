"use client"

import * as React from "react"
import { BadgePill } from "@/components/ui/badge-pill"

export function BadgePillDemo() {
  const [showTag, setShowTag] = React.useState(true)
  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        <BadgePill label="Live stream" tone="accent" dot pulse />
        <BadgePill label="Verified" tone="success" icon="check" />
        <BadgePill label="Rate limit" tone="warning" icon="clock" />
        <BadgePill label="Blocked" tone="danger" icon="shield" />
        <BadgePill label="Syncing" tone="info" icon="spark" />
        {showTag ? (
          <BadgePill label="v2.4 tag" tone="neutral" onDismiss={() => setShowTag(false)} />
        ) : (
          <button type="button" className="ctl" onClick={() => setShowTag(true)}>
            Restore tag
          </button>
        )}
      </div>
    </div>
  )
}

export default BadgePillDemo
