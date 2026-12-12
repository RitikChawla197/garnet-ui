"use client"

import * as React from "react"
import Link from "next/link"
import { DemoSlot } from "@/components/DemoSlot"
import { ENTRIES, GITHUB } from "@/content/catalogue"

/** Size each component gets on the home grid. Biggest goes to the best demo. */
const SIZE: Record<string, "feature" | "tall" | "wide" | "small"> = {
  "diff-proposal": "feature",
  "agent-timeline": "tall",
  "tool-call": "wide",
  "token-meter": "small",
  "reasoning-stream": "wide",
  citation: "small",
}

const ORDER = ["diff-proposal", "agent-timeline", "tool-call", "token-meter", "reasoning-stream", "citation"]

export function HomeBento() {
  const entries = ORDER.map((s) => ENTRIES.find((e) => e.slug === s)!).filter(Boolean)
  const [replayCount, setReplayCount] = React.useState<Record<string, number>>({})
  const lastHoverRef = React.useRef<Record<string, number>>({})

  const replayCard = (slug: string) => {
    const now = Date.now()
    if (now - (lastHoverRef.current[slug] ?? 0) < 400) return
    lastHoverRef.current[slug] = now
    setReplayCount((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }))
  }

  return (
    <div className="bento">
      {entries.map((e) => (
        <div
          key={e.slug}
          className={`bento__card bento__card--${SIZE[e.slug] ?? "small"}`}
          onMouseEnter={() => replayCard(e.slug)}
        >
          <div className="bento__stage">
            <div className="bento__fit">
              <DemoSlot key={`${e.slug}-${replayCount[e.slug] ?? 0}`} slug={e.slug} />
            </div>
          </div>
          <Link href={`/components/${e.slug}`} className="bento__meta">
            <div className="bento__head">
              <h3>{e.title}</h3>
              <span className="bento__arrow" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                </svg>
              </span>
            </div>
            <code>{GITHUB}/{e.slug}</code>
          </Link>
        </div>
      ))}
    </div>
  )
}
