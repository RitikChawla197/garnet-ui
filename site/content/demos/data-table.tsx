"use client"

import * as React from "react"
import { DataTable, type Column } from "@/components/ui/data-table"

interface Row { id: string; name: string; team: string; commits: number; status: string }

const ROWS: Row[] = [
  { id: "1", name: "billing-api", team: "Platform", commits: 482, status: "Healthy" },
  { id: "2", name: "web-app", team: "Web", commits: 1294, status: "Healthy" },
  { id: "3", name: "identity", team: "Platform", commits: 203, status: "Degraded" },
  { id: "4", name: "mobile-ios", team: "Mobile", commits: 877, status: "Healthy" },
  { id: "5", name: "data-pipeline", team: "Data", commits: 65, status: "Failing" },
  { id: "6", name: "design-tokens", team: "Design", commits: 311, status: "Healthy" },
  { id: "7", name: "search-index", team: "Data", commits: 540, status: "Degraded" },
  { id: "8", name: "edge-proxy", team: "Platform", commits: 128, status: "Healthy" },
]

const COLUMNS: Column<Row>[] = [
  { key: "name", header: "Service", width: 150, sortable: true },
  { key: "team", header: "Team", width: 110, sortable: true },
  { key: "commits", header: "Commits", width: 100, sortable: true, align: "right" },
  {
    key: "status",
    header: "Status",
    width: 110,
    sortable: true,
    render: (r) => (
      <span style={{ color: r.status === "Healthy" ? "#34d399" : r.status === "Degraded" ? "#f5b301" : "#f87171" }}>
        {r.status}
      </span>
    ),
  },
]

export function DataTableDemo() {
  const [sel, setSel] = React.useState<string[]>([])
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 440 }}>
        <DataTable
          columns={COLUMNS}
          rows={ROWS}
          rowKey={(r) => r.id}
          selectable
          selected={sel}
          onSelectionChange={setSel}
          height={230}
          aria-label="Services"
        />
      </div>
    </div>
  )
}

export default DataTableDemo
