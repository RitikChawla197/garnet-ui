"use client"

import * as React from "react"
import "./dotted-world-map.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface MapHub {
  id: string
  label: string
  x: number
  y: number
  latencyMs: number
}

export interface DottedWorldMapProps {
  hubs?: MapHub[]
  className?: string
}

const DEFAULT_HUBS: MapHub[] = [
  { id: "sfo", label: "San Francisco", x: 58, y: 54, latencyMs: 14 },
  { id: "iad", label: "Virginia", x: 96, y: 52, latencyMs: 19 },
  { id: "fra", label: "Frankfurt", x: 174, y: 44, latencyMs: 26 },
  { id: "sin", label: "Singapore", x: 256, y: 84, latencyMs: 31 },
  { id: "tyo", label: "Tokyo", x: 282, y: 52, latencyMs: 22 },
]

// Coarse continent silhouette polygons in a 320x130 coordinate space
function isLand(x: number, y: number): boolean {
  // North America
  if (x >= 38 && x <= 110 && y >= 24 && y <= 66 && !(x > 88 && y > 58) && !(x < 52 && y > 54)) return true
  // South America
  if (x >= 84 && x <= 122 && y >= 72 && y <= 116 && x + y * 0.4 > 112) return true
  // Europe
  if (x >= 152 && x <= 198 && y >= 26 && y <= 54) return true
  // Africa
  if (x >= 154 && x <= 204 && y >= 58 && y <= 108 && !(x < 164 && y > 84)) return true
  // Asia
  if (x >= 200 && x <= 290 && y >= 24 && y <= 84 && !(x > 268 && y > 68)) return true
  // Australia
  if (x >= 256 && x <= 294 && y >= 92 && y <= 114) return true
  return false
}

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Dotted World Map — Zero-library inline SVG dot matrix world map with
 * animated latency arcs and interactive edge region hub markers.
 */
export function DottedWorldMap({
  hubs = DEFAULT_HUBS,
  className = "",
}: DottedWorldMapProps) {
  const reduced = Boolean(useReducedMotion())
  const [selectedId, setSelectedId] = React.useState(hubs[0]?.id ?? "")

  const dots = React.useMemo(() => {
    const out: { x: number; y: number }[] = []
    for (let y = 14; y <= 120; y += 6) {
      for (let x = 18; x <= 302; x += 6) {
        if (isLand(x, y)) out.push({ x, y })
      }
    }
    return out
  }, [])

  const activeHub = hubs.find((h) => h.id === selectedId) ?? hubs[0]

  return (
    <div className={`rg-dwm ${className}`.trim()}>
      <div className="rg-dwm__head">
        <span className="rg-dwm__title">Global Edge Mesh</span>
        {activeHub ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={activeHub.id}
              className="rg-dwm__pill"
              initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
            >
              {activeHub.label} · {activeHub.latencyMs}ms
            </motion.span>
          </AnimatePresence>
        ) : null}
      </div>

      <div className="rg-dwm__canvas">
        <svg viewBox="0 0 320 130" className="rg-dwm__svg" role="img" aria-label="Dotted world latency map">
          {dots.map((pt) => (
            <circle
              key={`${pt.x}-${pt.y}`}
              cx={pt.x}
              cy={pt.y}
              r={1.1}
              className="rg-dwm__dot"
            />
          ))}

          {activeHub
            ? hubs
                .filter((h) => h.id !== activeHub.id)
                .map((h) => {
                  const mx = (activeHub.x + h.x) / 2
                  const my = Math.min(activeHub.y, h.y) - 18
                  const d = `M ${activeHub.x} ${activeHub.y} Q ${mx} ${my} ${h.x} ${h.y}`
                  return (
                    <motion.path
                      key={`${activeHub.id}-${h.id}`}
                      d={d}
                      fill="none"
                      stroke="var(--dwm-accent)"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeOpacity="0.65"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={reduced ? INSTANT : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )
                })
            : null}

          {hubs.map((hub) => {
            const isActive = hub.id === activeHub?.id
            return (
              <g key={hub.id}>
                {isActive && !reduced ? (
                  <motion.circle
                    cx={hub.x}
                    cy={hub.y}
                    r={4}
                    fill="none"
                    stroke="var(--dwm-accent)"
                    strokeWidth="1.2"
                    animate={{ r: [4, 11], opacity: [0.8, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                ) : null}
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isActive ? 4 : 3}
                  className="rg-dwm__hub"
                  data-active={isActive ? "on" : undefined}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={11}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${hub.label}: ${hub.latencyMs}ms`}
                  className="rg-dwm__hit"
                  onClick={() => setSelectedId(hub.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelectedId(hub.id)
                    }
                  }}
                />
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export default DottedWorldMap
