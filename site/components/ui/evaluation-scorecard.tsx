"use client"

import * as React from "react"
import "./evaluation-scorecard.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface EvalCriterion {
  id: string
  label: string
  weight: number
}

export interface EvalVersionData {
  id: string
  label: string
  scores: Record<string, number>
}

export interface EvaluationScorecardProps {
  criteria: EvalCriterion[]
  versions: EvalVersionData[]
  defaultVersionId?: string
  passThreshold?: number
  onScoreChange?: (versionId: string, criterionId: string, score: number) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

function computeWeightedPct(criteria: EvalCriterion[], scores: Record<string, number>): number {
  const totalWeight = criteria.reduce((acc, c) => acc + c.weight, 0) || 1
  const weighted = criteria.reduce((acc, c) => acc + ((scores[c.id] ?? 0) / 5) * c.weight, 0)
  return Math.round((weighted / totalWeight) * 100)
}

export function EvaluationScorecard({
  criteria,
  versions,
  defaultVersionId,
  passThreshold = 80,
  onScoreChange,
  className = "",
}: EvaluationScorecardProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()

  const [activeVersionId, setActiveVersionId] = React.useState(
    defaultVersionId ?? versions[versions.length - 1]?.id ?? "",
  )
  const [scoreMap, setScoreMap] = React.useState<Record<string, Record<string, number>>>(() => {
    const out: Record<string, Record<string, number>> = {}
    for (const v of versions) out[v.id] = { ...v.scores }
    return out
  })

  const activeVersion = versions.find((v) => v.id === activeVersionId) ?? versions[0]
  const baselineVersion = versions.find((v) => v.id !== activeVersion?.id) ?? activeVersion

  const currentScores = (activeVersion && scoreMap[activeVersion.id]) || {}
  const baseScores = (baselineVersion && scoreMap[baselineVersion.id]) || {}

  const currentPct = computeWeightedPct(criteria, currentScores)
  const basePct = computeWeightedPct(criteria, baseScores)
  const delta = currentPct - basePct
  const passingCount = criteria.filter((c) => (currentScores[c.id] ?? 0) >= 4).length
  const shipReady = currentPct >= passThreshold

  const updateScore = (criterionId: string, score: number) => {
    if (!activeVersion) return
    setScoreMap((prev) => ({
      ...prev,
      [activeVersion.id]: {
        ...(prev[activeVersion.id] ?? {}),
        [criterionId]: score,
      },
    }))
    onScoreChange?.(activeVersion.id, criterionId, score)
  }

  if (!activeVersion) return null

  return (
    <div className={`rg-evl ${className}`}>
      <div className="rg-evl__head">
        <div className="rg-evl__versions" role="tablist" aria-label="Evaluated versions">
          {versions.map((ver) => {
            const active = ver.id === activeVersion.id
            return (
              <button
                key={ver.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-evl__ver"
                data-active={active ? "on" : undefined}
                onClick={() => setActiveVersionId(ver.id)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-evl-ver-${scopeId}`}
                    className="rg-evl__ver-bg"
                    transition={reduce ? INSTANT : TRACK}
                    aria-hidden="true"
                  />
                )}
                <span className="rg-evl__ver-label">{ver.label}</span>
              </button>
            )
          })}
        </div>

        <div className="rg-evl__agg">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${activeVersion.id}-${currentPct}`}
              className="rg-evl__pct"
              initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              {currentPct}%
            </motion.span>
          </AnimatePresence>
          {baselineVersion.id !== activeVersion.id && (
            <span
              className="rg-evl__delta"
              data-sign={delta > 0 ? "pos" : delta < 0 ? "neg" : "flat"}
            >
              {delta > 0 ? `+${delta}%` : `${delta}%`} vs {baselineVersion.label}
            </span>
          )}
        </div>
      </div>

      <div className="rg-evl__rows">
        {criteria.map((c) => {
          const val = currentScores[c.id] ?? 0
          const baseVal = baseScores[c.id] ?? 0
          return (
            <div key={c.id} className="rg-evl__row">
              <div className="rg-evl__rmeta">
                <div className="rg-evl__rname-line">
                  <span className="rg-evl__rname">{c.label}</span>
                  <span className="rg-evl__rweight">{c.weight}%</span>
                </div>
                <div className="rg-evl__track">
                  <motion.span
                    className="rg-evl__fill"
                    initial={false}
                    animate={{ width: `${(val / 5) * 100}%` }}
                    transition={reduce ? INSTANT : SWAP}
                  />
                  {baselineVersion.id !== activeVersion.id && (
                    <span
                      className="rg-evl__base-mark"
                      style={{ left: `${(baseVal / 5) * 100}%` }}
                      title={`Baseline ${baselineVersion.label}: ${baseVal}/5`}
                    />
                  )}
                </div>
              </div>

              <div className="rg-evl__dots" role="radiogroup" aria-label={`Rate ${c.label} 1 to 5`}>
                {[1, 2, 3, 4, 5].map((n) => {
                  const selected = val === n
                  const filled = n <= val
                  return (
                    <motion.button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${n} of 5`}
                      className="rg-evl__dot"
                      data-fill={filled ? "on" : undefined}
                      onClick={() => updateScore(c.id, n)}
                      whileTap={reduce ? undefined : { scale: 0.9 }}
                      transition={PRESS}
                    >
                      {n}
                    </motion.button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="rg-evl__foot">
        <span className="rg-evl__criteria">
          {passingCount}/{criteria.length} rubric criteria passing
        </span>
        <span className="rg-evl__verdict" data-ship={shipReady ? "on" : undefined}>
          {shipReady ? `Ship ${activeVersion.label}` : "Needs review"}
        </span>
      </div>
    </div>
  )
}
