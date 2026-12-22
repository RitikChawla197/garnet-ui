"use client"

import * as React from "react"
import { PhoneInput, type PhoneValue } from "@/components/ui/phone-input"

export function PhoneInputDemo() {
  const [, setV] = React.useState<PhoneValue | null>(null)
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 320 }}>
        <PhoneInput defaultCountry="IN" onChange={setV} />
      </div>
    </div>
  )
}

export default PhoneInputDemo
