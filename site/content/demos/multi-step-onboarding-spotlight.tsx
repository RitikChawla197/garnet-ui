"use client"

import { MultiStepOnboardingSpotlight } from "@/components/ui/multi-step-onboarding-spotlight"

export function MultiStepOnboardingSpotlightDemo() {
  return (
    <div className="demo-center">
      <MultiStepOnboardingSpotlight
        steps={[
          {
            id: "s1",
            targetLabel: "Search",
            title: "Command Palette",
            description: "Jump across all 96 components instantly with Ctrl+K.",
          },
          {
            id: "s2",
            targetLabel: "Verify",
            title: "Live Stage",
            description: "Inspect dark and light tokens directly in the canvas.",
          },
          {
            id: "s3",
            targetLabel: "Ship",
            title: "Own the Code",
            description: "Install straight into components/ui via shadcn CLI.",
          },
        ]}
      />
    </div>
  )
}

export default MultiStepOnboardingSpotlightDemo
