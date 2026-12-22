"use client"

import * as React from "react"
import { TransferList, type TransferItem } from "@/components/ui/transfer-list"

const ITEMS: TransferItem[] = [
  { id: "read", label: "Read repository", meta: "core" },
  { id: "write", label: "Write repository" },
  { id: "issues", label: "Manage issues" },
  { id: "prs", label: "Review pull requests" },
  { id: "deploy", label: "Deploy to staging" },
  { id: "prod", label: "Deploy to production", meta: "risky" },
  { id: "secrets", label: "Read secrets", disabled: true },
  { id: "billing", label: "View billing" },
]

export function TransferListDemo() {
  const [v, setV] = React.useState<string[]>(["read", "issues"])
  return (
    <div className="demo-center">
      <TransferList
        items={ITEMS}
        value={v}
        onChange={setV}
        titles={["All permissions", "Granted"]}
        height={170}
      />
    </div>
  )
}

export default TransferListDemo
