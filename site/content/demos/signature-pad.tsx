"use client"

import * as React from "react"
import { SignaturePad, type SignatureValue } from "@/components/ui/signature-pad"

export function SignaturePadDemo() {
  const [, setV] = React.useState<SignatureValue | null>(null)
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 360 }}>
        <SignaturePad onChange={setV} height={150} label="Sign to accept" />
      </div>
    </div>
  )
}

export default SignaturePadDemo
