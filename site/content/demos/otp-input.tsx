"use client"

import * as React from "react"
import { OtpInput, type OtpStatus } from "@/components/ui/otp-input"

export function OtpDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<OtpStatus>("idle")
  const t = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(t.current), [])

  const verify = React.useCallback((entered: string) => {
    window.clearTimeout(t.current)
    setStatus("verifying")
    t.current = window.setTimeout(
      () => setStatus(entered === "424242" ? "error" : "success"),
      900,
    )
  }, [])

  const reset = () => {
    window.clearTimeout(t.current)
    setCode("")
    setStatus("idle")
  }

  return (
    <div className="demo-center">
      <OtpInput
        value={code}
        status={status}
        onChange={(v) => {
          setCode(v)
          if (status === "error") setStatus("idle")
        }}
        onComplete={verify}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => { setCode("318204"); verify("318204") }}>
          Paste a code
        </button>
        <button className="ctl" onClick={() => { setCode("424242"); verify("424242") }}>
          Wrong code
        </button>
        <button className="ctl" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}

export default OtpDemo
