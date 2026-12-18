"use client"

import * as React from "react"
import { MarqueeWall } from "@/components/ui/marquee-wall"

const TOOLS = [
  { name: "GitHub", note: "Code collaboration" },
  { name: "Figma", note: "Interface design" },
  { name: "Framer", note: "Prototyping" },
  { name: "Linear", note: "Issue tracking" },
  { name: "Notion", note: "Docs & specs" },
  { name: "Slack", note: "Team comms" },
  { name: "Vercel", note: "Deploys" },
  { name: "Sentry", note: "Error tracking" },
]

function Tile({ name, note }: { name: string; note: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        padding: "11px 13px",
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "var(--surface)",
      }}
    >
      <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--fg)" }}>{name}</span>
      <span style={{ fontSize: 11, color: "var(--muted)" }}>{note}</span>
    </div>
  )
}

export function MarqueeWallDemo() {
  const items = React.useMemo(
    () => TOOLS.map((t) => <Tile key={t.name} name={t.name} note={t.note} />),
    [],
  )

  return (
    <div className="demo-center" style={{ width: "100%" }}>
      <MarqueeWall items={items} columns={2} height={200} gap={10} speed={20} />
    </div>
  )
}

export default MarqueeWallDemo
