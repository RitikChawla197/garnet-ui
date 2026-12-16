"use client"

import * as React from "react"
import "./spinner.css"
import { useReducedMotion } from "motion/react"

export type SpinnerVariant = "orbit" | "prism"

export interface SpinnerProps {
  /** Pixel diameter of the spinner glyph. Default 18. */
  size?: number
  /** "orbit" for action/button loaders, "prism" for AI thinking/streaming indicators. */
  variant?: SpinnerVariant
  /** Freezes rotation in a settled faceted state (e.g. when streaming completes). */
  paused?: boolean
  /** Accessible status text. Omit when inside a control that already announces state. */
  label?: string
  className?: string
}

export function Spinner({
  size = 18,
  variant = "orbit",
  paused = false,
  label,
  className = "",
}: SpinnerProps) {
  const reduce = useReducedMotion()
  const decorative = !label

  return (
    <span
      className={`rg-spin rg-spin--${variant} ${className}`}
      data-paused={paused ? "on" : undefined}
      data-reduced={reduce ? "on" : undefined}
      style={{ width: size, height: size }}
      role={decorative ? undefined : "status"}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
    >
      <svg className="rg-spin__svg" viewBox="0 0 24 24" width={size} height={size} fill="none">
        {variant === "orbit" ? (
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
        ) : (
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
