"use client"

import * as React from "react"
import { Pagination } from "@/components/ui/pagination"

export function PaginationDemo() {
  const [page, setPage] = React.useState(1)
  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
        <Pagination page={page} pageCount={48} onPageChange={setPage} />
        <p style={{ margin: 0, fontSize: 11, opacity: 0.45 }}>
          Page {page} of 48 — the row keeps its width as you move.
        </p>
      </div>
    </div>
  )
}

export default PaginationDemo
