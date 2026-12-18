"use client"

import * as React from "react"
import "./cta-banner.css"
import { motion, useReducedMotion } from "motion/react"

export interface CtaBannerProps {
  eyebrow?: string
  title?: string
  subtitle?: string
  primaryLabel?: string
  secondaryLabel?: string
  onPrimary?: () => void
  onSecondary?: () => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const HERO_SPRING = { type: "spring", stiffness: 300, damping: 22 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * CTA Banner — End-of-page conversion section with hairline grid backdrop, soft
 * radial luminance, and coordinated Rare-UI peer-push primary/secondary actions.
 */
export function CtaBanner({
  eyebrow = "Ready for production",
  title = "Build your first AI Agent today",
  subtitle = "Deploy verifiable multi-agent workflows in minutes with zero runtime lock-in.",
  primaryLabel = "Get Started Free",
  secondaryLabel = "Book Demo",
  onPrimary,
  onSecondary,
  className = "",
}: CtaBannerProps) {
  const reduced = Boolean(useReducedMotion())
  const [hoveredBtn, setHoveredBtn] = React.useState<"primary" | "secondary" | null>(null)
  const [status, setStatus] = React.useState<string | null>(null)

  const handlePrimary = () => {
    setStatus("Workspace starter queued")
    onPrimary?.()
  }

  const handleSecondary = () => {
    setStatus("Demo slot opened")
    onSecondary?.()
  }

  return (
    <section className={`rg-ctb ${className}`.trim()} aria-label={title}>
      <div className="rg-ctb__grid" aria-hidden="true" />
      <div className="rg-ctb__glow" aria-hidden="true" />

      <span className="rg-ctb__eyebrow">{eyebrow}</span>
      <h3 className="rg-ctb__title">{title}</h3>
      <p className="rg-ctb__sub">{subtitle}</p>

      <div className="rg-ctb__actions">
        <motion.button
          type="button"
          className="rg-ctb__btn rg-ctb__btn--pri"
          onMouseEnter={() => setHoveredBtn("primary")}
          onMouseLeave={() => setHoveredBtn(null)}
          onClick={handlePrimary}
          animate={
            reduced
              ? undefined
              : {
                  scaleX: hoveredBtn === "primary" ? 1.04 : 1,
                  x: hoveredBtn === "secondary" ? -6 : 0,
                }
          }
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={reduced ? INSTANT : HERO_SPRING}
        >
          <span>{primaryLabel}</span>
        </motion.button>

        <motion.button
          type="button"
          className="rg-ctb__btn rg-ctb__btn--sec"
          onMouseEnter={() => setHoveredBtn("secondary")}
          onMouseLeave={() => setHoveredBtn(null)}
          onClick={handleSecondary}
          animate={
            reduced
              ? undefined
              : {
                  scaleX: hoveredBtn === "secondary" ? 1.04 : 1,
                  x: hoveredBtn === "primary" ? 6 : 0,
                }
          }
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={reduced ? INSTANT : PRESS_SPRING}
        >
          <span>{secondaryLabel}</span>
        </motion.button>
      </div>

      {status ? <span className="rg-ctb__note">{status}</span> : null}
    </section>
  )
}

export default CtaBanner
