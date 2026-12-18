"use client"

import { Accordion } from "@/components/ui/accordion"

export function AccordionDemo() {
  return (
    <div className="demo-center">
      <Accordion
        defaultOpenIds={["a1"]}
        items={[
          {
            id: "a1",
            title: "Zero external UI primitives",
            subtitle: "motion/react only",
            content: "Every component ships as one TSX and CSS pair without third-party wrappers.",
          },
          {
            id: "a2",
            title: "Dark & light obsidian tokens",
            subtitle: "Auto theme",
            content: "Scoped custom properties inherit the active workspace accent automatically.",
          },
          {
            id: "a3",
            title: "TypeScript & JSX ready",
            subtitle: "Instant convert",
            content: "Copy any component directly in TSX or plain JSX with zero syntax lock-in.",
          },
        ]}
      />
    </div>
  )
}

export default AccordionDemo
