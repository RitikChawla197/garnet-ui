"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { DataGrid } from "@/components/ui/data-grid"

const GRID_REGIONS = ["North America", "Europe", "APAC"]

const GRID_TIERS = ["Pro", "Team", "Enterprise"]

const GRID_MODELS = ["claude-sonnet", "gpt-4.1", "gemini-2.5"]

const GRID_ROWS = Array.from({ length: 1000 }, (_, i) => ({
  id: `run_${String(i + 1).padStart(4, "0")}`,
  region: GRID_REGIONS[i % GRID_REGIONS.length],
  tier: GRID_TIERS[(i * 7) % GRID_TIERS.length],
  model: GRID_MODELS[(i * 3) % GRID_MODELS.length],
  tokens: 180 + ((i * 137) % 1400),
}))

export function DataGridDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <DataGrid
        rows={GRID_ROWS}
        groupBy="region"
        pivotBy="tier"
        metricKey="tokens"
        height={full ? 380 : 138}
        columns={[
          { key: "id", label: "Run ID", width: 102 },
          { key: "region", label: "Region", width: 148 },
          { key: "tier", label: "Tier", width: 110 },
          { key: "tokens", label: "Tokens", width: 110, align: "right" },
        ]}
      />
    </div>
  )
}

export default DataGridDemo
