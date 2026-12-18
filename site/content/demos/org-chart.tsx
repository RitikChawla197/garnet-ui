"use client"

import { OrgChart } from "@/components/ui/org-chart"

export function OrgChartDemo() {
  return (
    <div className="demo-center">
      <OrgChart
        root={{
          id: "ceo",
          name: "R. Patel",
          role: "CEO",
          department: "Executive",
          status: "online",
          children: [
            {
              id: "eng",
              name: "M. Lin",
              role: "VP Engineering",
              department: "Platform",
              status: "online",
              children: [
                { id: "sec", name: "D. Kim", role: "Security Lead", department: "Security", status: "busy" },
              ],
            },
            {
              id: "des",
              name: "S. Takahashi",
              role: "VP Design",
              department: "Product",
              status: "online",
              children: [
                { id: "sys", name: "E. Costa", role: "Design Systems", department: "Product", status: "away" },
              ],
            },
          ],
        }}
      />
    </div>
  )
}

export default OrgChartDemo
