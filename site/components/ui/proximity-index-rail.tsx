"use client"

import * as React from "react"
import "./proximity-index-rail.css"
import { motion, useReducedMotion } from "motion/react"

export interface ProximitySection {
  id: string
  label: string
  code: string
}

export interface ProximityIndexRailProps {
  sections?: ProximitySection[]
  defaultActiveId?: string
  onSelect?: (section: ProximitySection) => void
  className?: string
}

const DEFAULT_SECTIONS: ProximitySection[] = [
  { id: "s1", label: "Overview", code: "01" },
  { id: "s2", label: "Token Scale", code: "02" },
  { id: "s3", label: "Motion Curves", code: "03" },
  { id: "s4", label: "Edge Guards", code: "04" },
  { id: "s5", label: "Accessibility", code: "05" },
  { id: "s6", label: "Registry Sync", code: "06" },
]

const PROX_SPRING = { type: "spring", stiffness: 460, damping: 32, mass: 0.55 } as const
const INSTANT = { duration: 0 } as const

/**
 * Proximity Index Rail — Borderless vertical index rail whose ticks and labels
 * swell outward along a Gaussian curve smoothly as the pointer glides down the rail.
 */
export function ProximityIndexRail({
  sections = DEFAULT_SECTIONS,
  defaultActiveId = "s3",
  onSelect,
  className = "",
}: ProximityIndexRailProps) {
  const reduced = Boolean(useReducedMotion())
  const listRef = React.useRef<HTMLDivElement>(null)
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null)
  const [activeId, setActiveId] = React.useState(defaultActiveId)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = listRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    setHoverIdx(relY * (sections.length - 1))
  }

  return (
    <nav
      ref={listRef}
      aria-label="Proximity index rail"
      className={`rg-pir ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoverIdx(null)}
    >
      {sections.map((s, idx) => {
        const isSel = s.id === activeId
        const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - idx)
        const influence = reduced || hoverIdx === null ? 0 : Math.exp(-(dist * dist) / 1.45)
        const tickW = isSel && hoverIdx === null ? 24 : 12 + influence * 18
        const tx = influence * 6

        return (
          <button
            key={s.id}
            type="button"
            className="rg-pir__row"
            data-active={isSel ? "on" : undefined}
            aria-current={isSel ? "location" : undefined}
            onClick={() => {
              setActiveId(s.id)
              onSelect?.(s)
            }}
          >
            <motion.span
              className="rg-pir__tick"
              animate={{ width: tickW }}
              transition={reduced ? INSTANT : PROX_SPRING}
              aria-hidden="true"
            />
            <motion.span
              className="rg-pir__copy"
              animate={{ x: tx }}
              transition={reduced ? INSTANT : PROX_SPRING}
            >
              <span className="rg-pir__code">{s.code}</span>
              <span className="rg-pir__label">{s.label}</span>
            </motion.span>
          </button>
        )
      })}
    </nav>
  )
}

export default ProximityIndexRail
