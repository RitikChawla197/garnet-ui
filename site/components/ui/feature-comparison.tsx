"use client"

import * as React from "react"
import "./feature-comparison.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type FeatureCellValue = boolean | "partial" | string

export interface FeatureComparisonRow {
  id: string
  feature: string
  hint?: string
  primary: FeatureCellValue
  competitor: FeatureCellValue
}

export interface FeatureComparisonProps {
  /** Primary product column header. */
  productLabel?: string
  /** Optional small pill badge next to productLabel (e.g. "You" or "Pro"). */
  productBadge?: string
  /** Competitor column header. */
  competitorLabel?: string
  rows: FeatureComparisonRow[]
  /** Allow toggling between All rows and rows where primary beats competitor. */
  filterable?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function CheckGlyph({ highlight, reduce }: { highlight: boolean; reduce: boolean | null }) {
  return (
    <span className="rg-fc__glyph rg-fc__glyph--ok" data-hi={highlight ? "on" : undefined} aria-label="Included">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
        <motion.path
          d="M3.5 8.4 L6.7 11.4 L12.5 4.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduce ? INSTANT : { duration: 0.28, ease: EASE_OUT }}
        />
      </svg>
    </span>
  )
}

function CrossGlyph() {
  return (
    <span className="rg-fc__glyph rg-fc__glyph--no" aria-label="Not included">
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
        <path
          d="M4.8 4.8 L11.2 11.2 M11.2 4.8 L4.8 11.2"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

function CellDisplay({
  value,
  highlight,
  reduce,
}: {
  value: FeatureCellValue
  highlight: boolean
  reduce: boolean | null
}) {
  if (value === true) return <CheckGlyph highlight={highlight} reduce={reduce} />
  if (value === false) return <CrossGlyph />
  if (value === "partial") return <span className="rg-fc__pill rg-fc__pill--warn">Partial</span>
  return (
    <span className="rg-fc__pill" data-hi={highlight ? "on" : undefined}>
      {value}
    </span>
  )
}

function isAdvantage(row: FeatureComparisonRow): boolean {
  if (row.primary === true && row.competitor !== true) return true
  if (typeof row.primary === "string" && row.primary !== row.competitor && row.competitor !== true) return true
  return false
}

export function FeatureComparison({
  productLabel = "Garnet",
  productBadge = "Included",
  competitorLabel = "Others",
  rows,
  filterable = true,
  className = "",
}: FeatureComparisonProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [filter, setFilter] = React.useState<"all" | "wins">("all")
  const [hoverRow, setHoverRow] = React.useState<string | null>(null)

  const visibleRows = React.useMemo(
    () => (filter === "wins" ? rows.filter(isAdvantage) : rows),
    [filter, rows],
  )

  return (
    <div className={`rg-fc ${className}`}>
      <div className="rg-fc__head">
        <div className="rg-fc__col-head rg-fc__col-head--feature">
          {filterable ? (
            <div className="rg-fc__tabs" role="tablist" aria-label="Filter comparison rows">
              {(["all", "wins"] as const).map((tab) => {
                const active = filter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className="rg-fc__tab"
                    data-active={active ? "on" : undefined}
                    onClick={() => setFilter(tab)}
                  >
                    {active && (
                      <motion.span
                        layoutId={`rg-fc-tab-${scopeId}`}
                        className="rg-fc__tab-pill"
                        transition={reduce ? INSTANT : TRACK}
                      />
                    )}
                    <span className="rg-fc__tab-label">
                      {tab === "all" ? "All" : "Advantages"}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="rg-fc__label">Capability</span>
          )}
        </div>

        <div className="rg-fc__col-head rg-fc__col-head--primary">
          <span className="rg-fc__prod">{productLabel}</span>
          {productBadge && <span className="rg-fc__badge">{productBadge}</span>}
        </div>

        <div className="rg-fc__col-head rg-fc__col-head--comp">
          <span className="rg-fc__comp">{competitorLabel}</span>
        </div>
      </div>

      <div className="rg-fc__body" role="table" aria-label={`${productLabel} vs ${competitorLabel}`} onMouseLeave={() => setHoverRow(null)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {visibleRows.map((row) => {
            const isHovered = hoverRow === row.id
            return (
              <motion.div
                key={row.id}
                role="row"
                className="rg-fc__row"
                initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0, transition: INSTANT } : { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.14 } }}
                transition={reduce ? INSTANT : SWAP}
                onMouseEnter={() => setHoverRow(row.id)}
              >
                {isHovered && (
                  <motion.span
                    layoutId={`rg-fc-hover-${scopeId}`}
                    className="rg-fc__row-bg"
                    transition={reduce ? INSTANT : TRACK}
                    aria-hidden="true"
                  />
                )}
                <div className="rg-fc__cell rg-fc__cell--feature" role="rowheader">
                  <span className="rg-fc__feat">{row.feature}</span>
                  {row.hint && <span className="rg-fc__hint">{row.hint}</span>}
                </div>
                <div className="rg-fc__cell rg-fc__cell--primary" role="cell">
                  <CellDisplay value={row.primary} highlight reduce={reduce} />
                </div>
                <div className="rg-fc__cell rg-fc__cell--comp" role="cell">
                  <CellDisplay value={row.competitor} highlight={false} reduce={reduce} />
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default FeatureComparison
