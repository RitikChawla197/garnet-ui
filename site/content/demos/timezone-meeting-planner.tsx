"use client"

import * as React from "react"
import { TimezonePlanner, type PlannerCity } from "@/components/ui/timezone-meeting-planner"

const CITIES: PlannerCity[] = [
  { id: "sf", name: "San Francisco", offset: -8 },
  { id: "ny", name: "New York", offset: -5 },
  { id: "ldn", name: "London", offset: 0 },
  { id: "ber", name: "Berlin", offset: 1 },
  { id: "blr", name: "Bengaluru", offset: 5.5 },
  { id: "syd", name: "Sydney", offset: 11 },
]

export function TimezoneMeetingPlannerDemo() {
  const [hour, setHour] = React.useState(14)
  return (
    <div className="demo-center">
      <TimezonePlanner cities={CITIES} value={hour} onChange={setHour} />
    </div>
  )
}

export default TimezoneMeetingPlannerDemo
