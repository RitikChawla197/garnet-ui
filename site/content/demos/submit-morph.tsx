"use client"

import * as React from "react"
import { SubmitMorph, type SubmitStatus } from "@/components/ui/submit-morph"

export function SubmitDemo() {
  const [status, setStatus] = React.useState<SubmitStatus>("idle")
  const a = React.useRef<number | undefined>(undefined)
  const b = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
  }, [])

  const run = React.useCallback((outcome: SubmitStatus) => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
    setStatus("loading")
    a.current = window.setTimeout(() => {
      setStatus(outcome)
      b.current = window.setTimeout(() => setStatus("idle"), 1900)
    }, 1250)
  }, [])

  return (
    <div className="demo-center">
      <SubmitMorph status={status} successLabel="Saved" onClick={() => run("success")}>
        Save changes
      </SubmitMorph>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => run("success")}>Succeed</button>
        <button className="ctl" onClick={() => run("error")}>Fail</button>
      </div>
    </div>
  )
}

export default SubmitDemo
