"use client"

import * as React from "react"
import "./alternating-feature-rows.css"
import { motion, useReducedMotion } from "motion/react"

export interface FeatureRowItem {
  id: string
  eyebrow?: string
  title: string
  description: string
  bullets?: string[]
  /** Any node — an image, a video, a live component. Falls back to a tinted panel. */
  media?: React.ReactNode
  ctaLabel?: string
  href?: string
}

export interface AlternatingFeatureRowsProps {
  rows: FeatureRowItem[]
  /** Which side the first row's media sits on. Defaults to right. */
  startSide?: "left" | "right"
  className?: string
}

export function AlternatingFeatureRows({
  rows,
  startSide = "right",
  className = "",
}: AlternatingFeatureRowsProps) {
  const reduced = Boolean(useReducedMotion())

  return (
    <div className={`rg-afr ${className}`.trim()}>
      {rows.map((row, i) => {
        // Alternate from whichever side the caller asked to start on.
        const mediaRight = startSide === "right" ? i % 2 === 0 : i % 2 === 1
        // Copy and media arrive from opposite sides, so the row assembles
        // inward rather than sliding as one block.
        const copyFrom = mediaRight ? -28 : 28
        const mediaFrom = mediaRight ? 28 : -28

        const anim = (x: number) =>
          reduced
            ? {
                initial: { opacity: 0 },
                whileInView: { opacity: 1 },
                viewport: { once: true, amount: 0.25 },
                transition: { duration: 0.25 },
              }
            : {
                initial: { opacity: 0, x },
                whileInView: { opacity: 1, x: 0 },
                viewport: { once: true, amount: 0.25 },
                transition: { type: "spring" as const, stiffness: 220, damping: 30 },
              }

        return (
          <div key={row.id} className="rg-afr__row" data-media={mediaRight ? "right" : "left"}>
            <motion.div className="rg-afr__copy" {...anim(copyFrom)}>
              {row.eyebrow && <span className="rg-afr__eyebrow">{row.eyebrow}</span>}
              <h3 className="rg-afr__title">{row.title}</h3>
              <p className="rg-afr__desc">{row.description}</p>

              {row.bullets && row.bullets.length > 0 && (
                <ul className="rg-afr__bullets">
                  {row.bullets.map((b) => (
                    <li key={b} className="rg-afr__bullet">
                      <span className="rg-afr__tick" aria-hidden>
                        <svg viewBox="0 0 16 16" width="11" height="11">
                          <path
                            d="M3.5 8.5l3 3 6-7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {row.ctaLabel && (
                <a className="rg-afr__cta" href={row.href ?? "#"}>
                  {row.ctaLabel}
                  <span aria-hidden>→</span>
                </a>
              )}
            </motion.div>

            <motion.div className="rg-afr__media" {...anim(mediaFrom)}>
              {row.media ?? <span className="rg-afr__placeholder" aria-hidden />}
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

export default AlternatingFeatureRows
