"use client"

import { CitedText } from "@/components/ui/citation"

export function CitationDemo() {
  return (
    <div className="demo-center">
      <CitedText
        text="A component library on shadcn is a registry manifest, not a package[1]. Any public GitHub repo becomes installable the moment a valid registry.json lands at its root[2]."
        sources={[
          { title: "Registry", url: "https://ui.shadcn.com/docs/registry",
            snippet: "Run your own code registry to distribute components." },
          { title: "GitHub Registries", url: "https://ui.shadcn.com/docs/registry/github",
            snippet: "Add registry.json to the repo root. No server required." },
        ]}
      />
    </div>
  )
}

export default CitationDemo
