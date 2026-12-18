"use client"

import { PivotTable } from "@/components/ui/pivot-table"

export function PivotTableDemo() {
  return (
    <div className="demo-center">
      <PivotTable
        records={[
          { region: "US-East", team: "Platform", model: "Sonnet", spend: 420, runs: 910 },
          { region: "US-East", team: "Product", model: "Flash", spend: 140, runs: 1240 },
          { region: "EU-West", team: "Platform", model: "Sonnet", spend: 310, runs: 640 },
          { region: "EU-West", team: "Product", model: "Flash", spend: 95, runs: 820 },
        ]}
      />
    </div>
  )
}

export default PivotTableDemo
