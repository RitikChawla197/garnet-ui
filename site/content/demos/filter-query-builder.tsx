"use client"

import * as React from "react"
import { FilterBuilder, type Filter, type FilterField } from "@/components/ui/filter-query-builder"

const FIELDS: FilterField[] = [
  { id: "status", label: "Status", type: "enum", options: ["open", "triaged", "closed"] },
  { id: "title", label: "Title", type: "string" },
  { id: "priority", label: "Priority", type: "enum", options: ["low", "med", "high"] },
  { id: "age", label: "Age (days)", type: "number" },
  { id: "assigned", label: "Assigned", type: "boolean" },
]

export function FilterQueryBuilderDemo() {
  const [filters, setFilters] = React.useState<Filter[]>([
    { id: "seed1", field: "status", operator: "is", value: "open" },
    { id: "seed2", field: "priority", operator: "is_not", value: "low" },
  ])

  return (
    <div className="demo-center">
      <FilterBuilder fields={FIELDS} value={filters} onChange={setFilters} />
    </div>
  )
}

export default FilterQueryBuilderDemo
