"use client"

import { DragToReorderList } from "@/components/ui/drag-to-reorder-list"

export function DragToReorderListDemo() {
  return (
    <div className="demo-center">
      <DragToReorderList
        items={[
          { id: "r1", label: "Semantic prompt cache", meta: "12ms" },
          { id: "r2", label: "Hybrid vector lookup", meta: "44ms" },
          { id: "r3", label: "Policy PII guardrail", meta: "8ms" },
        ]}
      />
    </div>
  )
}

export default DragToReorderListDemo
