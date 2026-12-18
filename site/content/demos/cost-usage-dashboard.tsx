"use client"

import { CostUsageDashboard, type CostBreakdownItem } from "@/components/ui/cost-usage-dashboard"

const COST_ITEMS: CostBreakdownItem[] = [
  { id: "agents", label: "Core Agents", dimension: "team", spend7d: 310, spend30d: 1180, calls: 48200 },
  { id: "support", label: "Support Bot", dimension: "team", spend7d: 170, spend30d: 510, calls: 19400 },
  { id: "docs", label: "Docs Search", dimension: "team", spend7d: 58, spend30d: 162, calls: 8200 },
  { id: "sonnet", label: "Claude Sonnet", dimension: "model", spend7d: 340, spend30d: 1240, calls: 52100 },
  { id: "gpt", label: "GPT-4.1", dimension: "model", spend7d: 145, spend30d: 440, calls: 16200 },
  { id: "mini", label: "Gemini Flash", dimension: "model", spend7d: 53, spend30d: 172, calls: 7500 },
  { id: "maya", label: "maya@acme.dev", dimension: "user", spend7d: 265, spend30d: 960, calls: 31800 },
  { id: "devon", label: "devon@acme.dev", dimension: "user", spend7d: 185, spend30d: 610, calls: 26900 },
]

export function CostUsageDashboardDemo() {
  return (
    <div className="demo-center">
      <CostUsageDashboard items={COST_ITEMS} />
    </div>
  )
}

export default CostUsageDashboardDemo
