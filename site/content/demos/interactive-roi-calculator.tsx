"use client"

import * as React from "react"
import { InteractiveRoiCalculator, type RoiInput, type RoiOutput } from "@/components/ui/interactive-roi-calculator"

const INPUTS: RoiInput[] = [
  { id: "seats", label: "Seats", min: 1, max: 200, value: 24, hint: "People on the plan" },
  { id: "hours", label: "Hours saved per person each week", min: 0, max: 20, step: 0.5, value: 3.5, unit: "hrs" },
  { id: "rate", label: "Loaded hourly cost", min: 20, max: 200, step: 5, value: 65, prefix: "$" },
]

const PRICE_PER_SEAT = 24

function compute(v: Record<string, number>): RoiOutput[] {
  const annualSaving = v.seats * v.hours * v.rate * 46
  const annualCost = v.seats * PRICE_PER_SEAT * 12
  const net = annualSaving - annualCost
  const multiple = annualCost > 0 ? annualSaving / annualCost : 0
  const paybackDays = annualSaving > 0 ? (annualCost / annualSaving) * 365 : 0

  const money = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${Math.round(n / 1000)}k`

  return [
    { label: "Net annual return", value: money(net), emphasis: true, hint: `${multiple.toFixed(1)}x the licence cost` },
    { label: "Hours recovered", value: `${Math.round(v.seats * v.hours * 46).toLocaleString("en-US")}`, hint: "per year" },
    { label: "Licence cost", value: money(annualCost), hint: `${v.seats} × $${PRICE_PER_SEAT}/mo` },
    {
      label: "Payback",
      value: paybackDays < 1 ? "<1 day" : `${Math.round(paybackDays)} days`,
      tone: paybackDays <= 60 ? "positive" : "default",
    },
  ]
}

export function InteractiveRoiCalculatorDemo() {
  return (
    <div className="demo-center">
      <InteractiveRoiCalculator
        inputs={INPUTS}
        compute={compute}
        title="Estimate your return"
        note="Assumes 46 working weeks. Your own numbers belong in the compute function — no library should guess them."
      />
    </div>
  )
}

export default InteractiveRoiCalculatorDemo
