"use client"

import * as React from "react"
import { MaskedInput } from "@/components/ui/masked-input"

export function MaskedInputDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 230 }}>
        <MaskedInput mask="####-####-####-####" label="Account" />
        <MaskedInput mask="AA## AAA" label="Reg plate" placeholderChar="•" />
        <MaskedInput mask="##/##/####" label="Date" />
      </div>
    </div>
  )
}

export default MaskedInputDemo
