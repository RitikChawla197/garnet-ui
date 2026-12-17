"use client"

import * as React from "react"
import "./time-machine.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export interface SnapshotState {
  version: string
  time: string
  layout: string
  latency: string
  diffCount: number
}

export interface TimeMachineProps {
  snapshots?: SnapshotState[]
  onRestore?: (snap: SnapshotState) => void
  className?: string
}

const DEFAULT_SNAPSHOTS: SnapshotState[] = [
  { version: "v1.0", time: "10:04", layout: "Single rail", latency: "68ms", diffCount: 2 },
  { version: "v1.2", time: "10:18", layout: "Split header", latency: "49ms", diffCount: 5 },
  { version: "v1.4", time: "10:31", layout: "Edge cache on", latency: "19ms", diffCount: 3 },
  { version: "v1.5", time: "10:42", layout: "Live head", latency: "14ms", diffCount: 1 },
]

/**
 * Time Machine — Scrub application history snapshots, compare baseline vs selected
 * state metrics side-by-side, and trigger explicit snapshot restoration.
 */
export function TimeMachine({
  snapshots = DEFAULT_SNAPSHOTS,
  onRestore,
  className = "",
}: TimeMachineProps) {
  const reduced = Boolean(useReducedMotion())
  const [idx, setIdx] = React.useState(snapshots.length - 1)
  const [restoredVer, setRestoredVer] = React.useState<string | null>(null)

  const cur = snapshots[idx] ?? snapshots[0]
  const baseline = snapshots[0]

  return (
    <div className={`rg-tmc ${className}`.trim()}>
      <div className="rg-tmc__head">
        <span className="rg-tmc__ver">{cur.version} · {cur.time}</span>
        <button
          type="button"
          className="rg-tmc__restore"
          onClick={() => {
            setRestoredVer(cur.version)
            onRestore?.(cur)
          }}
        >
          {restoredVer === cur.version ? "Restored" : "Restore state"}
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={cur.version}
          className="rg-tmc__compare"
          initial={reduced ? undefined : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0 : 0.14 }}
        >
          <div className="rg-tmc__col">
            <span className="rg-tmc__col-tag">Baseline ({baseline.version})</span>
            <span className="rg-tmc__val">{baseline.layout}</span>
            <span className="rg-tmc__sub">{baseline.latency}</span>
          </div>
          <div className="rg-tmc__col rg-tmc__col--cur">
            <span className="rg-tmc__col-tag">Preview ({cur.version})</span>
            <span className="rg-tmc__val">{cur.layout}</span>
            <span className="rg-tmc__sub">{cur.latency} · +{cur.diffCount}Δ</span>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="rg-tmc__scrubber">
        <input
          type="range"
          min={0}
          max={Math.max(0, snapshots.length - 1)}
          value={idx}
          aria-label="Scrub snapshot version"
          onChange={(e) => {
            setIdx(Number(e.target.value))
            setRestoredVer(null)
          }}
        />
        <div className="rg-tmc__ticks">
          {snapshots.map((s, i) => (
            <button
              key={s.version}
              type="button"
              data-active={i === idx ? "on" : undefined}
              onClick={() => {
                setIdx(i)
                setRestoredVer(null)
              }}
            >
              {s.version}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TimeMachine
