"use client"

import * as React from "react"
import "./logo-wall.css"
import { motion, useReducedMotion } from "motion/react"

export interface LogoWallItem {
  id: string
  name: string
  note?: string
  mark?: React.ReactNode
}

export interface LogoWallProps {
  heading?: string
  items?: LogoWallItem[]
  columns?: 3 | 4
  className?: string
}

const DEFAULT_LOGOS: LogoWallItem[] = [
  { id: "linear", name: "Linear", note: "4.2k agents" },
  { id: "dropbox", name: "Dropbox", note: "99.98% SLA" },
  { id: "zapier", name: "Zapier", note: "18M tasks/mo" },
  { id: "rippling", name: "Rippling", note: "SOC 2 Ops" },
  { id: "descript", name: "Descript", note: "Realtime QA" },
  { id: "attentive", name: "Attentive", note: "3.1x velocity" },
  { id: "splunk", name: "Splunk", note: "Log triage" },
  { id: "hopin", name: "Hopin", note: "Support AI" },
]

function GeometricGlyph({ index }: { index: number }) {
  switch (index % 4) {
    case 0:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4.5 11.5 11.5 4.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )
    case 1:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="4.5" height="4.5" rx="1" fill="currentColor" />
          <rect x="8.5" y="8.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
          <rect x="8.5" y="3" width="4.5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      )
    case 2:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 2.2 13 8l-5 5.8L3 8l5-5.8Z" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      )
    default:
      return (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3.5 10.5 8 3.5l4.5 7H3.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

const INSTANT = { duration: 0 } as const
const HERO_SPRING = { type: "spring", stiffness: 300, damping: 24 } as const

/**
 * Logo Wall — Monochrome customer proof grid with staggered blur-to-focus reveal
 * and hover luminance inspection across tiles.
 */
export function LogoWall({
  heading = "Companies building on Solaris",
  items = DEFAULT_LOGOS,
  columns = 4,
  className = "",
}: LogoWallProps) {
  const reduced = Boolean(useReducedMotion())
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)

  const activeNote = items.find((i) => i.id === hoveredId)?.note

  return (
    <section className={`rg-lwg ${className}`.trim()} aria-label={heading}>
      <div className="rg-lwg__head">
        <span className="rg-lwg__eyebrow">{heading}</span>
        <span className="rg-lwg__meta">{activeNote ?? `${items.length} teams`}</span>
      </div>

      <div
        className="rg-lwg__grid"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.map((item, idx) => {
          const isHovered = hoveredId === item.id
          const dimmed = hoveredId !== null && !isHovered
          return (
            <motion.div
              key={item.id}
              className="rg-lwg__tile"
              data-active={isHovered ? "on" : undefined}
              data-dim={dimmed ? "on" : undefined}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              initial={reduced ? false : { opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={reduced ? INSTANT : { ...HERO_SPRING, delay: Math.min(idx * 0.03, 0.18) }}
            >
              <span className="rg-lwg__mark">{item.mark ?? <GeometricGlyph index={idx} />}</span>
              <span className="rg-lwg__name">{item.name}</span>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

export default LogoWall
