"use client"

import * as React from "react"
import "./timeline-section.css"

export interface TimelineEntry {
  /** Machine-readable: YYYY, YYYY-MM or YYYY-MM-DD. */
  date: string
  /** What the reader sees. Defaults to `date`. */
  label?: string
  title: string
  body?: string
  state?: "done" | "current" | "planned"
}

export interface TimelineSectionProps {
  entries?: TimelineEntry[]
  title?: string
  intro?: string
  className?: string
}

const ENTRIES: TimelineEntry[] = [
  { date: "2026-03", label: "March 2026", title: "First thirty components", body: "Inputs, overlays and the awkward ones nobody ships: OTP, masked input, scrub.", state: "done" },
  { date: "2026-07", label: "July 2026", title: "Templates", body: "Whole pages, not just sections — so the components get used the way they will be used.", state: "done" },
  { date: "2026-11", label: "November 2026", title: "Blocks and charts", body: "The missing middle, and charts that read without seeing.", state: "done" },
  { date: "2026-12", label: "December 2026", title: "Utils and hooks", body: "The pure code the components were hiding, with tests.", state: "current" },
  { date: "2027", label: "2027", title: "Still free", body: "No pro tier, no premium bundle, no licence key.", state: "planned" },
]

export function TimelineSection({
  entries = ENTRIES,
  title = "How it got here",
  intro,
  className,
}: TimelineSectionProps) {
  return (
    <section className={["rg-tml", className].filter(Boolean).join(" ")}>
      <header className="rg-tml__head">
        <h2>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </header>

      {/* An ordered list, because the order is the content. */}
      <ol className="rg-tml__list">
        {entries.map((e) => (
          <li key={e.date + e.title} className="rg-tml__item" data-state={e.state ?? "done"}>
            {/* dateTime makes the date machine-readable. A string like
                "March 2026" means nothing to anything parsing the page. */}
            <time className="rg-tml__date" dateTime={e.date}>
              {e.label ?? e.date}
            </time>
            <span className="rg-tml__dot" aria-hidden="true" />
            <div className="rg-tml__body">
              <h3>
                {e.title}
                {e.state === "current" ? <em className="rg-tml__now">now</em> : null}
              </h3>
              {e.body ? <p>{e.body}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
