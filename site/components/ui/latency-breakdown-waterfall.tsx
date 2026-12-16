"use client"

import * as React from "react"
import "./latency-breakdown-waterfall.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type WaterfallStageTone = "retrieval" | "tools" | "inference" | "post"

export interface WaterfallStage {
  id: string
  label: string
  tone: WaterfallStageTone
  startMs: number
  durationMs: number
  detail: string
}

export interface LatencyBreakdownWaterfallProps {
  title?: string
  stages: WaterfallStage[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const BAR_SPRING = { type: "spring" as const, duration: 0.36, bounce: 0.1 }
const SWAP = { type: "spring" as const, duration: 0.28, bounce: 0.12 }

export function LatencyBreakdownWaterfall({
  title = "Trace Waterfall",
  stages,
  className = "",
}: LatencyBreakdownWaterfallProps) {
  const reduce = useReducedMotion()

  const totalSpan = React.useMemo(() => {
    const ends = stages.map((s) => s.startMs + s.durationMs)
    return Math.max(1, ...ends)
  }, [stages])

  const bottleneck = React.useMemo(
    () => stages.reduce((best, s) => (s.durationMs > best.durationMs ? s : best), stages[0]),
    [stages],
  )

  const [selectedId, setSelectedId] = React.useState(bottleneck?.id ?? "")
  const selected = stages.find((s) => s.id === selectedId) ?? stages[0]

  if (!selected) return null

  return (
    <div className={`rg-lbw ${className}`}>
      <div className="rg-lbw__head">
        <div className="rg-lbw__title-wrap">
          <span className="rg-lbw__title">{title}</span>
          <span className="rg-lbw__total">{totalSpan}ms total</span>
        </div>
        {bottleneck && (
          <span className="rg-lbw__bottleneck">
            Peak: {bottleneck.label} ({Math.round((bottleneck.durationMs / totalSpan) * 100)}%)
          </span>
        )}
      </div>

      <div className="rg-lbw__rows" role="tablist" aria-label="Pipeline stages">
        {stages.map((stage) => {
          const active = stage.id === selected.id
          const leftPct = (stage.startMs / totalSpan) * 100
          const widthPct = Math.max(4, (stage.durationMs / totalSpan) * 100)
          const share = Math.round((stage.durationMs / totalSpan) * 100)
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={active}
              className="rg-lbw__row"
              data-active={active ? "on" : undefined}
              onClick={() => setSelectedId(stage.id)}
            >
              <span className="rg-lbw__stage">
                <span className="rg-lbw__dot" data-tone={stage.tone} aria-hidden="true" />
                <span className="rg-lbw__name">{stage.label}</span>
              </span>

              <span className="rg-lbw__lane">
                <motion.span
                  className="rg-lbw__bar"
                  data-tone={stage.tone}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1, left: `${leftPct}%`, width: `${widthPct}%` }}
                  transition={reduce ? INSTANT : BAR_SPRING}
                />
              </span>

              <span className="rg-lbw__dur">
                {stage.durationMs}ms <span className="rg-lbw__pct">{share}%</span>
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={selected.id}
          className="rg-lbw__foot"
          initial={reduce ? false : { opacity: 0, y: 3, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0 }}
          transition={reduce ? INSTANT : SWAP}
        >
          <span className="rg-lbw__span">
            @{selected.startMs}ms → {selected.startMs + selected.durationMs}ms
          </span>
          <span className="rg-lbw__detail">{selected.detail}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
