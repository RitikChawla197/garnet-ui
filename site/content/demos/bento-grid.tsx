"use client"

import { useCanvasFullscreen } from "@/components/PreviewContext"
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid"

export function BentoGridDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: full ? 960 : 400 }}>
        <BentoGrid columns={2}>
          <BentoCard
            colSpan={2}
            eyebrow="Zero primitives"
            title="Self-contained TSX & CSS"
            description="Single-file components with scoped custom tokens."
            index={0}
          />
          <BentoCard
            title="Motion safe"
            description="Respects reduced motion."
            index={1}
          />
          <BentoCard
            title="Browse all"
            href="/components"
            highlight
            index={2}
          />
        </BentoGrid>
      </div>
    </div>
  )
}

export default BentoGridDemo
