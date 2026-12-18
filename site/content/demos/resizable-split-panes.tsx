"use client"

import { ResizableSplitPanes } from "@/components/ui/resizable-split-panes"

export function ResizableSplitPanesDemo() {
  return (
    <div className="demo-center">
      <ResizableSplitPanes defaultSplit={44} />
    </div>
  )
}

export default ResizableSplitPanesDemo
