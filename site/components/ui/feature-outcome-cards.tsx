"use client"

import * as React from "react"
import "./feature-outcome-cards.css"
import { motion, useReducedMotion } from "motion/react"

export type FeatureOutcomeVariant = "capability" | "outcome"

export interface FeatureOutcomeItem {
  id: string
  badge?: string
  title: string
  description: string
  metric?: string
}

export interface FeatureOutcomeCardsProps {
  variant?: FeatureOutcomeVariant
  items: FeatureOutcomeItem[]
  columns?: 2 | 3
  /**
   * Reveal each card as it scrolls into view, with a stagger, instead of
   * animating everything on mount. Off by default so existing usages are
   * unchanged; turn on for long marketing pages.
   */
  revealOnScroll?: boolean
  className?: string
}

function CapabilityIcon({ index }: { index: number }) {
  switch (index % 3) {
    case 0:
      return (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="8" cy="8" r="2" fill="currentColor" />
        </svg>
      )
    case 1:
      return (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M4 5.5h8M4 10.5h8M6.5 3l-2.5 2.5 2.5 2.5M9.5 8l2.5 2.5-2.5 2.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    default:
      return (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 2.3 12.8 4.4v3.4c0 3-2 5.2-4.8 6-2.8-.8-4.8-3-4.8-6V4.4L8 2.3Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

const INSTANT = { duration: 0 } as const
const HERO_SPRING = { type: "spring", stiffness: 300, damping: 24 } as const
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Feature Outcome Cards — Dual-mode hairline card grid supporting compact icon-badge
 * capability cards and pill-badged use-case cards with rising `↗` metric footers.
 */
export function FeatureOutcomeCards({
  variant = "outcome",
  items,
  columns = 2,
  revealOnScroll = false,
  className = "",
}: FeatureOutcomeCardsProps) {
  const reduced = Boolean(useReducedMotion())
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)

  return (
    <div
      className={`rg-foc ${className}`.trim()}
      data-variant={variant}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {items.map((item, idx) => {
        const isHovered = hoveredId === item.id
        return (
          <motion.article
            key={item.id}
            className="rg-foc__card"
            data-active={isHovered ? "on" : undefined}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            {...(revealOnScroll
              ? {
                  initial: reduced
                    ? false
                    : { opacity: 0, y: 20, filter: "blur(10px)" },
                  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
                  viewport: { once: true, amount: 0.25 },
                  transition: reduced
                    ? INSTANT
                    : {
                        duration: 0.5,
                        ease: EASE_OUT,
                        delay: Math.min(idx * 0.08, 0.4),
                      },
                }
              : {
                  initial: reduced
                    ? false
                    : { opacity: 0, y: 10, filter: "blur(4px)" },
                  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
                  transition: reduced
                    ? INSTANT
                    : { ...HERO_SPRING, delay: Math.min(idx * 0.04, 0.16) },
                })}
          >
            {variant === "capability" ? (
              <span className="rg-foc__icon">
                <CapabilityIcon index={idx} />
              </span>
            ) : item.badge ? (
              <span className="rg-foc__pill">{item.badge}</span>
            ) : null}

            <h4 className="rg-foc__title">{item.title}</h4>
            <p className="rg-foc__desc">{item.description}</p>

            {item.metric ? (
              <div className="rg-foc__metric">
                <motion.svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  animate={reduced ? undefined : { x: isHovered ? 2 : 0, y: isHovered ? -2 : 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  <path
                    d="M4.5 11.5 11.5 4.5m0 0H6m5.5 0V10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
                <span>{item.metric}</span>
              </div>
            ) : null}
          </motion.article>
        )
      })}
    </div>
  )
}

export default FeatureOutcomeCards
