"use client"

import { InteractiveHeroShowcase } from "@/components/ui/interactive-hero-showcase"

export function InteractiveHeroShowcaseDemo() {
  return (
    <div className="demo-center">
      <InteractiveHeroShowcase
        tabs={[
          { id: "prompt", label: "Prompt", headline: "Ship AI interfaces faster", command: "npx shadcn add garnet-ui/tool-call", metric: "0 deps" },
          { id: "preview", label: "Preview", headline: "Dark & light out of box", command: "tsc -p site/tsconfig.json --noEmit", metric: "104 items" },
          { id: "deploy", label: "Deploy", headline: "Own every line of TSX", command: "components/ui/morphing-dialog.tsx", metric: "MIT" },
        ]}
      />
    </div>
  )
}

export default InteractiveHeroShowcaseDemo
