"use client"

import * as React from "react"
import "./dynamic-island-pill.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type IslandMode = "idle" | "syncing" | "playback" | "alert"

export interface DynamicIslandPillProps {
  mode?: IslandMode
  /** Optional expanded detail drawer inside the island. */
  defaultExpanded?: boolean
  onModeChange?: (mode: IslandMode) => void
  className?: string
}

const MODE_ORDER: IslandMode[] = ["idle", "syncing", "playback", "alert"]
const ISLAND_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.72 } as const
const SWAP = { type: "spring", duration: 0.34, bounce: 0.12 } as const
const INSTANT = { duration: 0 } as const

/**
 * Dynamic Island Pill — Minimal hairline capsule that morphs width, height,
 * and telemetry smoothly across system states via motion layout physics.
 */
export function DynamicIslandPill({
  mode: controlledMode,
  defaultExpanded = false,
  onModeChange,
  className = "",
}: DynamicIslandPillProps) {
  const reduced = Boolean(useReducedMotion())
  const [internalMode, setInternalMode] = React.useState<IslandMode>("syncing")
  const [expanded, setExpanded] = React.useState(defaultExpanded)

  const activeMode = controlledMode ?? internalMode

  const toggleExpand = () => setExpanded((v) => !v)

  const cycleMode = (e: React.MouseEvent) => {
    e.stopPropagation()
    const next = MODE_ORDER[(MODE_ORDER.indexOf(activeMode) + 1) % MODE_ORDER.length]
    if (controlledMode === undefined) setInternalMode(next)
    onModeChange?.(next)
  }

  return (
    <div className={`rg-dip ${className}`.trim()}>
      <motion.div
        layout={!reduced}
        transition={reduced ? INSTANT : ISLAND_SPRING}
        className="rg-dip__pill"
        data-mode={activeMode}
        data-expanded={expanded ? "on" : undefined}
        style={{ borderRadius: expanded ? 20 : 999 }}
      >
        <div
          role="button"
          tabIndex={0}
          className="rg-dip__bar"
          aria-expanded={expanded}
          aria-label={`Dynamic island: ${activeMode}. Click to toggle details.`}
          onClick={toggleExpand}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              toggleExpand()
            }
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeMode}
              className="rg-dip__row"
              initial={reduced ? undefined : { opacity: 0, filter: "blur(4px)", y: 3 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={reduced ? undefined : { opacity: 0, filter: "blur(4px)", y: -3 }}
              transition={reduced ? INSTANT : SWAP}
            >
              {activeMode === "idle" ? (
                <>
                  <span className="rg-dip__gem" aria-hidden="true" />
                  <span className="rg-dip__title">Garnet Ready</span>
                  <span className="rg-dip__mono">v2.4</span>
                </>
              ) : null}

              {activeMode === "syncing" ? (
                <>
                  <span className="rg-dip__spinner" data-spin={reduced ? undefined : "on"} aria-hidden="true" />
                  <span className="rg-dip__title">Syncing Registry</span>
                  <span className="rg-dip__mono rg-dip__mono--accent">84%</span>
                </>
              ) : null}

              {activeMode === "playback" ? (
                <>
                  <span className="rg-dip__eq" data-live={reduced ? undefined : "on"} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="rg-dip__title">Voice Agent</span>
                  <span className="rg-dip__mono">01:42</span>
                </>
              ) : null}

              {activeMode === "alert" ? (
                <>
                  <span className="rg-dip__dot-warn" aria-hidden="true" />
                  <span className="rg-dip__title">Rate Guard</span>
                  <span className="rg-dip__mono rg-dip__mono--warn">42ms</span>
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            className="rg-dip__cycle"
            title="Cycle state"
            aria-label="Cycle island state"
            onClick={cycleMode}
          >
            ↻
          </button>
        </div>

        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              key={`body-${activeMode}`}
              className="rg-dip__detail"
              initial={reduced ? { opacity: 1 } : { opacity: 0, height: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, filter: "blur(4px)" }}
              transition={reduced ? INSTANT : ISLAND_SPRING}
            >
              <div className="rg-dip__detail-inner">
                <p className="rg-dip__desc">
                  {activeMode === "idle" && "All 127 manifests verified cleanly at edge."}
                  {activeMode === "syncing" && "Streaming signed component tokens across 6 regions."}
                  {activeMode === "playback" && "Streaming low-latency vocal response at 24kHz."}
                  {activeMode === "alert" && "TYO-04 automatically balanced traffic to secondary node."}
                </p>
                <div className="rg-dip__meta">
                  <span>Region: SFO-01</span>
                  <span>Spring: 420/32</span>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default DynamicIslandPill
