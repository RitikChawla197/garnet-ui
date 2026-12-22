"use client"

import * as React from "react"
import "./order-summary.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface OrderLine {
  id: string
  name: string
  /** Variant, size, colour — whatever distinguishes this line. */
  meta?: string
  qty: number
  /** Price for one unit, in major units (12.5 = £12.50). */
  unitPrice: number
}

export interface OrderSummaryProps {
  lines: OrderLine[]
  /** ISO 4217 code. */
  currency?: string
  /**
   * Fixed by default rather than read from the browser: the server and the
   * client must format identically or the first paint mismatches.
   */
  locale?: string
  discount?: { label: string; amount: number }
  /** A number, or "free" to show the saving explicitly. */
  shipping?: number | "free"
  /** Fraction, not percent — 0.2 is 20%. */
  taxRate?: number
  taxLabel?: string
  /** Collapse the line items behind a toggle, for tight columns. */
  collapsible?: boolean
  defaultOpen?: boolean
  footnote?: string
  className?: string
}

export function OrderSummary({
  lines,
  currency = "USD",
  locale = "en-US",
  discount,
  shipping = 0,
  taxRate,
  taxLabel = "Tax",
  collapsible = false,
  defaultOpen = true,
  footnote,
  className,
}: OrderSummaryProps) {
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(defaultOpen)

  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency],
  )
  const fmt = React.useCallback((n: number) => money.format(n), [money])

  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0)
  const off = discount ? Math.min(discount.amount, subtotal) : 0
  const ship = shipping === "free" ? 0 : shipping
  const taxed = subtotal - off + ship
  const tax = taxRate ? taxed * taxRate : 0
  const total = taxed + tax

  const count = lines.reduce((n, l) => n + l.qty, 0)

  return (
    <div className={["rg-sum", className].filter(Boolean).join(" ")}>
      <div className="rg-sum__head">
        <h3 className="rg-sum__title">Order summary</h3>
        {collapsible ? (
          <button
            type="button"
            className="rg-sum__toggle"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Hide" : "Show"} {count} {count === 1 ? "item" : "items"}
            <motion.svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
              animate={{ rotate: open ? 180 : 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }}
            >
              <path d="M4 6.5 8 10.5l4-4" />
            </motion.svg>
          </button>
        ) : (
          <span className="rg-sum__count">
            {count} {count === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.ul
            className="rg-sum__lines"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {lines.map((l) => (
              <li key={l.id} className="rg-sum__line">
                <span className="rg-sum__qty" aria-hidden="true">
                  {l.qty}
                </span>
                <span className="rg-sum__desc">
                  <span className="rg-sum__name">{l.name}</span>
                  {l.meta ? <span className="rg-sum__meta">{l.meta}</span> : null}
                </span>
                <span className="rg-sum__amount">
                  <span className="rg-sr">
                    {l.qty} × {l.name},{" "}
                  </span>
                  {fmt(l.unitPrice * l.qty)}
                </span>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <dl className="rg-sum__totals">
        <div className="rg-sum__row">
          <dt>Subtotal</dt>
          <dd>{fmt(subtotal)}</dd>
        </div>

        <AnimatePresence initial={false}>
          {discount && off > 0 ? (
            <motion.div
              className="rg-sum__row"
              data-tone="credit"
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <dt>{discount.label}</dt>
              <dd>−{fmt(off)}</dd>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="rg-sum__row">
          <dt>Shipping</dt>
          <dd>{shipping === "free" ? <span className="rg-sum__free">Free</span> : fmt(ship)}</dd>
        </div>

        {taxRate ? (
          <div className="rg-sum__row">
            <dt>{taxLabel}</dt>
            <dd>{fmt(tax)}</dd>
          </div>
        ) : null}
      </dl>

      {/* Announced because the quantity stepper above it can change this
          number without the total ever receiving focus. */}
      <div className="rg-sum__total" aria-live="polite">
        <span className="rg-sum__total-label">Total</span>
        <span className="rg-sum__total-value">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={total}
              initial={reduce ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: -12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 480, damping: 36, mass: 0.7 }}
            >
              {fmt(total)}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      {footnote ? <p className="rg-sum__foot">{footnote}</p> : null}
    </div>
  )
}

export default OrderSummary
