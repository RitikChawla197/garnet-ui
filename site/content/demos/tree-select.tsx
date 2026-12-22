"use client"

import * as React from "react"
import { TreeSelect, type TreeNode } from "@/components/ui/tree-select"

const NODES: TreeNode[] = [
  {
    id: "eng",
    label: "Engineering",
    children: [
      { id: "platform", label: "Platform", children: [
        { id: "billing", label: "Billing" },
        { id: "identity", label: "Identity" },
      ] },
      { id: "web", label: "Web" },
      { id: "mobile", label: "Mobile" },
    ],
  },
  {
    id: "design",
    label: "Design",
    children: [
      { id: "product", label: "Product design" },
      { id: "brand", label: "Brand" },
    ],
  },
  { id: "research", label: "Research" },
]

export function TreeSelectDemo() {
  const [v, setV] = React.useState<string[]>(["billing"])
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 290 }}>
        <TreeSelect nodes={NODES} value={v} onChange={setV} aria-label="Teams" />
      </div>
    </div>
  )
}

export default TreeSelectDemo
