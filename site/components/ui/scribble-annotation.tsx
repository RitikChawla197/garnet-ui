"use client"

import * as React from "react"
import "./scribble-annotation.css"
import { motion, useReducedMotion } from "motion/react"

export type ScribbleShape = "circle" | "underline" | "strike" | "box" | "arrow"

export interface ScribbleAnnotationProps {
  children: React.ReactNode
  shape?: ScribbleShape
  /** Any CSS colour. Defaults to the theme accent. */
  color?: string
  /** Stroke width in SVG units before stretching. Defaults to 2.2. */
  strokeWidth?: number
  /** Draw when scrolled into view, or immediately on mount. Defaults to view. */
  trigger?: "view" | "mount"
  /** Seconds before the stroke starts. Defaults to 0.2. */
  delay?: number
  /** Seconds the stroke takes. Defaults to 0.75. */
  duration?: number
  className?: string
}

/**
 * Paths are drawn in a 100x50 box with preserveAspectRatio="none", so they
 * stretch to whatever they wrap. Each one overshoots its own start, which is
 * what reads as hand-drawn rather than geometric.
 */
const PATHS: Record<ScribbleShape, string[]> = {
  circle: [
    "M92 11C80 3 55 1.5 32 4.5C11 7.5 2.5 16 4.5 26C6.5 37 24 45.5 50 46.5C76 47.5 95.5 40.5 96 30C96.5 20.5 85 12.5 68 9",
  ],
  underline: ["M3 36C20 30 46 41 63 34C77 28 90 37 97 32"],
  strike: ["M2 27C26 22 56 31 98 24"],
  box: [
    "M6 7C31 4 70 3.5 94 6.5C97 18 97 34 94.5 45C70 48 29 48.5 5.5 45.5C3 34 3.5 18 6 7C14 6 24 5.5 34 5.5",
  ],
  // shaft, then head — two strokes so the head lands after the line arrives
  arrow: ["M4 9C25 32 60 40 92 25", "M79 16L93 25L78 33"],
}

export function ScribbleAnnotation({
  children,
  shape = "circle",
  color,
  strokeWidth = 2.2,
  trigger = "view",
  delay = 0.2,
  duration = 0.75,
  className = "",
}: ScribbleAnnotationProps) {
  const reduced = Boolean(useReducedMotion())
  const paths = PATHS[shape]

  const draw = (i: number) => {
    if (reduced) {
      return {
        initial: { pathLength: 1, opacity: 1 },
        animate: { pathLength: 1, opacity: 1 },
      }
    }
    const anim = { pathLength: 1, opacity: 1 }
    const transition = {
      pathLength: { duration: duration * (i === 0 ? 1 : 0.4), delay: delay + i * duration * 0.8, ease: [0.4, 0, 0.2, 1] as const },
      opacity: { duration: 0.01, delay: delay + i * duration * 0.8 },
    }
    return trigger === "mount"
      ? { initial: { pathLength: 0, opacity: 0 }, animate: anim, transition }
      : {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: anim,
          viewport: { once: true, amount: 0.6 },
          transition,
        }
  }

  return (
    <span className={`rg-scb ${className}`.trim()} data-shape={shape}>
      <span className="rg-scb__text">{children}</span>
      <svg
        className="rg-scb__mark"
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        {paths.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke={color ?? "var(--scb-color)"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            {...draw(i)}
          />
        ))}
      </svg>
    </span>
  )
}

export default ScribbleAnnotation
