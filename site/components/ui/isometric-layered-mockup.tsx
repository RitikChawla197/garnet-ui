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
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * 3D Isometric Layered Mockup — Stacked translucent architecture planes that
 * fan apart in 3D isometric perspective on hover or toggle to highlight each tier.
 */
export function IsometricLayeredMockup({
  layers,
  defaultExpanded = false,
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
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="rg-ilm__stage">
        <div className="rg-ilm__stack">
          {layers.map((layer, idx) => {
            const isActive = idx === activeIdx
            const offsetY = fanned ? (idx - 1) * -36 : (idx - 1) * -10
            const offsetX = fanned ? (idx - 1) * 12 : (idx - 1) * 3
            return (
              <motion.button
                key={layer.id}
                type="button"
                className="rg-ilm__plane"
                data-active={isActive ? "on" : undefined}
                style={{ zIndex: idx + 1 }}
                animate={
                  reduced
                    ? undefined
                    : {
                        x: offsetX,
                        y: offsetY,
                        scale: isActive ? 1.03 : 1 - (layers.length - 1 - idx) * 0.025,
                      }
                }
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
        </div>
      </div>

      <div className="rg-ilm__inspector">
        {activeLayer ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={activeLayer.id}
              className="rg-ilm__info"
              initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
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
          {expanded ? "Collapse" : "Fan layers"}
        </button>
      </div>
    </div>
  )
}

export default IsometricLayeredMockup
