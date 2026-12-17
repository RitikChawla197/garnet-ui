"use client"

import * as React from "react"
import "./masonry-reflow.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type MasonryCategory = "all" | "motion" | "ai"

export interface MasonryTile {
  id: string
  title: string
  category: Exclude<MasonryCategory, "all">
  height: number
}

export interface MasonryReflowProps {
  items?: MasonryTile[]
  className?: string
}

const DEFAULT_ITEMS: MasonryTile[] = [
  { id: "m1", title: "Spring", category: "motion", height: 56 },
  { id: "m2", title: "Stream", category: "ai", height: 40 },
  { id: "m3", title: "Orbit", category: "motion", height: 42 },
  { id: "m4", title: "Policy", category: "ai", height: 58 },
  { id: "m5", title: "Blur", category: "motion", height: 50 },
  { id: "m6", title: "Voice", category: "ai", height: 44 },
]

const LAYOUT_SPRING = { type: "spring", stiffness: 360, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Masonry Reflow — Minimal multi-column layout where tiles glide seamlessly
 * to updated positions when filtering categories.
 */
export function MasonryReflow({
  items = DEFAULT_ITEMS,
  className = "",
}: MasonryReflowProps) {
  const reduced = Boolean(useReducedMotion())
  const [filter, setFilter] = React.useState<MasonryCategory>("all")

  const visible = React.useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [filter, items],
  )

  return (
    <div className={`rg-mnr ${className}`.trim()}>
      <div className="rg-mnr__tabs" role="tablist" aria-label="Filter masonry grid">
        {(["all", "motion", "ai"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            className="rg-mnr__tab"
            data-active={filter === cat ? "on" : undefined}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="rg-mnr__cols">
        <AnimatePresence mode="popLayout">
          {visible.map((item) => (
            <motion.div
              key={item.id}
              layout={!reduced}
              initial={reduced ? undefined : { opacity: 0, scale: 0.9, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.9, filter: "blur(3px)" }}
              transition={reduced ? INSTANT : LAYOUT_SPRING}
              className="rg-mnr__card"
              style={{ height: item.height }}
            >
              <span className="rg-mnr__title">{item.title}</span>
              <span className="rg-mnr__cat">{item.category}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default MasonryReflow
