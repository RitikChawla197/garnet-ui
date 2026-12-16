"use client"

import * as React from "react"
import "./pricing-table.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PricingTier {
  id: string
  name: string
  tagline?: string
  monthlyPrice: number
  yearlyPrice: number
  badge?: string
  highlighted?: boolean
  ctaLabel?: string
  features: string[]
}

export interface PricingTableProps {
  tiers: PricingTier[]
  defaultBilling?: "monthly" | "yearly"
  yearlyDiscountLabel?: string
  onSelectTier?: (tier: PricingTier, billing: "monthly" | "yearly") => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function PricingTable({
  tiers,
  defaultBilling = "yearly",
  yearlyDiscountLabel = "-20%",
  onSelectTier,
  className = "",
}: PricingTableProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [billing, setBilling] = React.useState<"monthly" | "yearly">(defaultBilling)
  const [pickedId, setPickedId] = React.useState<string | null>(null)

  return (
    <div className={`rg-pt ${className}`}>
      <div className="rg-pt__bar">
        <div className="rg-pt__toggle" role="tablist" aria-label="Billing interval">
          {(["monthly", "yearly"] as const).map((mode) => {
            const on = billing === mode
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={on}
                className="rg-pt__tab"
                data-active={on ? "on" : undefined}
                onClick={() => setBilling(mode)}
              >
                {on && (
                  <motion.span
                    layoutId={`rg-pt-pill-${scopeId}`}
                    className="rg-pt__tab-bg"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-pt__tab-lbl">
                  {mode === "monthly" ? "Monthly" : "Yearly"}
                  {mode === "yearly" && yearlyDiscountLabel && (
                    <span className="rg-pt__disc">{yearlyDiscountLabel}</span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rg-pt__grid" data-cols={Math.min(3, tiers.length)}>
        {tiers.map((tier) => {
          const price = billing === "monthly" ? tier.monthlyPrice : tier.yearlyPrice
          const picked = pickedId === tier.id
          return (
            <div
              key={tier.id}
              className="rg-pt__card"
              data-hi={tier.highlighted ? "on" : undefined}
            >
              <div className="rg-pt__top">
                <div className="rg-pt__name-row">
                  <span className="rg-pt__name">{tier.name}</span>
                  {tier.badge && <span className="rg-pt__badge">{tier.badge}</span>}
                </div>
                {tier.tagline && <p className="rg-pt__tag">{tier.tagline}</p>}
              </div>

              <div className="rg-pt__price-row">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={`${tier.id}-${billing}`}
                    className="rg-pt__price"
                    initial={reduce ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
                    transition={reduce ? INSTANT : SWAP}
                  >
                    ${price}
                  </motion.span>
                </AnimatePresence>
                <span className="rg-pt__per">/mo</span>
              </div>

              <ul className="rg-pt__feats">
                {tier.features.map((feat) => (
                  <li key={feat} className="rg-pt__feat">
                    <svg className="rg-pt__chk" viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
                      <path d="M3.5 8.5 L6.7 11.4 L12.5 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                type="button"
                className={`rg-pt__cta ${tier.highlighted ? "rg-pt__cta--hi" : ""}`}
                onClick={() => {
                  setPickedId(tier.id)
                  onSelectTier?.(tier, billing)
                }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
              >
                {picked ? "Selected" : tier.ctaLabel ?? `Choose ${tier.name}`}
              </motion.button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PricingTable
