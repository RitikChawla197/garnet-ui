"use client"

import * as React from "react"
import "./pro-pricing-matrix.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface PricingTierItem {
  id: string
  name: string
  monthly: number
  annual: number
  features: string[]
  featured?: boolean
}

export interface ProPricingMatrixProps {
  tiers: PricingTierItem[]
  annualDiscountLabel?: string
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Pro Pricing Matrix — Compact multi-tier pricing grid with sliding billing
 * toggle, blurred price swaps, and featured specular rim highlight.
 */
export function ProPricingMatrix({
  tiers,
  annualDiscountLabel = "-20%",
  className = "",
}: ProPricingMatrixProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [billing, setBilling] = React.useState<"monthly" | "annual">("annual")
  const [selectedTier, setSelectedTier] = React.useState<string>(
    tiers.find((t) => t.featured)?.id ?? tiers[0]?.id ?? "",
  )

  return (
    <LayoutGroup id={`rg-ppm-${id}`}>
      <div className={`rg-ppm ${className}`.trim()}>
        <div className="rg-ppm__head">
          <div className="rg-ppm__seg" role="tablist" aria-label="Billing interval">
            {(["monthly", "annual"] as const).map((mode) => {
              const on = billing === mode
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className="rg-ppm__tab"
                  data-active={on ? "on" : undefined}
                  onClick={() => setBilling(mode)}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-bill-pill`}
                      transition={reduced ? INSTANT : TRACK_SPRING}
                      className="rg-ppm__tab-bg"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="rg-ppm__tab-lbl">
                    {mode === "monthly" ? "Monthly" : "Annual"}
                  </span>
                </button>
              )
            })}
          </div>
          <span className="rg-ppm__disc">{annualDiscountLabel}</span>
        </div>

        <div className="rg-ppm__grid">
          {tiers.map((tier) => {
            const price = billing === "annual" ? tier.annual : tier.monthly
            const isSelected = selectedTier === tier.id
            return (
              <div
                key={tier.id}
                className="rg-ppm__card"
                data-featured={tier.featured ? "on" : undefined}
                data-selected={isSelected ? "on" : undefined}
              >
                <div className="rg-ppm__card-top">
                  <span className="rg-ppm__name">{tier.name}</span>
                  {tier.featured ? <span className="rg-ppm__badge">Pro</span> : null}
                </div>

                <div className="rg-ppm__price-row">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`${tier.id}-${price}`}
                      className="rg-ppm__price"
                      initial={reduced ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={reduced ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
                      transition={reduced ? INSTANT : SWAP_SPRING}
                    >
                      ${price}
                    </motion.span>
                  </AnimatePresence>
                  <span className="rg-ppm__per">/mo</span>
                </div>

                <ul className="rg-ppm__list">
                  {tier.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>

                <motion.button
                  type="button"
                  className={`rg-ppm__cta ${tier.featured ? "rg-ppm__cta--hi" : ""}`}
                  aria-pressed={isSelected}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  transition={PRESS_SPRING}
                  onClick={() => setSelectedTier(tier.id)}
                >
                  {isSelected ? "Selected" : `Choose ${tier.name}`}
                </motion.button>
              </div>
            )
          })}
        </div>
      </div>
    </LayoutGroup>
  )
}

export default ProPricingMatrix
