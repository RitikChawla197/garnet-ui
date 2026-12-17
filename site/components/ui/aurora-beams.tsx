"use client"

import * as React from "react"
import "./aurora-beams.css"
import { useReducedMotion } from "motion/react"

export interface AuroraBeamsProps {
  /** Small uppercase eyebrow badge above hero copy. */
  eyebrow?: string
  /** Hero headline rendered over the aurora & beams backdrop. */
  title?: string
  /** Supporting subtitle copy. */
  subtitle?: string
  /** Ambient intensity preset. Defaults to "vivid". */
  intensity?: "calm" | "vivid"
  /** Optional custom foreground content instead of default hero copy. */
  children?: React.ReactNode
  className?: string
}

const BEAMS = [
  { x1: 35, y1: -10, x2: 205, y2: 195, delay: "0s", dur: "4.6s" },
  { x1: 120, y1: -20, x2: 315, y2: 200, delay: "1.4s", dur: "5.2s" },
  { x1: 230, y1: -15, x2: 390, y2: 175, delay: "2.7s", dur: "4.1s" },
]

/**
 * Aurora & Background Beams — Organic --accent aurora glow layered with
 * diagonal animated SVG beam streaks for landing heroes and focal surfaces.
 */
export function AuroraBeams({
  eyebrow = "Atmospheric Hero",
  title = "Motion baked into light",
  subtitle = "GPU-composited aurora ribbons paired with angled SVG beam streaks.",
  intensity = "vivid",
  children,
  className = "",
}: AuroraBeamsProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")

  return (
    <div
      className={`rg-abm ${className}`.trim()}
      data-intensity={intensity}
      data-reduced={reduced ? "on" : undefined}
    >
      <div className="rg-abm__grid" aria-hidden="true" />
      <div className="rg-abm__aurora rg-abm__aurora--a" aria-hidden="true" />
      <div className="rg-abm__aurora rg-abm__aurora--b" aria-hidden="true" />

      <svg
        className="rg-abm__beams"
        viewBox="0 0 380 180"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-streak`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--abm-accent)" stopOpacity="0" />
            <stop offset="45%" stopColor="var(--abm-accent)" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--abm-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {BEAMS.map((b, i) => (
          <g key={i}>
            <line
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              className="rg-abm__beam-track"
            />
            {!reduced ? (
              <line
                x1={b.x1}
                y1={b.y1}
                x2={b.x2}
                y2={b.y2}
                className="rg-abm__beam-streak"
                stroke={`url(#${uid}-streak)`}
                style={{
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ) : null}
          </g>
        ))}
      </svg>

      <div className="rg-abm__content">
        {children ?? (
          <>
            <span className="rg-abm__eyebrow">{eyebrow}</span>
            <h3 className="rg-abm__title">{title}</h3>
            <p className="rg-abm__sub">{subtitle}</p>
          </>
        )}
      </div>
    </div>
  )
}

export default AuroraBeams
