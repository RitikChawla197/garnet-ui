"use client"

import * as React from "react"
import { StepperProgress, type StepperStep } from "@/components/ui/stepper-progress"

export function StepperProgressDemo() {
  const [hasError, setHasError] = React.useState(true)
  const steps: StepperStep[] = hasError
    ? [
        { id: "build", label: "Build", caption: "Passed", status: "done" },
        { id: "verify", label: "Verify", caption: "Timeout", status: "error", errorDetail: "Webhook timed out after 3000ms." },
        { id: "deploy", label: "Deploy", caption: "Queued", status: "pending" },
      ]
    : [
        { id: "build", label: "Build", caption: "Passed", status: "done" },
        { id: "verify", label: "Verify", caption: "Passed", status: "done" },
        { id: "deploy", label: "Deploy", caption: "Rolling out", status: "active" },
      ]

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <StepperProgress steps={steps} onRetryStep={() => setHasError(false)} />
      {!hasError && (
        <button type="button" className="ctl" onClick={() => setHasError(true)}>
          Simulate error branch
        </button>
      )}
    </div>
  )
}

export default StepperProgressDemo
