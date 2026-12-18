"use client"

import * as React from "react"
import { CronBuilder } from "@/components/ui/cron-schedule-builder"

export function CronScheduleBuilderDemo() {
  const [cron, setCron] = React.useState("30 8 * * 1-5")
  return (
    <div className="demo-center">
      <CronBuilder value={cron} onChange={setCron} />
    </div>
  )
}

export default CronScheduleBuilderDemo
