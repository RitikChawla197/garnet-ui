"use client"

import * as React from "react"
import { ScrollspyToc } from "@/components/ui/scrollspy-toc"

const SECTIONS = [
  { id: "rg-demo-intro", t: "Introduction", l: 2 },
  { id: "rg-demo-install", t: "Installation", l: 2 },
  { id: "rg-demo-npm", t: "With npm", l: 3 },
  { id: "rg-demo-pnpm", t: "With pnpm", l: 3 },
  { id: "rg-demo-usage", t: "Usage", l: 2 },
  { id: "rg-demo-api", t: "API reference", l: 2 },
]

export function ScrollspyTocDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", gap: 20, width: "100%", maxWidth: 470, alignItems: "flex-start" }}>
        <div
          id="rg-toc-demo-root"
          style={{ flex: "1 1 auto", minWidth: 0, maxHeight: 230, overflow: "auto", paddingRight: 10, fontSize: 12.5, lineHeight: 1.6 }}
        >
          {SECTIONS.map((s) =>
            React.createElement(
              React.Fragment,
              { key: s.id },
              React.createElement(`h${s.l}`, { id: s.id, style: { fontSize: s.l === 2 ? 15 : 13, margin: "14px 0 6px" } }, s.t),
              <p style={{ margin: 0, opacity: 0.55 }}>
                Body copy for {s.t.toLowerCase()}. Scroll the panel and watch the marker travel.
              </p>,
            ),
          )}
        </div>
        <ScrollspyToc rootId="rg-toc-demo-root" offset={10} />
      </div>
    </div>
  )
}

export default ScrollspyTocDemo
