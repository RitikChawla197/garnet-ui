"use client"

import { CodeComparisonSlider } from "@/components/ui/code-comparison-slider"

export function CodeComparisonSliderDemo() {
  return (
    <div className="demo-center">
      <CodeComparisonSlider
        beforeTitle="Before"
        afterTitle="After"
        beforeCode={`async function run(q: string) {\n  const r = await fetch("/api?q=" + q)\n  return r.json()\n}`}
        afterCode={`async function run(q: string) {\n  const r = await safeFetch("/api", { q })\n  return TraceSchema.parse(await r.json())\n}`}
      />
    </div>
  )
}

export default CodeComparisonSliderDemo
