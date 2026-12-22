"use client"

import * as React from "react"
import { AddressForm, type AddressValue } from "@/components/ui/address-form"

export function AddressFormDemo() {
  const [addr, setAddr] = React.useState<AddressValue>({
    name: "",
    line1: "",
    line2: "",
    city: "",
    region: "",
    postal: "",
    country: "US",
  })

  return (
    <div className="demo-center">
      <AddressForm value={addr} onChange={setAddr} />
    </div>
  )
}

export default AddressFormDemo
