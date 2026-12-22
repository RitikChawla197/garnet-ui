"use client"

import * as React from "react"
import { CurrencyInput } from "@/components/ui/currency-input"

export function CurrencyInputDemo() {
  const [usd, setUsd] = React.useState<number | null>(1250.5)
  const [inr, setInr] = React.useState<number | null>(98000)
  const [eur, setEur] = React.useState<number | null>(420)

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 210 }}>
        <CurrencyInput value={usd} onChange={setUsd} currency="USD" locale="en-US" max={5000} />
        <CurrencyInput value={inr} onChange={setInr} currency="INR" locale="en-IN" />
        <CurrencyInput value={eur} onChange={setEur} currency="EUR" locale="de-DE" />
      </div>
    </div>
  )
}

export default CurrencyInputDemo
