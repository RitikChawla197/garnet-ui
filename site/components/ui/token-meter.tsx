"use client"

import * as React from "react"
import "./token-meter.css"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

export interface TokenMeterProps {
  /** Tokens consumed so far. */
  used: number
  /** Context window or budget. */
  limit: number
  label?: string
  /** Cost in the unit of your choice, e.g. 0.42 → "$0.42". Omit to hide. */
  cost?: number
  currency?: string
  /** Fraction at which the meter turns amber, then red. Default 0.75 / 0.92. */
  warnAt?: number
  dangerAt?: number
  className?: string
}

const fmt = new Intl.NumberFormat("en-US")

function formatCost(value: number) {
  if (value > 0 && value < 0.01) return value.toFixed(4)
  return value.toFixed(2)
}

export function TokenMeter({
  used,
  limit,
  label = "Context",
  cost,
  currency = "$",
  warnAt = 0.75,
  dangerAt = 0.92,
  className = "",
}: TokenMeterProps) {
  const reduce = useReducedMotion()
  const rawPct = limit > 0 ? used / limit : 0
  const barPct = Math.max(0, Math.min(1, rawPct))
  const displayPct = Math.round(Math.max(0, rawPct) * 100)
  const level = rawPct >= dangerAt ? "danger" : rawPct >= warnAt ? "warn" : "ok"

  // Count the number up rather than snapping to it.
  const raw = useMotionValue(0)
  const spring = useSpring(raw, { stiffness: 90, damping: 22, mass: 0.7 })
  const shown = useTransform(spring, (v) => fmt.format(Math.round(v)))
  // Must not branch on `reduce` during render — it differs between server and client.
  const [text, setText] = React.useState(fmt.format(0))

  React.useEffect(() => {
    if (reduce) {
      setText(fmt.format(used))
      return
    }
    raw.set(used)
    return shown.on("change", setText)
  }, [used, raw, shown, reduce])

  return (
    <div className={`rg-meter rg-meter--${level} ${className}`} data-level={level}>
      <div className="rg-meter__head">
        <span className="rg-meter__label">{label}</span>
        <span className="rg-meter__count">
          <span className="rg-meter__used">{text}</span>
          <span className="rg-meter__limit"> / {fmt.format(limit)}</span>
        </span>
      </div>

      <div
        className="rg-meter__track"
        role="progressbar"
        aria-valuenow={Math.round(barPct * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} usage`}
      >
        <motion.div
          className="rg-meter__fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: barPct }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 20, mass: 0.8 }}
        >
          {/* CSS disables the sweep under prefers-reduced-motion; keep the node so SSR matches. */}
          <span className="rg-meter__gloss" aria-hidden />
        </motion.div>
        <span className="rg-meter__ticks" aria-hidden />
      </div>

      <div className="rg-meter__foot">
        <span className="rg-meter__pct">{displayPct}% used</span>
        {cost != null && (
          <span className="rg-meter__cost">
            {currency}
            {formatCost(cost)}
          </span>
        )}
      </div>
    </div>
  )
}

export default TokenMeter
