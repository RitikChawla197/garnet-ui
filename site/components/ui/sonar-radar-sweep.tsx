"use client"

import * as React from "react"
import "./sonar-radar-sweep.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type RadarBlipStatus = "nominal" | "alert" | "mitigated"

export interface RadarBlip {
  id: string
  label: string
  region: string
  latency: string
  status: RadarBlipStatus
  /** Normalized polar-ish X coordinate in percent (18..82). */
  x: number
  /** Normalized Y coordinate in percent (18..82). */
  y: number
}

export interface SonarRadarSweepProps {
  blips?: RadarBlip[]
  /** Initial active blip ID. */
  defaultSelectedId?: string
  /** Optional header status label. */
  title?: string
  onSelectBlip?: (blip: RadarBlip) => void
  className?: string
}

const DEFAULT_BLIPS: RadarBlip[] = [
  { id: "sfo", label: "SFO-01", region: "US West", latency: "11ms", status: "nominal", x: 30, y: 34 },
  { id: "fra", label: "FRA-02", region: "EU Central", latency: "19ms", status: "nominal", x: 63, y: 28 },
  { id: "tyo", label: "TYO-04", region: "AP East", latency: "42ms", status: "alert", x: 65, y: 66 },
  { id: "lhr", label: "LHR-03", region: "UK Edge", latency: "16ms", status: "mitigated", x: 26, y: 68 },
]

const SWAP = { type: "spring", duration: 0.36, bounce: 0.14 } as const
const INSTANT = { duration: 0 } as const

/**
 * Sonar Radar Sweep — Rotating concentric governance/edge radar with staggered
 * threat/node blips and click-to-inspect telemetry strip.
 */
export function SonarRadarSweep({
  blips = DEFAULT_BLIPS,
  defaultSelectedId,
  title = "Edge Telemetry",
  onSelectBlip,
  className = "",
}: SonarRadarSweepProps) {
  const reduced = Boolean(useReducedMotion())
  const [selectedId, setSelectedId] = React.useState(
    () => defaultSelectedId ?? blips.find((b) => b.status === "alert")?.id ?? blips[0]?.id ?? "",
  )

  const active = blips.find((b) => b.id === selectedId) ?? blips[0]

  const pick = (b: RadarBlip) => {
    setSelectedId(b.id)
    onSelectBlip?.(b)
  }

  return (
    <div className={`rg-srs ${className}`.trim()} data-reduced={reduced ? "on" : undefined}>
      <div className="rg-srs__head">
        <span className="rg-srs__title">{title}</span>
        <span className="rg-srs__status">
          <span className="rg-srs__live-dot" aria-hidden="true" />
          Scanning {blips.length} nodes
        </span>
      </div>

      <div className="rg-srs__body">
        <div className="rg-srs__scope">
          <span className="rg-srs__ring rg-srs__ring--1" aria-hidden="true" />
          <span className="rg-srs__ring rg-srs__ring--2" aria-hidden="true" />
          <span className="rg-srs__ring rg-srs__ring--3" aria-hidden="true" />
          <span className="rg-srs__cross rg-srs__cross--x" aria-hidden="true" />
          <span className="rg-srs__cross rg-srs__cross--y" aria-hidden="true" />

          {!reduced ? <span className="rg-srs__sweep" aria-hidden="true" /> : null}
          <span className="rg-srs__center" aria-hidden="true" />

          {blips.map((b, idx) => {
            const isSel = b.id === active?.id
            return (
              <button
                key={b.id}
                type="button"
                className="rg-srs__blip"
                data-status={b.status}
                data-selected={isSel ? "on" : undefined}
                aria-label={`Inspect ${b.label} (${b.region})`}
                aria-pressed={isSel}
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  animationDelay: `${idx * 0.55}s`,
                }}
                onClick={() => pick(b)}
              >
                <span className="rg-srs__blip-dot" />
                <span className="rg-srs__blip-tag">{b.label}</span>
              </button>
            )
          })}
        </div>

        {active ? (
          <div className="rg-srs__inspector">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                className="rg-srs__info"
                initial={reduced ? undefined : { opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={reduced ? INSTANT : SWAP}
              >
                <div className="rg-srs__info-row">
                  <span className="rg-srs__node-id">{active.label}</span>
                  <span className="rg-srs__node-state" data-status={active.status}>
                    {active.status}
                  </span>
                </div>
                <span className="rg-srs__info-sub">
                  {active.region} · {active.latency}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default SonarRadarSweep
