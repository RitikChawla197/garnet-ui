"use client"

import { SwipeableCardDeck } from "@/components/ui/swipeable-card-deck"

export function SwipeableCardDeckDemo() {
  return (
    <div className="demo-center">
      <SwipeableCardDeck
        cards={[
          { id: "d1", tag: "Prompt", title: "Enforce JSON schema", detail: "Reject malformed tool payloads automatically." },
          { id: "d2", tag: "Cache", title: "Semantic lookup", detail: "Reuse verified embeddings under 15ms." },
          { id: "d3", tag: "Audit", title: "Mask PII tokens", detail: "Scrub emails and tax IDs before dispatch." },
        ]}
      />
    </div>
  )
}

export default SwipeableCardDeckDemo
