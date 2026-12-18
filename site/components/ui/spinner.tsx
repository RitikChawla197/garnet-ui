"use client"

import * as React from "react"
import "./spinner.css"
import { useReducedMotion } from "motion/react"

export type SpinnerVariant =
  | "vernier"
  | "ripple"
  | "matrix"
  | "beads"
  | "orbit-beads"
  | "horizon"
  | "gyro"
  | "comet"

export interface SpinnerProps {
  /** Pixel diameter of the spinner glyph. Default 20. */
  size?: number
  /** Custom Garnet loader styles (`vernier`, `ripple`, `matrix`, `beads`, `orbit-beads`, `horizon`, `gyro`, `comet`). */
  variant?: SpinnerVariant
  /** Color mode: `"accent"` uses two-tone --fg + --accent; `"current"` inherits parent text color (ideal inside filled buttons). */
  tone?: "accent" | "current"
  /** Freezes motion cleanly in an aligned state. */
  paused?: boolean
  /** Accessible status text. Omit when inside a control that already announces state. */
  label?: string
  className?: string
}

/**
 * Spinner — Bespoke two-tone kinetic loaders crafted for Garnet UI with `--accent`
 * highlights, dark/light contrast, and reduced-motion pause alignment.
 */
export function Spinner({
  size = 20,
  variant = "orbit-beads",
  tone = "accent",
  paused = false,
  label,
  className = "",
}: SpinnerProps) {
  const reduce = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const decorative = !label

  return (
    <span
      className={`rg-spin rg-spin--${variant} ${className}`.trim()}
      data-tone={tone}
      data-paused={paused ? "on" : undefined}
      data-reduced={reduce ? "on" : undefined}
      style={{ width: size, height: size }}
      role={decorative ? undefined : "status"}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
    >
      {variant === "comet" ? (
        <span className="rg-spin__comet-wrap" aria-hidden="true">
          <span className="rg-spin__comet-ring" />
          <span className="rg-spin__comet-tip" />
        </span>
      ) : (
        <svg className="rg-spin__svg" viewBox="0 0 24 24" width={size} height={size} fill="none">
          {variant === "vernier" && (
            <g className="rg-spin__vernier">
              {[3, 6, 9, 12, 15, 18, 21].map((x, idx) => (
                <rect
                  key={x}
                  x={x - 0.85}
                  y={5}
                  width="1.7"
                  height="14"
                  rx="0.85"
                  className={`rg-spin__bar rg-spin__bar--${idx + 1}`}
                />
              ))}
            </g>
          )}

          {variant === "ripple" && (
            <g className="rg-spin__ripple">
              <circle cx="12" cy="12" r="9.5" className="rg-spin__ring rg-spin__ring--1" strokeWidth="1.35" />
              <circle cx="12" cy="12" r="9.5" className="rg-spin__ring rg-spin__ring--2" strokeWidth="1.35" />
              <circle cx="12" cy="12" r="2.7" className="rg-spin__core" />
            </g>
          )}

          {variant === "matrix" && (
            <g className="rg-spin__matrix">
              {[4, 10.2, 16.4].flatMap((y, r) =>
                [4, 10.2, 16.4].map((x, c) => (
                  <rect
                    key={`${r}-${c}`}
                    x={x}
                    y={y}
                    width="3.6"
                    height="3.6"
                    rx="1.1"
                    className={`rg-spin__cell rg-spin__cell--d${r + c}`}
                  />
                ))
              )}
            </g>
          )}

          {variant === "beads" && (
            <>
              <defs>
                <filter id={`${uid}-goo`} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="1.35" result="blur" />
                  <feColorMatrix
                    in="blur"
                    mode="matrix"
                    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                  />
                </filter>
              </defs>
              <g filter={`url(#${uid}-goo)`}>
                <circle cx="12" cy="12" r="3.4" className="rg-spin__bead-center" />
                <circle cx="12" cy="12" r="2.8" className="rg-spin__bead-l" />
                <circle cx="12" cy="12" r="2.8" className="rg-spin__bead-r" />
              </g>
            </>
          )}

          {variant === "orbit-beads" && (
            <>
              <circle
                cx="12"
                cy="12"
                r="8.8"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1.25"
              />
              <g className="rg-spin__orbit-beads-rot">
                <path
                  d="M 12 3.2 A 8.8 8.8 0 0 0 4.8 7.1"
                  className="rg-spin__trail-accent"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <path
                  d="M 12 20.8 A 8.8 8.8 0 0 0 19.2 16.9"
                  stroke="currentColor"
                  strokeOpacity="0.32"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="3.2" r="2.6" className="rg-spin__bead-accent" />
                <circle cx="12" cy="20.8" r="2.35" fill="currentColor" />
              </g>
            </>
          )}

          {variant === "horizon" && (
            <>
              <defs>
                <clipPath id={`${uid}-track`}>
                  <rect x="2" y="10.8" width="20" height="2.4" rx="1.2" />
                </clipPath>
              </defs>
              <rect
                x="2"
                y="10.8"
                width="20"
                height="2.4"
                rx="1.2"
                fill="currentColor"
                fillOpacity="0.16"
              />
              <g clipPath={`url(#${uid}-track)`}>
                <rect
                  x="2"
                  y="10.8"
                  width="9"
                  height="2.4"
                  rx="1.2"
                  className="rg-spin__beam"
                />
              </g>
            </>
          )}

          {variant === "gyro" && (
            <>
              <g className="rg-spin__gyro-a">
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9.6"
                  ry="4.2"
                  transform="rotate(-28 12 12)"
                  stroke="currentColor"
                  strokeOpacity="0.72"
                  strokeWidth="1.25"
                />
              </g>
              <g className="rg-spin__gyro-b">
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9.6"
                  ry="4.2"
                  transform="rotate(42 12 12)"
                  className="rg-spin__gyro-accent"
                  strokeWidth="1.35"
                />
              </g>
              <circle cx="12" cy="12" r="1.9" className="rg-spin__core" />
            </>
          )}
        </svg>
      )}
    </span>
  )
}

export default Spinner
