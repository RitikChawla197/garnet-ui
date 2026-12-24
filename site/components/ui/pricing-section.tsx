"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./pricing-section.css"

export interface PricingTier {
  id: string
  name: string
  blurb: string
  /** Per month, billed monthly. */
  monthly: number
  /** Per month, when billed yearly. Omit for a tier with no annual rate. */
  yearly?: number
  cta: string
  popular?: boolean
  /** Keys into the features list, so rows line up across tiers. */
  includes: string[]
}

export interface PricingSectionProps {
  tiers?: PricingTier[]
  /** Every capability, in display order. Each tier opts in by key. */
  features?: { key: string; label: string }[]
  currency?: string
  defaultBilling?: "monthly" | "yearly"
  onChoose?: (tierId: string, billing: "monthly" | "yearly") => void
  className?: string
}

const TIERS: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    blurb: "Everything you need to evaluate it properly.",
    monthly: 0,
    yearly: 0,
    cta: "Start building",
    includes: ["components", "templates", "updates"],
  },
  {
    id: "team",
    name: "Team",
    blurb: "For a product team shipping on a shared design system.",
    monthly: 29,
    yearly: 23,
    cta: "Start free trial",
    popular: true,
    includes: ["components", "templates", "updates", "seats", "figma", "support"],
  },
  {
    id: "company",
    name: "Company",
    blurb: "Procurement, invoicing and a named contact.",
    monthly: 89,
    yearly: 72,
    cta: "Talk to us",
    includes: ["components", "templates", "updates", "seats", "figma", "support", "sso", "sla"],
  },
]

const FEATURES = [
  { key: "components", label: "Every component" },
  { key: "templates", label: "Every template" },
  { key: "updates", label: "Updates for life" },
  { key: "seats", label: "Unlimited seats" },
  { key: "figma", label: "Figma library" },
  { key: "support", label: "Priority support" },
  { key: "sso", label: "SSO and SCIM" },
  { key: "sla", label: "99.9% uptime SLA" },
]

function Check({ on }: { on: boolean }) {
  return on ? (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="rg-pr__tick">
      <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="rg-pr__dash">
      <path d="M4 8 H12" fill="none" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function PricingSection({
  tiers = TIERS,
  features = FEATURES,
  currency = "$",
  defaultBilling = "monthly",
  onChoose,
  className,
}: PricingSectionProps) {
  const [billing, setBilling] = React.useState(defaultBilling)
  const reduce = useReducedMotion()
  const yearly = billing === "yearly"

  /**
   * The saving is computed from the tiers rather than written on the badge.
   * Hardcoding "save 20%" is how pricing pages end up lying after someone
   * edits a number and forgets the copy.
   */
  const saving = React.useMemo(() => {
    const paid = tiers.filter((t) => t.monthly > 0 && t.yearly !== undefined)
    if (!paid.length) return 0
    const off = paid.map((t) => 1 - (t.yearly as number) / t.monthly)
    return Math.round(Math.min(...off) * 100)
  }, [tiers])

  return (
    <section className={["rg-pr", className].filter(Boolean).join(" ")}>
      <div className="rg-pr__head">
        <h2>Pricing that stops at the number</h2>
        <p>No per-seat maths, no quote form to see a price.</p>

        <div className="rg-pr__toggle" role="group" aria-label="Billing period">
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBilling(b)}
              aria-pressed={billing === b}
              data-on={billing === b || undefined}
            >
              {b === "monthly" ? "Monthly" : "Yearly"}
              {b === "yearly" && saving > 0 ? (
                <span className="rg-pr__save">save {saving}%</span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-pr__grid">
        {tiers.map((t) => {
          const price = yearly && t.yearly !== undefined ? t.yearly : t.monthly
          const billed = yearly && t.yearly !== undefined ? t.yearly * 12 : null
          return (
            <article key={t.id} className="rg-pr__card" data-popular={t.popular || undefined}>
              {t.popular ? (
                <span className="rg-pr__badge">
                  Most popular
                  {/* The visual accent alone does not reach a screen reader,
                      so the same fact is said in the heading below too. */}
                </span>
              ) : null}

              <h3>
                {t.name}
                {t.popular ? <span className="rg-sr">, most popular</span> : null}
              </h3>
              <p className="rg-pr__blurb">{t.blurb}</p>

              <div className="rg-pr__price">
                <span className="rg-pr__cur">{currency}</span>
                <motion.span
                  key={price}
                  className="rg-pr__num"
                  initial={reduce ? false : { y: yearly ? 10 : -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }}
                >
                  {price}
                </motion.span>
                <span className="rg-pr__per">{price === 0 ? "forever" : "per month"}</span>
              </div>

              {/**
               * The line everyone leaves out. "$23/month billed yearly" is
               * not the same promise as "$23 a month", and a buyer finding
               * out at checkout is the reason pricing pages get distrusted.
               */}
              <p className="rg-pr__billed">
                {billed ? `${currency}${billed} billed once a year` : price === 0 ? "No card required" : "Billed monthly, cancel any time"}
              </p>

              <button
                type="button"
                className="rg-pr__cta"
                onClick={() => onChoose?.(t.id, billing)}
              >
                {t.cta}
              </button>

              <ul className="rg-pr__list">
                {features.map((f) => {
                  const on = t.includes.includes(f.key)
                  return (
                    <li key={f.key} data-off={!on || undefined}>
                      <Check on={on} />
                      <span>{f.label}</span>
                    </li>
                  )
                })}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default PricingSection
