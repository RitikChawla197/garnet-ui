"use client"

import * as React from "react"
import "./usage-pricing-card.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface UsagePricingCardProps {
  tierName?: string
  badge?: string
  baseMonthly?: number
  perSeatMonthly?: number
  annualDiscountPct?: number
  minSeats?: number
  maxSeats?: number
  defaultSeats?: number
  ctaLabel?: string
  onSelect?: (seats: number, billing: "monthly" | "annual", total: number) => void
  /** Drive billing cadence from outside. Omit to let the card own it. */
  billing?: "monthly" | "annual"
  onBillingChange?: (billing: "monthly" | "annual") => void
  /** Hide the in-card Mo/Yr switch when an external control drives billing. */
  hideBillingToggle?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Usage Pricing Card — Dynamic seat-scaled pricing tier with Monthly/Annual pill
 * switcher, dotted stepped range slider, live total recomputation, and info hint.
 */
export function UsagePricingCard({
  tierName = "Professional",
  badge = "Scale",
  baseMonthly = 38,
  perSeatMonthly = 20,
  annualDiscountPct = 10,
  minSeats = 1,
  maxSeats = 20,
  defaultSeats = 3,
  ctaLabel = "Start 14-day trial",
  onSelect,
  billing: billingProp,
  onBillingChange,
  hideBillingToggle = false,
  className = "",
}: UsagePricingCardProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [billingState, setBillingState] = React.useState<"monthly" | "annual">("annual")
  const billing = billingProp ?? billingState
  const setBilling = React.useCallback(
    (next: "monthly" | "annual") => {
      if (billingProp === undefined) setBillingState(next)
      onBillingChange?.(next)
    },
    [billingProp, onBillingChange],
  )
  const [seats, setSeats] = React.useState(defaultSeats)
  const [showInfo, setShowInfo] = React.useState(false)
  const [selected, setSelected] = React.useState(false)

  const monthlyTotal = baseMonthly + Math.max(0, seats - 1) * perSeatMonthly
  const annualTotal = Math.round(monthlyTotal * 12 * (1 - annualDiscountPct / 100))
  const displayPrice = billing === "annual" ? annualTotal : monthlyTotal
  const fillPct = ((seats - minSeats) / Math.max(1, maxSeats - minSeats)) * 100

  return (
    <LayoutGroup id={`rg-upc-${id}`}>
      <div className={`rg-upc ${className}`.trim()}>
        <div className="rg-upc__top">
          <div className="rg-upc__title-row">
            <span className="rg-upc__name">{tierName}</span>
            <span className="rg-upc__badge">{badge}</span>
          </div>

          {hideBillingToggle ? null : (
          <div className="rg-upc__seg" role="tablist" aria-label="Billing cadence">
            {(["monthly", "annual"] as const).map((mode) => {
              const on = billing === mode
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className="rg-upc__tab"
                  data-active={on ? "on" : undefined}
                  onClick={() => setBilling(mode)}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-upc-pill`}
                      transition={reduced ? INSTANT : TRACK_SPRING}
                      className="rg-upc__tab-bg"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="rg-upc__tab-lbl">
                    {mode === "monthly" ? "Mo" : `Yr -${annualDiscountPct}%`}
                  </span>
                </button>
              )
            })}
          </div>
          )}
        </div>

        <div className="rg-upc__price-row">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${billing}-${displayPrice}`}
              className="rg-upc__price"
              initial={reduced ? false : { y: 6, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -6, opacity: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
            >
              ${displayPrice.toLocaleString()}
            </motion.span>
          </AnimatePresence>
          <span className="rg-upc__per">/{billing === "annual" ? "year" : "month"}</span>
        </div>

        <div className="rg-upc__slider-box">
          <div className="rg-upc__seat-head">
            <span className="rg-upc__seat-lbl">
              <strong>{seats}</strong> {seats === 1 ? "seat included" : "seats included"}
            </span>
            <button
              type="button"
              className="rg-upc__info-btn"
              aria-expanded={showInfo}
              aria-label="Seat pricing details"
              onClick={() => setShowInfo((v) => !v)}
            >
              i
            </button>
          </div>

          <div className="rg-upc__track-wrap">
            <div className="rg-upc__track">
              <div className="rg-upc__fill" style={{ width: `${fillPct}%` }} />
            </div>
            <div className="rg-upc__dots" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, idx) => {
                const tickSeat = minSeats + ((maxSeats - minSeats) * idx) / 9
                return (
                  <span
                    key={idx}
                    className="rg-upc__dot"
                    data-lit={seats >= tickSeat ? "on" : undefined}
                  />
                )
              })}
            </div>
            <span
              className="rg-upc__thumb"
              style={{ left: `calc(${fillPct}% - ${(fillPct / 100) * 12}px)` }}
              aria-hidden="true"
            />
            <input
              type="range"
              min={minSeats}
              max={maxSeats}
              step={1}
              value={seats}
              aria-label="Included team seats"
              className="rg-upc__range"
              onChange={(e) => setSeats(Number(e.target.value))}
            />
          </div>

          <AnimatePresence initial={false}>
            {showInfo ? (
              <motion.p
                className="rg-upc__hint"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reduced ? 0 : 0.16 }}
              >
                ${perSeatMonthly}/mo per extra agent seat · cancel or rescale anytime.
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          className="rg-upc__cta"
          aria-pressed={selected}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={reduced ? INSTANT : PRESS_SPRING}
          onClick={() => {
            setSelected(true)
            onSelect?.(seats, billing, displayPrice)
          }}
        >
          {selected ? `Selected (${seats} seats)` : ctaLabel}
        </motion.button>
      </div>
    </LayoutGroup>
  )
}

export default UsagePricingCard
