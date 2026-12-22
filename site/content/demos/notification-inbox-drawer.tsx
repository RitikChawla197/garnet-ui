"use client"

import * as React from "react"
import { NotificationInboxDrawer, type InboxNotification } from "@/components/ui/notification-inbox-drawer"

const SEED: InboxNotification[] = [
  { id: "n1", title: "Ada mentioned you in Rollout plan", body: "“@you — can we ship the ordered waitlist before the 1st?”", atLabel: "9m", group: "Today", kind: "mention", actor: "Ada Okafor" },
  { id: "n2", title: "Build #4812 passed", body: "All 214 checks green on main.", atLabel: "41m", group: "Today", kind: "system" },
  { id: "n3", title: "Webhook delivery failed", body: "crm.acme.dev returned 401 three times.", atLabel: "1h", group: "Today", kind: "alert" },
  { id: "n4", title: "Tomas replied to your comment", body: "“Agreed — the queue should be strict FIFO.”", atLabel: "3h", group: "Today", kind: "comment", actor: "Tomas Reiner" },
  { id: "n5", title: "Sana mentioned you in Success metrics", atLabel: "Tue", group: "Earlier", kind: "mention", actor: "Sana Rahimi", read: true },
  { id: "n6", title: "Seat limit reached", body: "Studio plan is using 5 of 5 seats.", atLabel: "Mon", group: "Earlier", kind: "alert", read: true },
]

export function NotificationInboxDrawerDemo() {
  const [items, setItems] = React.useState(SEED)

  return (
    <div className="demo-center">
      {/* The trigger belongs at the end of an app bar, so the demo gives it
          one. On its own it reads as a stray icon pushed to one side —
          especially in the narrow catalogue card. */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 12, width: "100%", maxWidth: 340, padding: "8px 8px 8px 14px",
          borderRadius: 12, background: "var(--surface)",
          boxShadow: "inset 0 0 0 1px var(--line)",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--fg)", letterSpacing: "-0.01em" }}>
          Workspace
        </span>
        <NotificationInboxDrawer
          notifications={items}
          onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
          onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
        />
      </div>
      <button className="ctl" onClick={() => setItems(SEED)}>
        Reset unread
      </button>
    </div>
  )
}

export default NotificationInboxDrawerDemo
