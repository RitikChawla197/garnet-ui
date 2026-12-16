"use client"

import * as React from "react"
import "./drag-to-reorder-list.css"
import { Reorder, useReducedMotion } from "motion/react"

export interface ReorderListItem {
  id: string
  label: string
  meta?: string
}

export interface DragToReorderListProps {
  items: ReorderListItem[]
  onReorder?: (items: ReorderListItem[]) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Drag-to-Reorder List — Pointer drag reordering paired with accessible
 * keyboard ArrowUp/ArrowDown controls and live screen-reader announcements.
 */
export function DragToReorderList({
  items,
  onReorder,
  className = "",
}: DragToReorderListProps) {
  const reduced = Boolean(useReducedMotion())
  const [list, setList] = React.useState<ReorderListItem[]>(items)
  const [announcement, setAnnouncement] = React.useState("")

  React.useEffect(() => {
    setList(items)
  }, [items])

  const commit = (next: ReorderListItem[]) => {
    setList(next)
    onReorder?.(next)
  }

  const moveIndex = (from: number, delta: number) => {
    const to = from + delta
    if (to < 0 || to >= list.length) return
    const next = [...list]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    commit(next)
    setAnnouncement(`Moved ${moved.label} to position ${to + 1} of ${next.length}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowUp") {
      e.preventDefault()
      moveIndex(idx, -1)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      moveIndex(idx, 1)
    }
  }

  return (
    <div className={`rg-drl ${className}`.trim()}>
      <span className="rg-drl__sr" aria-live="polite">
        {announcement}
      </span>

      <Reorder.Group
        axis="y"
        values={list}
        onReorder={commit}
        className="rg-drl__list"
        aria-label="Reorderable priority list"
      >
        {list.map((item, idx) => (
          <Reorder.Item
            key={item.id}
            value={item}
            className="rg-drl__row"
            tabIndex={0}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            whileDrag={
              reduced
                ? undefined
                : {
                    scale: 1.02,
                    boxShadow:
                      "inset 0 0 0 1px color-mix(in srgb, var(--drl-accent) 48%, rgba(255,255,255,0.14)), 0 16px 32px -12px rgba(0,0,0,0.75)",
                    zIndex: 5,
                  }
            }
            transition={reduced ? INSTANT : SWAP_SPRING}
          >
            <span className="rg-drl__grip" aria-hidden="true">
              <svg viewBox="0 0 12 14" width="11" height="13" fill="currentColor">
                <circle cx="3.5" cy="3" r="1.1" />
                <circle cx="8.5" cy="3" r="1.1" />
                <circle cx="3.5" cy="7" r="1.1" />
                <circle cx="8.5" cy="7" r="1.1" />
                <circle cx="3.5" cy="11" r="1.1" />
                <circle cx="8.5" cy="11" r="1.1" />
              </svg>
            </span>

            <span className="rg-drl__pos">{idx + 1}</span>
            <span className="rg-drl__label">{item.label}</span>
            {item.meta ? <span className="rg-drl__meta">{item.meta}</span> : null}

            <div className="rg-drl__actions">
              <button
                type="button"
                className="rg-drl__mv"
                aria-label={`Move ${item.label} up`}
                disabled={idx === 0}
                onClick={(e) => {
                  e.stopPropagation()
                  moveIndex(idx, -1)
                }}
              >
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 7.5 6 4l3.5 3.5" />
                </svg>
              </button>
              <button
                type="button"
                className="rg-drl__mv"
                aria-label={`Move ${item.label} down`}
                disabled={idx === list.length - 1}
                onClick={(e) => {
                  e.stopPropagation()
                  moveIndex(idx, 1)
                }}
              >
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </button>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  )
}

export default DragToReorderList
