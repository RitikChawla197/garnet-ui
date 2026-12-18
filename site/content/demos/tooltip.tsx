"use client"

import { Tooltip } from "@/components/ui/tooltip"

export function TooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Tooltip content="Accent color" side="top">
          <button type="button" className="ctl">Hover top</button>
        </Tooltip>
        <Tooltip content="Quick search" shortcut="Ctrl+K" side="bottom">
          <button type="button" className="ctl">With shortcut</button>
        </Tooltip>
      </div>
    </div>
  )
}

export default TooltipDemo
