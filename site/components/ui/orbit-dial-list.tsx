"use client"

import * as React from "react"
import "./orbit-dial-list.css"
import { motion, useReducedMotion } from "motion/react"

export interface OrbitItem {
  id: string
  label: string
  meta?: string
}

export interface OrbitDialListProps {
  items?: OrbitItem[]
  defaultIndex?: number
  onSelect?: (item: OrbitItem, index: number) => void
  className?: string
}

const DEFAULT_ITEMS: OrbitItem[] = [
  { id: "tokens", label: "Design Tokens", meta: "01" },
  { id: "springs", label: "Spring Physics", meta: "02" },
  { id: "optical", label: "Optical Blur", meta: "03" },
  { id: "hairlines", label: "Hairline Rims", meta: "04" },
  { id: "a11y", label: "Reduced Motion", meta: "05" },
]

const DIAL_SPRING = { type: "spring", stiffness: 360, damping: 28, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Radial Orbit Dial List — Concentric arc dial rotating ordered items onto an
 * --accent diamond pointer one detent at a time via click, wheel, or arrows.
 */
export function OrbitDialList({
  items = DEFAULT_ITEMS,
  defaultIndex = 2,
  onSelect,
  className = "",
}: OrbitDialListProps) {
  const reduced = Boolean(useReducedMotion())
  const [active, setActive] = React.useState(() =>
    Math.min(items.length - 1, Math.max(0, defaultIndex)),
  )

  const pick = React.useCallback(
    (next: number) => {
      const clamped = Math.min(items.length - 1, Math.max(0, next))
      setActive(clamped)
      if (items[clamped]) onSelect?.(items[clamped], clamped)
    },
    [items, onSelect],
  )

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 6) return
    e.preventDefault()
    pick(active + (e.deltaY > 0 ? 1 : -1))
  }

  return (
    <div
      className={`rg-odl ${className}`.trim()}
      tabIndex={0}
      role="listbox"
      aria-label="Orbit dial selection"
      aria-activedescendant={items[active]?.id}
      onWheel={handleWheel}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault()
          pick(active + 1)
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault()
          pick(active - 1)
        }
      }}
    >
      {/* Concentric hairline tuning arc */}
      <div className="rg-odl__dial" aria-hidden="true">
        <span className="rg-odl__arc rg-odl__arc--outer" />
        <span className="rg-odl__arc rg-odl__arc--inner" />
        <span className="rg-odl__pointer" />
      </div>

      <div className="rg-odl__track">
        {items.map((item, idx) => {
          const offset = idx - active
          const abs = Math.abs(offset)
          const curveX = (1 - Math.cos(Math.min(1.4, abs * 0.42))) * 26
          const y = offset * 30
          const opacity = Math.max(0.18, 1 - abs * 0.34)
          const isCur = offset === 0

          return (
            <motion.button
              key={item.id}
              id={item.id}
              type="button"
              role="option"
              aria-selected={isCur}
              className="rg-odl__item"
              data-active={isCur ? "on" : undefined}
              animate={
                reduced
                  ? { y, x: -curveX, opacity }
                  : { y, x: -curveX, scale: isCur ? 1.04 : 0.96, opacity }
              }
              transition={reduced ? INSTANT : DIAL_SPRING}
              onClick={() => pick(idx)}
            >
              {item.meta ? <span className="rg-odl__meta">{item.meta}</span> : null}
              <span className="rg-odl__label">{item.label}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export default OrbitDialList
