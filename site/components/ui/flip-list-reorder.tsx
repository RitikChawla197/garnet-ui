"use client"

import * as React from "react"
import "./flip-list-reorder.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export type FlipSortKey = "score" | "latency" | "name"

export interface FlipRowItem {
  id: string
  label: string
  group: string
  score: number
  latencyMs: number
  status?: "healthy" | "degraded" | "idle"
}

export interface FlipListReorderProps {
  items: FlipRowItem[]
  defaultSort?: FlipSortKey
  showControls?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", duration: 0.44, bounce: 0.14 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const

const SORT_LABELS: { key: FlipSortKey; label: string }[] = [
  { key: "score", label: "Score" },
  { key: "latency", label: "Latency" },
  { key: "name", label: "Name" },
]

/**
 * FLIP List Reorder — Smoothly glides rows to new positions when sorted or
 * filtered, using Motion layout transforms and a pointer-tracked row highlight.
 */
export function FlipListReorder({
  items,
  defaultSort = "score",
  showControls = true,
  className = "",
}: FlipListReorderProps) {
  const reduced = Boolean(useReducedMotion())
  const instanceId = React.useId()
  const [sortKey, setSortKey] = React.useState<FlipSortKey>(defaultSort)
  const [group, setGroup] = React.useState<string>("All")
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)

  const groups = React.useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.group)))],
    [items],
  )

  const sortedItems = React.useMemo(() => {
    const filtered = group === "All" ? items : items.filter((item) => item.group === group)
    return [...filtered].sort((a, b) => {
      if (sortKey === "score") return b.score - a.score
      if (sortKey === "latency") return a.latencyMs - b.latencyMs
      return a.label.localeCompare(b.label)
    })
  }, [items, group, sortKey])

  const layoutTransition = reduced ? INSTANT : SWAP_SPRING
  const trackTransition = reduced ? INSTANT : TRACK_SPRING

  return (
    <LayoutGroup id={`rg-flp-${instanceId}`}>
      <div className={`rg-flp ${className}`}>
        {showControls ? (
          <div className="rg-flp__toolbar">
            <div className="rg-flp__seg" role="tablist" aria-label="Sort rows">
              {SORT_LABELS.map((opt) => {
                const active = sortKey === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className="rg-flp__tab"
                    data-active={active ? "on" : undefined}
                    onClick={() => setSortKey(opt.key)}
                  >
                    {active ? (
                      <motion.span
                        layoutId={`${instanceId}-sort-pill`}
                        transition={trackTransition}
                        className="rg-flp__tab-bg"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="rg-flp__tab-label">{opt.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="rg-flp__filters" role="group" aria-label="Filter group">
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={group === g}
                  className="rg-flp__chip"
                  data-active={group === g ? "on" : undefined}
                  onClick={() => setGroup(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div
          className="rg-flp__list"
          onMouseLeave={() => setHoveredId(null)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {sortedItems.map((item, idx) => {
              const isHovered = hoveredId === item.id
              return (
                <motion.div
                  key={item.id}
                  layout={reduced ? false : "position"}
                  transition={layoutTransition}
                  initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                  className="rg-flp__row"
                  onMouseEnter={() => setHoveredId(item.id)}
                >
                  {isHovered ? (
                    <motion.span
                      layoutId={`${instanceId}-row-hl`}
                      transition={trackTransition}
                      className="rg-flp__row-hl"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="rg-flp__left">
                    <span className="rg-flp__rank">{idx + 1}</span>
                    <span
                      className="rg-flp__dot"
                      data-status={item.status ?? "healthy"}
                      aria-hidden="true"
                    />
                    <span className="rg-flp__name">{item.label}</span>
                    <span className="rg-flp__group">{item.group}</span>
                  </div>
                  <div className="rg-flp__right">
                    <span className="rg-flp__stat">{item.latencyMs}ms</span>
                    <span className="rg-flp__score">{item.score.toFixed(1)}</span>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  )
}

export default FlipListReorder
