"use client"

import { LiquidTooltip } from "@/components/ui/liquid-tooltip"

export function LiquidTooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <LiquidTooltip text="Glides & tilts with cursor" shortcut="⌘D" placement="top">
          <button type="button" className="ctl" style={{ padding: "8px 18px" }}>
            Sweep across me
          </button>
        </LiquidTooltip>
        <LiquidTooltip text="Auto-flips at viewport edges" placement="bottom">
          <button type="button" className="ctl" style={{ padding: "8px 16px" }}>
            Bottom side
          </button>
        </LiquidTooltip>
      </div>
    </div>
  )
}

export default LiquidTooltipDemo
