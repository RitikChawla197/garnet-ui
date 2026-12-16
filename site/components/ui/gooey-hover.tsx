"use client"

import * as React from "react"
import "./gooey-hover.css"
import { motion, useReducedMotion } from "motion/react"

export interface GooeyActionItem {
  id: string
  label: string
  short: string
}

export interface GooeyHoverProps {
  items?: GooeyActionItem[]
  centerLabel?: string
  onSelect?: (id: string) => void
  className?: string
}

const DEFAULT_ITEMS: GooeyActionItem[] = [
  { id: "copy", label: "Copy source", short: "CP" },
  { id: "theme", label: "Accent token", short: "AC" },
  { id: "share", label: "Share link", short: "SH" },
]

const INSTANT = { duration: 0 } as const
const GOO_SPRING = { type: "spring", stiffness: 320, damping: 22, mass: 0.6 } as const

/**
 * Gooey Hover — Liquid metaball bridge blending orbiting action nodes out of
 * a central orb using a scoped SVG feGaussianBlur + alpha threshold filter.
 */
export function GooeyHover({
  items = DEFAULT_ITEMS,
  centerLabel = "Actions",
  onSelect,
  className = "",
}: GooeyHoverProps) {
  const reduced = Boolean(useReducedMotion())
  const filterId = React.useId().replace(/:/g, "")
  const [open, setOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState<string | null>(null)

  const spread = 66

  return (
    <div
      className={`rg-ghv ${className}`.trim()}
      data-reduced={reduced ? "on" : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <svg width="0" height="0" className="rg-ghv__defs" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className="rg-ghv__field"
        style={reduced ? undefined : { filter: `url(#${filterId})` }}
      >
        {items.map((item, idx) => {
          const offset = (idx - (items.length - 1) / 2) * spread
          const isSelected = activeId === item.id
          return (
            <motion.button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-pressed={isSelected}
              className="rg-ghv__sat"
              data-selected={isSelected ? "on" : undefined}
              initial={false}
              animate={
                reduced
                  ? { x: open ? offset : 0, opacity: open ? 1 : 0, scale: 1 }
                  : {
                      x: open ? offset : 0,
                      y: open ? -52 : 0,
                      scale: open ? 1 : 0.45,
                      opacity: open ? 1 : 0.9,
                    }
              }
              transition={reduced ? INSTANT : { ...GOO_SPRING, delay: idx * 0.03 }}
              onClick={() => {
                setActiveId(item.id)
                onSelect?.(item.id)
              }}
              tabIndex={open ? 0 : -1}
            >
              <span>{item.short}</span>
            </motion.button>
          )
        })}

        <motion.button
          type="button"
          className="rg-ghv__core"
          aria-expanded={open}
          aria-label={centerLabel}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={reduced ? INSTANT : GOO_SPRING}
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? "Close" : centerLabel}</span>
        </motion.button>
      </div>

      <span className="rg-ghv__status" aria-live="polite">
        {activeId
          ? `Selected: ${items.find((i) => i.id === activeId)?.label ?? activeId}`
          : "Hover or click orb to split metaballs"}
      </span>
    </div>
  )
}

export default GooeyHover
