"use client"

import * as React from "react"
import "./milestone-beam-timeline.css"
import { motion, useReducedMotion } from "motion/react"

export interface MilestoneEntry {
  id: string
  version: string
  title: string
  summary: string
}

export interface MilestoneBeamTimelineProps {
  milestones?: MilestoneEntry[]
  /** Scroll container height inside stage. Defaults to 204. */
  height?: number
  className?: string
}

const DEFAULT_MILESTONES: MilestoneEntry[] = [
  {
    id: "m1",
    version: "v1.0",
    title: "Design Tokens & Hairlines",
    summary: "Established monochrome shell depth and CSS variable accent bridges.",
  },
  {
    id: "m2",
    version: "v1.6",
    title: "AI Agent Primitives",
    summary: "Shipped ToolCall, ReasoningStream, and Policy Approval Gates.",
  },
  {
    id: "m3",
    version: "v2.0",
    title: "WebGL Globe & Serpentine Tracks",
    summary: "Added hardware-accelerated 3D globe and SVG curve timelines.",
  },
  {
    id: "m4",
    version: "v2.4",
    title: "Beam Telemetry & Edge Motion",
    summary: "Introduced live gradient beam rails and radar observability HUDs.",
  },
]

const BEAM_SPRING = { type: "spring", stiffness: 280, damping: 32, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Scroll Milestone Beam Timeline — Vertical roadmap where a glowing --accent
 * beam fills smoothly down the rail as milestones enter view.
 */
export function MilestoneBeamTimeline({
  milestones = DEFAULT_MILESTONES,
  height = 204,
  className = "",
}: MilestoneBeamTimelineProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const [progress, setProgress] = React.useState(reduced ? 1 : 0.34)
  const [activeIndex, setActiveIndex] = React.useState(0)

  const handleScroll = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    const ratio = el.scrollTop / max
    const filled = Math.min(1, Math.max(0.2, 0.2 + ratio * 0.8))
    setProgress(filled)

    const idx = Math.min(
      milestones.length - 1,
      Math.max(0, Math.round(ratio * (milestones.length - 1))),
    )
    setActiveIndex(idx)
  }, [milestones.length])

  const focusMilestone = (idx: number) => {
    setActiveIndex(idx)
    const target = itemRefs.current[idx]
    const scroller = scrollRef.current
    if (target && scroller) {
      scroller.scrollTo({
        top: Math.max(0, target.offsetTop - 16),
        behavior: reduced ? "auto" : "smooth",
      })
    }
    const pct = milestones.length <= 1 ? 1 : 0.2 + (idx / (milestones.length - 1)) * 0.8
    setProgress(pct)
  }

  return (
    <div className={`rg-mbt ${className}`.trim()}>
      <div
        ref={scrollRef}
        className="rg-mbt__viewport"
        style={{ height }}
        onScroll={handleScroll}
      >
        <div className="rg-mbt__list">
          <div className="rg-mbt__rail" aria-hidden="true">
            <motion.div
              className="rg-mbt__beam"
              animate={{ scaleY: reduced ? 1 : progress }}
              transition={reduced ? INSTANT : BEAM_SPRING}
            />
          </div>

          {milestones.map((m, idx) => {
            const passed = reduced || idx <= activeIndex
            const current = idx === activeIndex
            return (
              <button
                key={m.id}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                type="button"
                className="rg-mbt__item"
                data-passed={passed ? "on" : undefined}
                data-active={current ? "on" : undefined}
                onClick={() => focusMilestone(idx)}
              >
                <span className="rg-mbt__node" aria-hidden="true">
                  <span className="rg-mbt__node-core" />
                </span>
                <span className="rg-mbt__card">
                  <span className="rg-mbt__top">
                    <span className="rg-mbt__ver">{m.version}</span>
                    <span className="rg-mbt__title">{m.title}</span>
                  </span>
                  <span className="rg-mbt__sum">{m.summary}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default MilestoneBeamTimeline
