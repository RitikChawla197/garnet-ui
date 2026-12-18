"use client"

import * as React from "react"
import "./budget-burn-forecast.css"
import { motion, useReducedMotion } from "motion/react"

export interface BurnPoint {
  /** Axis label, e.g. a day number or date. */
  label: string
  /** Cumulative spend at this point, not the daily delta. */
  spend: number
}

export interface BudgetBurnForecastProps {
  /** The budget for the whole period. */
  budget: number
  /** Cumulative spend so far, oldest first. */
  points: BurnPoint[]
  /** Length of the period in the same unit as points. */
  periodLength: number
  currency?: string
  title?: string
  /** Run rate is averaged over this many trailing points. Defaults to 7. */
  window?: number
  className?: string
}

const fmt = (n: number, currency: string) =>
  `${currency}${Math.round(n).toLocaleString("en-US")}`

export function BudgetBurnForecast({
  budget,
  points,
  periodLength,
  currency = "$",
  title = "Budget burn",
  window: runWindow = 7,
  className = "",
}: BudgetBurnForecastProps) {
  const reduced = Boolean(useReducedMotion())

  const model = React.useMemo(() => {
    if (points.length === 0 || periodLength <= 0 || budget <= 0) return null

    const spent = points[points.length - 1].spend
    const elapsed = points.length
    const remaining = Math.max(0, periodLength - elapsed)

    // run rate from the trailing window, so a spike last week does not dominate
    const from = Math.max(0, points.length - 1 - runWindow)
    const span = points.length - 1 - from
    const delta = span > 0 ? points[points.length - 1].spend - points[from].spend : spent
    const rate = span > 0 ? delta / span : spent

    const forecast = spent + rate * remaining
    const variance = forecast - budget
    const level = variance > budget * 0.05 ? "over" : variance > 0 ? "tight" : "under"
    const pacing = (spent / budget) / (elapsed / periodLength)

    return { spent, elapsed, remaining, rate, forecast, variance, level, pacing }
  }, [points, periodLength, budget, runWindow])

  const geometry = React.useMemo(() => {
    if (!model) return null
    const W = 100
    const H = 46
    const top = Math.max(budget, model.forecast) * 1.06
    const x = (i: number) => (i / Math.max(1, periodLength - 1)) * W
    const y = (v: number) => H - (v / top) * H

    const actual = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(2)},${y(p.spend).toFixed(2)}`).join(" ")
    const lastX = x(points.length - 1)
    const lastY = y(points[points.length - 1].spend)
    const projected = `M${lastX.toFixed(2)},${lastY.toFixed(2)} L${W},${y(model.forecast).toFixed(2)}`
    const area = `${actual} L${lastX.toFixed(2)},${H} L0,${H} Z`
    const budgetY = y(budget)

    return { W, H, actual, projected, area, budgetY, lastX, lastY }
  }, [model, points, periodLength, budget])

  if (!model || !geometry) return null

  return (
    <div className={`rg-bbf ${className}`.trim()} data-level={model.level}>
      <div className="rg-bbf__head">
        <div className="rg-bbf__titles">
          <span className="rg-bbf__title">{title}</span>
          <span className="rg-bbf__sub">
            day {model.elapsed} of {periodLength}
          </span>
        </div>
        <span className="rg-bbf__pill" data-level={model.level}>
          {model.level === "over" ? "Over budget" : model.level === "tight" ? "Tight" : "On track"}
        </span>
      </div>

      <div className="rg-bbf__chart">
        <svg viewBox={`0 0 ${geometry.W} ${geometry.H}`} preserveAspectRatio="none" aria-hidden>
          <path className="rg-bbf__area" d={geometry.area} />
          <line
            className="rg-bbf__budget"
            x1="0"
            x2={geometry.W}
            y1={geometry.budgetY}
            y2={geometry.budgetY}
          />
          <motion.path
            className="rg-bbf__line"
            d={geometry.actual}
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            className="rg-bbf__projection"
            d={geometry.projected}
            initial={reduced ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 0.6, delay: 0.8, ease: "easeOut" }}
          />
          <circle className="rg-bbf__dot" cx={geometry.lastX} cy={geometry.lastY} r="1.3" />
        </svg>
        <span className="rg-bbf__budget-tag" style={{ top: `${(geometry.budgetY / geometry.H) * 100}%` }}>
          budget {fmt(budget, currency)}
        </span>
      </div>

      <dl className="rg-bbf__stats">
        <div>
          <dt>Spent</dt>
          <dd>{fmt(model.spent, currency)}</dd>
        </div>
        <div>
          <dt>Run rate</dt>
          <dd>
            {fmt(model.rate, currency)}
            <span className="rg-bbf__unit">/day</span>
          </dd>
        </div>
        <div>
          <dt>Forecast</dt>
          <dd className="rg-bbf__forecast">{fmt(model.forecast, currency)}</dd>
        </div>
        <div>
          <dt>{model.variance >= 0 ? "Over by" : "Under by"}</dt>
          <dd className="rg-bbf__variance">{fmt(Math.abs(model.variance), currency)}</dd>
        </div>
      </dl>

      <p className="rg-bbf__note">
        Pacing at {(model.pacing * 100).toFixed(0)}% of budget per unit of time, averaged over the last{" "}
        {Math.min(runWindow, points.length - 1)} days.
      </p>
    </div>
  )
}

export default BudgetBurnForecast
