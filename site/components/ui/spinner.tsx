"use client"

import * as React from "react"
import "./spinner.css"
import { useReducedMotion } from "motion/react"

export type SpinnerVariant =
  | "facet"
  | "aperture"
  | "lattice"
  | "pendulum"
  | "orbit"
  | "prism"

export interface SpinnerProps {
  /** Pixel diameter of the spinner glyph. Default 18. */
  size?: number
  /** Signature Garnet crystal, aperture, lattice, pendulum, orbit & prism loaders. */
  variant?: SpinnerVariant
  /** Freezes motion cleanly in a settled faceted alignment. */
  paused?: boolean
  /** Accessible status text. Omit when inside a control that already announces state. */
  label?: string
  className?: string
}

export function Spinner({
  size = 18,
  variant = "facet",
  paused = false,
  label,
  className = "",
}: SpinnerProps) {
  const reduce = useReducedMotion()
  const decorative = !label

  return (
    <span
      className={`rg-spin rg-spin--${variant} ${className}`.trim()}
      data-paused={paused ? "on" : undefined}
      data-reduced={reduce ? "on" : undefined}
      style={{ width: size, height: size }}
      role={decorative ? undefined : "status"}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
    >
      <svg className="rg-spin__svg" viewBox="0 0 24 24" width={size} height={size} fill="none">
        {variant === "facet" && (
          <>
            {/* Outer Garnet emerald-cut octagon crown */}
            <g className="rg-spin__crown">
              <polygon
                points="8.2,2.6 15.8,2.6 21.4,8.2 21.4,15.8 15.8,21.4 8.2,21.4 2.6,15.8 2.6,8.2"
                stroke="currentColor"
                strokeOpacity="0.28"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Staggered illuminated girdle facets */}
              <path
                className="rg-spin__girdle-1"
                d="M8.2 2.6 H15.8 L21.4 8.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="rg-spin__girdle-2"
                d="M15.8 21.4 H8.2 L2.6 15.8"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            {/* Counter-rotating inner table diamond */}
            <polygon
              className="rg-spin__table"
              points="12,6.4 17.6,12 12,17.6 6.4,12"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="1.45" fill="currentColor" />
          </>
        )}

        {variant === "aperture" && (
          <>
            <g className="rg-spin__iris">
              <path
                className="rg-spin__blade rg-spin__blade--1"
                d="M12 3.2 L16.2 7.4 L12 9.4 Z"
                fill="currentColor"
              />
              <path
                className="rg-spin__blade rg-spin__blade--2"
                d="M20.8 12 L16.6 16.2 L14.6 12 Z"
                fill="currentColor"
              />
              <path
                className="rg-spin__blade rg-spin__blade--3"
                d="M12 20.8 L7.8 16.6 L12 14.6 Z"
                fill="currentColor"
              />
              <path
                className="rg-spin__blade rg-spin__blade--4"
                d="M3.2 12 L7.4 7.8 L9.4 12 Z"
                fill="currentColor"
              />
            </g>
            <polygon
              className="rg-spin__gem-sm"
              points="12,9.8 14.2,12 12,14.2 9.8,12"
              fill="currentColor"
            />
          </>
        )}

        {variant === "lattice" && (
          <g className="rg-spin__lattice-rot">
            <polygon className="rg-spin__shard rg-spin__shard--1" points="12,2.4 14.7,6.6 12,10.2 9.3,6.6" fill="currentColor" />
            <polygon className="rg-spin__shard rg-spin__shard--2" points="21.6,12 17.4,14.7 13.8,12 17.4,9.3" fill="currentColor" />
            <polygon className="rg-spin__shard rg-spin__shard--3" points="12,21.6 9.3,17.4 12,13.8 14.7,17.4" fill="currentColor" />
            <polygon className="rg-spin__shard rg-spin__shard--4" points="2.4,12 6.6,9.3 10.2,12 6.6,14.7" fill="currentColor" />
          </g>
        )}

        {variant === "pendulum" && (
          <>
            {/* Twin tilted optical planes + counter-orbiting diamond jewels */}
            <g transform="rotate(-32 12 12)">
              <ellipse cx="12" cy="12" rx="9.4" ry="4.1" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.4" />
              <g className="rg-spin__pend-a">
                <polygon points="21.4,10.4 23,12 21.4,13.6 19.8,12" fill="currentColor" />
              </g>
            </g>
            <g transform="rotate(32 12 12)">
              <ellipse cx="12" cy="12" rx="9.4" ry="4.1" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.4" />
              <g className="rg-spin__pend-b">
                <polygon points="2.6,10.4 4.2,12 2.6,13.6 1,12" fill="currentColor" />
              </g>
            </g>
            <polygon points="12,9.2 14.8,12 12,14.8 9.2,12" fill="currentColor" />
          </>
        )}

        {variant === "orbit" && (
          <>
            <circle
              className="rg-spin__track"
              cx="12"
              cy="12"
              r="9.2"
              stroke="currentColor"
              strokeWidth="1.9"
            />
            <g className="rg-spin__rotor">
              <circle
                className="rg-spin__arc"
                cx="12"
                cy="12"
                r="9.2"
                stroke="currentColor"
                strokeWidth="2.15"
                strokeLinecap="round"
              />
            </g>
            <polygon
              className="rg-spin__gem"
              points="12,7.2 15.6,12 12,16.8 8.4,12"
              fill="currentColor"
            />
          </>
        )}

        {variant === "prism" && (
          <>
            <g className="rg-spin__rotor">
              <circle
                className="rg-spin__prism-ring"
                cx="12"
                cy="12"
                r="9.2"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeDasharray="16 14 6 22"
              />
            </g>
            <path
              className="rg-spin__star"
              d="M12 5.4 L13.8 10.2 L18.6 12 L13.8 13.8 L12 18.6 L10.2 13.8 L5.4 12 L10.2 10.2 Z"
              fill="currentColor"
            />
          </>
        )}
      </svg>
    </span>
  )
}

export default Spinner
