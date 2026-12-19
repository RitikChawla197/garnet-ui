"use client"

import * as React from "react"
import "./floating-proof-badges.css"
import { motion, useReducedMotion } from "motion/react"

export type ProofBadgeIcon = "heart" | "person" | "comment" | "star" | "bolt"

export interface ProofBadge {
  id: string
  value: string
  icon?: ProofBadgeIcon
  /** Position as a percentage of the frame, from the top-left. */
  x: number
  y: number
  /** Relative size. Defaults to 1. */
  scale?: number
}

export interface FloatingProofBadgesProps {
  badges: ProofBadge[]
  /** The thing the badges float around. */
  children?: React.ReactNode
  /** Seconds for one drift cycle. Defaults to 6. */
  driftSeconds?: number
  /** Drift distance in pixels. Defaults to 10. */
  driftPx?: number
  className?: string
}

const PATHS: Record<ProofBadgeIcon, string> = {
  heart: "M8 14s-5-3.2-5-6.6A2.9 2.9 0 0 1 8 5.6a2.9 2.9 0 0 1 5 1.8C13 10.8 8 14 8 14Z",
  person: "M8 8a2.4 2.4 0 1 0 0-4.8A2.4 2.4 0 0 0 8 8Zm0 1.4c-2.5 0-4.5 1.3-4.5 2.9V14h9v-1.7c0-1.6-2-2.9-4.5-2.9Z",
  comment: "M3 4.2h10v6.2H7.2L4.4 12.8v-2.4H3V4.2Z",
  star: "m8 3 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 11.2 4.8 12.9l.6-3.6-2.6-2.5 3.6-.5L8 3Z",
  bolt: "M9 2 4 9h3l-1 5 5-7H8l1-5Z",
}

export function FloatingProofBadges({
  badges,
  children,
  driftSeconds = 6,
  driftPx = 10,
  className = "",
}: FloatingProofBadgesProps) {
  const reduced = Boolean(useReducedMotion())

  return (
    <div className={`rg-fpb ${className}`.trim()}>
      {children && <div className="rg-fpb__subject">{children}</div>}

      {badges.map((b, i) => (
        <motion.span
          key={b.id}
          className="rg-fpb__badge"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            // Scale rides a variable so the drift transform does not overwrite it.
            ["--fpb-scale" as string]: b.scale ?? 1,
          }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={
            reduced
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                  // Each badge drifts on its own phase so the group never pulses in unison.
                  y: [0, -driftPx, 0, driftPx * 0.6, 0],
                }
          }
          transition={
            reduced
              ? { duration: 0.2 }
              : {
                  opacity: { duration: 0.4, delay: i * 0.09 },
                  scale: { type: "spring", stiffness: 380, damping: 18, delay: i * 0.09 },
                  y: {
                    duration: driftSeconds + (i % 3) * 0.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.25,
                  },
                }
          }
        >
          {b.icon && (
            <svg className="rg-fpb__icon" viewBox="0 0 16 16" width="11" height="11" aria-hidden>
              <path d={PATHS[b.icon]} fill="currentColor" />
            </svg>
          )}
          <span className="rg-fpb__value">{b.value}</span>
        </motion.span>
      ))}
    </div>
  )
}

export default FloatingProofBadges
