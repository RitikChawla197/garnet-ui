"use client"

import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxDemo() {
  const [a, setA] = React.useState(true)
  const [b, setB] = React.useState(false)
  const all = a && b
  const some = (a || b) && !all

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 13, alignItems: "flex-start" }}>
        <Checkbox
          checked={all}
          indeterminate={some}
          onCheckedChange={(v) => { setA(v); setB(v) }}
          label="Notify me about everything"
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 11, paddingLeft: 28 }}>
          <Checkbox checked={a} onCheckedChange={setA} label="Order updates" description="Shipping and delivery" />
          <Checkbox checked={b} onCheckedChange={setB} label="Product news" description="Roughly monthly" />
        </div>
        <Checkbox disabled label="Partner offers" description="Unavailable in your region" />
      </div>
    </div>
  )
}

export default CheckboxDemo
