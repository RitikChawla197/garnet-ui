"use client"

import * as React from "react"
import "./cost-usage-dashboard.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type CostDimension = "team" | "model" | "user"
export type CostPeriod = "7d" | "30d"

export interface CostBreakdownItem {
  id: string
  label: string
  dimension: CostDimension
  spend7d: number
  spend30d: number
  calls?: number
}

export interface CostUsageDashboardProps {
  items: CostBreakdownItem[]
  /** Budget ceiling for 7d period in USD. Defaults to 650. */
  budget7d?: number
  /** Budget ceiling for 30d period in USD. Defaults to 2000. */
  budget30d?: number
  /** Percentage of budget triggering warning alert pill. Defaults to 80. */
  alertThresholdPct?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function CostUsageDashboard({
  items,
  budget7d = 650,
  budget30d = 2000,
  alertThresholdPct = 80,
  className = "",
}: CostUsageDashboardProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [dim, setDim] = React.useState<CostDimension>("team")
  const [period, setPeriod] = React.useState<CostPeriod>("30d")

  const rows = React.useMemo(() => {
    return items
      .filter((it) => it.dimension === dim)
      .map((it) => ({
        ...it,
        amount: period === "7d" ? it.spend7d : it.spend30d,
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [items, dim, period])

  const totalSpend = React.useMemo(
    () => rows.reduce((sum, r) => sum + r.amount, 0),
    [rows],
  )
  const budget = period === "7d" ? budget7d : budget30d
  const pct = Math.min(100, Math.round((totalSpend / Math.max(1, budget)) * 100))
  const status = pct >= 95 ? "critical" : pct >= alertThresholdPct ? "warn" : "ok"

  return (
    <div className={`rg-cud ${className}`}>
      <div className="rg-cud__top">
        <div className="rg-cud__tabs" role="tablist" aria-label="Spend dimension">
          {(["team", "model", "user"] as const).map((d) => {
            const on = dim === d
            return (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={on}
                className="rg-cud__tab"
                data-active={on ? "on" : undefined}
                onClick={() => setDim(d)}
              >
                {on && (
                  <motion.span
                    layoutId={`rg-cud-dim-${scopeId}`}
                    className="rg-cud__tab-bg"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-cud__tab-lbl">{d[0].toUpperCase() + d.slice(1)}</span>
              </button>
            )
          })}
        </div>

        <div className="rg-cud__tabs" role="tablist" aria-label="Spend period">
          {(["7d", "30d"] as const).map((p) => {
            const on = period === p
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={on}
                className="rg-cud__tab"
                data-active={on ? "on" : undefined}
                onClick={() => setPeriod(p)}
              >
                {on && (
                  <motion.span
                    layoutId={`rg-cud-per-${scopeId}`}
                    className="rg-cud__tab-bg"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-cud__tab-lbl">{p}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rg-cud__budget">
        <div className="rg-cud__budget-row">
          <div className="rg-cud__total-wrap">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${dim}-${period}-${totalSpend}`}
                className="rg-cud__total"
                initial={reduce ? false : { y: 5, opacity: 0, filter: "blur(3px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                ${totalSpend.toLocaleString()}
              </motion.span>
            </AnimatePresence>
            <span className="rg-cud__cap">/ ${budget.toLocaleString()} cap</span>
          </div>

          <span className="rg-cud__alert" data-status={status}>
            {status === "critical"
              ? `${pct}% · Budget alert`
              : status === "warn"
                ? `${pct}% · Near limit`
                : `${pct}% used`}
          </span>
        </div>

        <div className="rg-cud__track">
          <span
            className="rg-cud__marker"
            style={{ left: `${Math.min(98, alertThresholdPct)}%` }}
            title={`${alertThresholdPct}% alert threshold`}
            aria-hidden="true"
          />
          <motion.span
            className="rg-cud__bar"
            data-status={status}
            animate={{ width: `${pct}%` }}
            transition={reduce ? INSTANT : { duration: 0.35, ease: EASE_OUT }}
          />
        </div>
      </div>

      <div className="rg-cud__list">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((row) => {
            const share = Math.round((row.amount / Math.max(1, totalSpend)) * 100)
            return (
              <motion.div
                key={`${dim}-${period}-${row.id}`}
                className="rg-cud__row"
                initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <div className="rg-cud__rleft">
                  <span className="rg-cud__rname">{row.label}</span>
                  {row.calls !== undefined && (
                    <span className="rg-cud__rcalls">{row.calls.toLocaleString()} calls</span>
                  )}
                </div>
                <div className="rg-cud__rmid">
                  <motion.span
                    className="rg-cud__rbar"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: Math.max(0.06, share / 100) }}
                    transition={reduce ? INSTANT : { duration: 0.35, ease: EASE_OUT }}
                  />
                </div>
                <span className="rg-cud__ramt">${row.amount.toLocaleString()}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default CostUsageDashboard
