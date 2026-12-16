"use client"

import * as React from "react"
import "./hero-sections.css"
import { motion, useReducedMotion } from "motion/react"

export type HeroVariant = "centered" | "split"

export interface HeroSectionsProps {
  variant?: HeroVariant
  eyebrow?: string
  title: string
  subtitle?: string
  primaryLabel?: string
  secondaryLabel?: string
  onPrimaryClick?: () => void
  onSecondaryClick?: () => void
  /** Optional preview card slot or summary rendered on the right in split layout. */
  asideTitle?: string
  asideMetric?: string
  asideSub?: string
  className?: string
}

const INSTANT = { duration: 0 } as const
const HERO_SPRING = { type: "spring" as const, stiffness: 300, damping: 22 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function HeroSections({
  variant = "centered",
  eyebrow = "New release",
  title,
  subtitle,
  primaryLabel = "Get started",
  secondaryLabel = "Documentation",
  onPrimaryClick,
  onSecondaryClick,
  asideTitle = "Live telemetry",
  asideMetric = "99.98%",
  asideSub = "Edge uptime",
  className = "",
}: HeroSectionsProps) {
  const reduce = useReducedMotion()
  const [hoveredCta, setHoveredCta] = React.useState<"primary" | "secondary" | null>(null)

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14, filter: "blur(4px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { ...HERO_SPRING, delay },
        }

  return (
    <section className={`rg-hs rg-hs--${variant} ${className}`}>
      <div className="rg-hs__glow" aria-hidden="true" />
      <div className="rg-hs__inner">
        <div className="rg-hs__copy">
          {eyebrow && (
            <motion.span className="rg-hs__eyebrow" {...rise(0)}>
              <span className="rg-hs__dot" aria-hidden="true" />
              {eyebrow}
            </motion.span>
          )}
          <motion.h2 className="rg-hs__title" {...rise(0.07)}>
            {title}
          </motion.h2>
          {subtitle && (
            <motion.p className="rg-hs__sub" {...rise(0.14)}>
              {subtitle}
            </motion.p>
          )}
          <motion.div className="rg-hs__ctas" {...rise(0.2)}>
            <motion.button
              type="button"
              className="rg-hs__btn rg-hs__btn--primary"
              onMouseEnter={() => setHoveredCta("primary")}
              onMouseLeave={() => setHoveredCta(null)}
              onClick={onPrimaryClick}
              animate={
                reduce
                  ? undefined
                  : { x: hoveredCta === "secondary" ? -5 : hoveredCta === "primary" ? 2 : 0 }
              }
              whileTap={reduce ? undefined : { scale: 0.96, transition: PRESS }}
              transition={reduce ? INSTANT : HERO_SPRING}
            >
              {primaryLabel}
            </motion.button>
            {secondaryLabel && (
              <motion.button
                type="button"
                className="rg-hs__btn rg-hs__btn--ghost"
                onMouseEnter={() => setHoveredCta("secondary")}
                onMouseLeave={() => setHoveredCta(null)}
                onClick={onSecondaryClick}
                animate={
                  reduce
                    ? undefined
                    : { x: hoveredCta === "primary" ? 5 : hoveredCta === "secondary" ? -2 : 0 }
                }
                whileTap={reduce ? undefined : { scale: 0.96, transition: PRESS }}
                transition={reduce ? INSTANT : HERO_SPRING}
              >
                {secondaryLabel}
              </motion.button>
            )}
          </motion.div>
        </div>

        {variant === "split" && (
          <motion.div className="rg-hs__aside" {...rise(0.16)}>
            <div className="rg-hs__aside-top">
              <span className="rg-hs__aside-lbl">{asideTitle}</span>
              <span className="rg-hs__aside-live">Live</span>
            </div>
            <div className="rg-hs__aside-val">{asideMetric}</div>
            <div className="rg-hs__aside-sub">{asideSub}</div>
          </motion.div>
        )}
      </div>
    </section>
  )
}

export default HeroSections
