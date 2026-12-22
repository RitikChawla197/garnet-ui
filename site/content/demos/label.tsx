"use client"

import { Label } from "@/components/ui/label"

export function LabelDemo() {
  return (
    <div className="demo-center">
      {/* the group is centred; the labels inside stay left-aligned, which is
          how they would actually sit above their fields */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <Label htmlFor="d-email" required>Email address</Label>
        <Label htmlFor="d-co" hint="optional">Company</Label>
        <Label htmlFor="d-vat" required hint="EU customers only">VAT number</Label>
      </div>
    </div>
  )
}

export default LabelDemo
