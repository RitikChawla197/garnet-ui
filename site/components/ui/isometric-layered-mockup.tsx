"use client"

import * as React from "react"
import "./isometric-layered-mockup.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface IsometricLayer {
  id: string
  title: string
  subtitle: string
  metric?: string
}

export interface IsometricLayeredMockupProps {
  layers: IsometricLayer[]
  defaultExpanded?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const FAN_SPRING = { type: "spring", stiffness: 280, damping: 26, mass: 0.7 } as const
const SWAP_FAST = { duration: 0.11, ease: [0.22, 1, 0.36, 1] } as const

/**
 * 3D Isometric Layered Mockup — Stacked translucent architecture planes with generous
 * resting separation, softer clickable angle, and a synced flat pill selector bar.
 */
export function IsometricLayeredMockup({
  layers,
  defaultExpanded = true,
  className = "",
}: IsometricLayeredMockupProps) {
  const reduced = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState(false)
  const [expanded, setExpanded] = React.useState(defaultExpanded)
  const [activeIdx, setActiveIdx] = React.useState(layers.length - 1)

  const fanned = hovered || expanded
  const activeLayer = layers[activeIdx] ?? layers[0]

  return (
    <div
      className={`rg-ilm ${className}`.trim()}
      data-reduced={reduced ? "on" : undefined}
      data-fanned={fanned ? "on" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="rg-ilm__stage">
        <motion.div
          className="rg-ilm__stack"
          animate={reduced ? undefined : { gap: fanned ? 13 : 7 }}
          transition={reduced ? INSTANT : FAN_SPRING}
        >
          {layers.map((layer, idx) => {
            const isActive = idx === activeIdx
            const center = (layers.length - 1) / 2
            const rel = idx - center
            const offsetX = fanned ? rel * 14 : rel * 8
            return (
              <motion.button
                key={layer.id}
                type="button"
                className="rg-ilm__plane"
                data-active={isActive ? "on" : undefined}
                animate={
                  reduced
                    ? undefined
                    : {
                        x: offsetX,
                        scale: isActive ? 1.03 : 1,
                      }
                }
                whileHover={reduced ? undefined : { x: offsetX + 5 }}
                transition={reduced ? INSTANT : FAN_SPRING}
                onClick={() => setActiveIdx(idx)}
                aria-pressed={isActive}
              >
                <span className="rg-ilm__plane-num">0{idx + 1}</span>
                <span className="rg-ilm__plane-title">{layer.title}</span>
                {layer.metric ? <span className="rg-ilm__plane-metric">{layer.metric}</span> : null}
              </motion.button>
            )
          })}
        </motion.div>
      </div>

      {/* Synced crisp flat selector pills for zero-effort mouse/keyboard selection */}
      <div className="rg-ilm__tabs" role="tablist" aria-label="Architecture layers">
        {layers.map((layer, idx) => {
          const isActive = idx === activeIdx
          return (
            <button
              key={layer.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className="rg-ilm__tab"
              data-active={isActive ? "on" : undefined}
              onClick={() => setActiveIdx(idx)}
            >
              <span className="rg-ilm__tab-num">0{idx + 1}</span>
              <span className="rg-ilm__tab-lbl">{layer.title}</span>
            </button>
          )
        })}
      </div>

      <div className="rg-ilm__inspector">
        {activeLayer ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeLayer.id}
              className="rg-ilm__info"
              initial={reduced ? false : { y: 3, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: -3, opacity: 0 }}
              transition={reduced ? INSTANT : SWAP_FAST}
            >
              <span className="rg-ilm__info-title">{activeLayer.title}</span>
              <span className="rg-ilm__info-sub">{activeLayer.subtitle}</span>
            </motion.div>
          </AnimatePresence>
        ) : null}

        <button
          type="button"
          className="rg-ilm__toggle"
          aria-pressed={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Compact" : "Fan layers"}
        </button>
      </div>
    </div>
  )
}

export default IsometricLayeredMockup
