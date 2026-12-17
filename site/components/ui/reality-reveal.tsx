"use client"

import * as React from "react"
import "./reality-reveal.css"
import { useReducedMotion } from "motion/react"

export type RevealBrushMode = "brush" | "wipe"

export interface RealityRevealProps {
  /** Interaction mode: localized cursor spotlight brush or horizontal displaced wipe. */
  mode?: RevealBrushMode
  /** Mask edge softness radius in px. */
  softness?: number
  className?: string
}

/**
 * Reality Reveal — Fluid SVG mask & cursor spotlight revealing a structural
 * schematic wireframe layer directly beneath the rendered UI surface.
 */
export function RealityReveal({
  mode: controlledMode,
  softness = 26,
  className = "",
}: RealityRevealProps) {
  const reduced = Boolean(useReducedMotion())
  const [internalMode, setInternalMode] = React.useState<RevealBrushMode>("brush")
  const [pos, setPos] = React.useState({ x: 52, y: 50, active: false })

  const mode = controlledMode ?? internalMode

  const updatePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100))
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100))
    setPos({ x, y, active: true })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      setPos((p) => ({ ...p, x: Math.max(5, p.x - 8), active: true }))
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      setPos((p) => ({ ...p, x: Math.min(95, p.x + 8), active: true }))
    }
  }

  const maskValue =
    mode === "brush"
      ? `radial-gradient(circle ${46 + softness}px at ${pos.x.toFixed(1)}% ${pos.y.toFixed(1)}%, #000 76%, transparent 94%)`
      : `linear-gradient(90deg, #000 0%, #000 ${Math.max(0, pos.x - 1).toFixed(1)}%, transparent ${Math.min(100, pos.x + 1).toFixed(1)}%)`

  return (
    <div className={`rg-rrev ${className}`.trim()}>
      <div
        className="rg-rrev__stage"
        role="slider"
        tabIndex={0}
        aria-label="Reveal schematic layer"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos.x)}
        onPointerMove={updatePointer}
        onPointerDown={updatePointer}
        onKeyDown={handleKeyDown}
      >
        {/* Base Layer: Surface Artwork */}
        <div className="rg-rrev__surface">
          <div className="rg-rrev__chip">RENDERED LAYER</div>
          <div className="rg-rrev__hero">Garnet Engine</div>
          <div className="rg-rrev__sub">Surface shaders · Spring composition</div>
        </div>

        {/* Underlay Revealed Layer: Blueprint Wireframe */}
        <div
          className="rg-rrev__wire"
          style={{
            WebkitMaskImage: maskValue,
            maskImage: maskValue,
            transition: reduced ? "none" : pos.active ? "none" : "mask-position 0.25s ease",
          }}
        >
          <div className="rg-rrev__grid" aria-hidden="true" />
          <div className="rg-rrev__chip rg-rrev__chip--wire">WIREFRAME PASS · {Math.round(pos.x)}%</div>
          <div className="rg-rrev__hero rg-rrev__hero--wire">MESH TOPOLOGY</div>
          <div className="rg-rrev__sub rg-rrev__sub--wire">x={pos.x.toFixed(0)} · y={pos.y.toFixed(0)} · nodes=64</div>
        </div>

        {mode === "wipe" ? (
          <div
            className="rg-rrev__divider"
            style={{ left: `${pos.x}%` }}
            aria-hidden="true"
          />
        ) : (
          <div
            className="rg-rrev__ring"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      {controlledMode === undefined ? (
        <div className="rg-rrev__controls">
          {(["brush", "wipe"] as const).map((m) => (
            <button
              key={m}
              type="button"
              data-active={mode === m ? "on" : undefined}
              onClick={() => setInternalMode(m)}
            >
              {m === "brush" ? "Fluid Brush" : "Split Wipe"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPos({ x: 52, y: 50, active: false })}
          >
            Center
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default RealityReveal
