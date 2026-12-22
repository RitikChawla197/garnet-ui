"use client"

import * as React from "react"
import { Popover } from "@/components/ui/popover"

export function PopoverDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", maxWidth: 420 }}>
        <Popover trigger="Bottom" side="bottom" label="Bottom example">
          <strong>Collision aware</strong>
          <p style={{ margin: "4px 0 0", opacity: 0.7 }}>
            Flips to the other side when there is no room, then slides to stay on screen.
          </p>
        </Popover>
        <Popover trigger="Top" side="top" label="Top example">
          <strong>Arrow tracks the trigger</strong>
          <p style={{ margin: "4px 0 0", opacity: 0.7 }}>
            Even after the panel has been pushed sideways.
          </p>
        </Popover>
        <Popover trigger="Right" side="right" align="start" label="Right example">
          <strong>Escape closes</strong>
          <p style={{ margin: "4px 0 0", opacity: 0.7 }}>And returns focus to the trigger.</p>
        </Popover>
      </div>
    </div>
  )
}

export default PopoverDemo
