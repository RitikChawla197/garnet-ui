"use client"

import * as React from "react"
import "./film-grain-overlay.css"
import { useReducedMotion } from "motion/react"

export interface FilmGrainOverlayProps {
  /** Grain intensity opacity (`0.04` .. `0.25`). Defaults to `0.12`. */
  opacity?: number
  animated?: boolean
  title?: string
  className?: string
}

/**
 * Film Grain Overlay — Lightweight GPU-composited SVG turbulence grain texture
 * adding visible monochrome analog surface depth with reduced-motion opt-out.
 */
export function FilmGrainOverlay({
  opacity: controlledOpacity,
  animated: controlledAnimated,
  title = "Analog Surface",
  className = "",
}: FilmGrainOverlayProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const [internalOp, setInternalOp] = React.useState(0.12)
  const [internalAnim, setInternalAnim] = React.useState(true)

  const opacity = controlledOpacity ?? internalOp
  const animated = (controlledAnimated ?? internalAnim) && !reduced

  return (
    <div className={`rg-fgo ${className}`.trim()}>
      <div className="rg-fgo__frame">
        <svg
          className="rg-fgo__grain"
          data-animate={animated ? "on" : undefined}
          style={{ opacity }}
          aria-hidden="true"
        >
          <filter id={`${uid}-grain`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="2.8" intercept="-0.9" />
              <feFuncG type="linear" slope="2.8" intercept="-0.9" />
              <feFuncB type="linear" slope="2.8" intercept="-0.9" />
              <feFuncA type="linear" slope="1.2" intercept="0" />
            </feComponentTransfer>
          </filter>
          <rect width="100%" height="100%" filter={`url(#${uid}-grain)`} />
        </svg>

        <div className="rg-fgo__copy">
          <span className="rg-fgo__gem" aria-hidden="true" />
          <h4 className="rg-fgo__title">{title}</h4>
          <p className="rg-fgo__sub">
            GPU-cheap SVG fractalNoise texture · {Math.round(opacity * 100)}% opacity
          </p>
        </div>
      </div>

      {controlledOpacity === undefined ? (
        <div className="rg-fgo__controls">
          {[0.05, 0.12, 0.22].map((op) => (
            <button
              key={op}
              type="button"
              data-active={internalOp === op ? "on" : undefined}
              onClick={() => setInternalOp(op)}
            >
              {Math.round(op * 100)}%
            </button>
          ))}
          <button
            type="button"
            data-active={internalAnim ? "on" : undefined}
            onClick={() => setInternalAnim((v) => !v)}
          >
            {internalAnim ? "Animate: On" : "Static"}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default FilmGrainOverlay
