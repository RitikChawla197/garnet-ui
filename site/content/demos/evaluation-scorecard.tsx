"use client"

import { EvaluationScorecard } from "@/components/ui/evaluation-scorecard"

export function EvaluationScorecardDemo() {
  return (
    <div className="demo-center">
      <EvaluationScorecard
        defaultVersionId="v1-4"
        criteria={[
          { id: "ground", label: "Groundedness", weight: 40 },
          { id: "concise", label: "Conciseness", weight: 30 },
          { id: "safety", label: "Policy Safe", weight: 30 },
        ]}
        versions={[
          { id: "v1-3", label: "v1.3", scores: { ground: 4, concise: 3, safety: 4 } },
          { id: "v1-4", label: "v1.4", scores: { ground: 5, concise: 4, safety: 5 } },
        ]}
      />
    </div>
  )
}

export default EvaluationScorecardDemo
