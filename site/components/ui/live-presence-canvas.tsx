"use client"

import * as React from "react"
import "./live-presence-canvas.css"
import { motion, useReducedMotion } from "motion/react"

export interface PresenceCollaborator {
  id: string
  name: string
  state: "editing" | "idle"
  color: string
  selectedBlock: string
}

export interface LivePresenceCanvasProps {
  collaborators?: PresenceCollaborator[]
  className?: string
}

const DEFAULT_COLLABS: PresenceCollaborator[] = [
  { id: "p1", name: "Elena", state: "editing", color: "#3fb98a", selectedBlock: "hero" },
  { id: "p2", name: "Ken", state: "idle", color: "#60a5fa", selectedBlock: "metrics" },
]

/**
 * Live Presence Canvas — Shared multiplayer canvas surface displaying peer cursors,
 * active element selection outlines, idle states, and live pointer tracking.
 */
export function LivePresenceCanvas({
  collaborators = DEFAULT_COLLABS,
  className = "",
}: LivePresenceCanvasProps) {
  const reduced = Boolean(useReducedMotion())
  const [youBlock, setYouBlock] = React.useState<"hero" | "metrics" | "footer">("metrics")
  const [idlePeer, setIdlePeer] = React.useState(false)
  const [pointer, setPointer] = React.useState({ x: 196, y: 78, active: false })

  const elenaPos = idlePeer ? { x: 84, y: 48 } : { x: 96, y: 54 }
  const blocks = [
    { id: "hero" as const, label: "Hero Header", sub: "2 cols · fluid" },
    { id: "metrics" as const, label: "SLO Metrics", sub: "99.98% uptime" },
    { id: "footer" as const, label: "Action Dock", sub: "Shared toolbar" },
  ]

  return (
    <div className={`rg-lpc ${className}`.trim()}>
      <div className="rg-lpc__head">
        <div className="rg-lpc__peers">
          <span className="rg-lpc__peer" data-state="editing">
            <span className="rg-lpc__dot rg-lpc__dot--you" /> You
          </span>
          {collaborators.map((c, idx) => {
            const state = idx === 0 && idlePeer ? "idle" : c.state
            return (
              <span key={c.id} className="rg-lpc__peer" data-state={state}>
                <span className="rg-lpc__dot" style={{ background: c.color }} />
                {c.name} ({state})
              </span>
            )
          })}
        </div>

        <button
          type="button"
          className="rg-lpc__idle-btn"
          onClick={() => setIdlePeer((v) => !v)}
        >
          {idlePeer ? "Wake peer" : "Simulate idle"}
        </button>
      </div>

      <div
        className="rg-lpc__surface"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setPointer({
            x: Math.max(12, Math.min(r.width - 28, e.clientX - r.left)),
            y: Math.max(10, Math.min(r.height - 20, e.clientY - r.top)),
            active: true,
          })
        }}
        onPointerLeave={() => setPointer((p) => ({ ...p, active: false }))}
      >
        <div className="rg-lpc__blocks">
          {blocks.map((blk) => {
            const peerSelecting = collaborators.find((c) => c.selectedBlock === blk.id)
            const isYou = youBlock === blk.id
            return (
              <button
                key={blk.id}
                type="button"
                className="rg-lpc__block"
                data-you={isYou ? "on" : undefined}
                style={
                  peerSelecting && !isYou
                    ? { boxShadow: `inset 0 0 0 1.4px ${peerSelecting.color}` }
                    : undefined
                }
                onClick={() => setYouBlock(blk.id)}
              >
                <span className="rg-lpc__blk-owner">
                  {isYou ? "You selected" : peerSelecting ? peerSelecting.name : "Shared"}
                </span>
                <span className="rg-lpc__blk-title">{blk.label}</span>
                <span className="rg-lpc__blk-sub">{blk.sub}</span>
              </button>
            )
          })}
        </div>

        {/* Peer remote cursor */}
        <motion.div
          className="rg-lpc__cursor"
          data-idle={idlePeer ? "on" : undefined}
          animate={reduced ? undefined : { x: elenaPos.x, y: elenaPos.y }}
          transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
          style={{ color: collaborators[0]?.color ?? "#3fb98a" }}
          aria-hidden="true"
        >
          <svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor">
            <path d="M1 1l8.5 4.2-3.8 1.2L4.2 11z" />
          </svg>
          <span className="rg-lpc__tag" style={{ background: collaborators[0]?.color ?? "#3fb98a" }}>
            {collaborators[0]?.name ?? "Elena"}
          </span>
        </motion.div>

        {pointer.active ? (
          <div
            className="rg-lpc__cursor rg-lpc__cursor--you"
            style={{ transform: `translate(${pointer.x}px, ${pointer.y}px)` }}
            aria-hidden="true"
          >
            <svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor">
              <path d="M1 1l8.5 4.2-3.8 1.2L4.2 11z" />
            </svg>
            <span className="rg-lpc__tag rg-lpc__tag--you">You</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default LivePresenceCanvas
