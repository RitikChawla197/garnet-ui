"use client"

import { MorphingDialog } from "@/components/ui/morphing-dialog"

export function MorphingDialogDemo() {
  return (
    <div className="demo-center">
      <MorphingDialog
        badge="Sandbox"
        title="Deterministic Guardrail"
        subtitle="Click to morph into policy spec dialog"
        description="Validates tool arguments against strict JSON schemas before any side effect executes."
        specs={[
          { label: "Latency", value: "0.4ms" },
          { label: "Coverage", value: "100%" },
        ]}
      />
    </div>
  )
}

export default MorphingDialogDemo
