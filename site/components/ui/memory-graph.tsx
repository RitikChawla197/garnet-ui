"use client"

import * as React from "react"
import "./memory-graph.css"
import { motion, useReducedMotion } from "motion/react"

export interface MemoryNode {
  id: string
  label: string
  kind: "entity" | "pref" | "fact"
  x: number
  y: number
  detail: string
}

export interface MemoryEdge {
  from: string
  to: string
  relation: string
}

export interface MemoryGraphProps {
  nodes?: MemoryNode[]
  edges?: MemoryEdge[]
  className?: string
}

const DEFAULT_NODES: MemoryNode[] = [
  { id: "user", label: "User", kind: "entity", x: 56, y: 66, detail: "Primary workspace operator" },
  { id: "theme", label: "Dark Ink", kind: "pref", x: 170, y: 30, detail: "Prefers high-contrast minimal UI" },
  { id: "stack", label: "Next.js 16", kind: "fact", x: 170, y: 102, detail: "Uses App Router + Motion springs" },
  { id: "edge", label: "iad-01", kind: "fact", x: 284, y: 66, detail: "Default low-latency edge cluster" },
]

const DEFAULT_EDGES: MemoryEdge[] = [
  { from: "user", to: "theme", relation: "prefers" },
  { from: "user", to: "stack", relation: "builds" },
  { from: "stack", to: "edge", relation: "deploys" },
  { from: "theme", to: "edge", relation: "syncs" },
]

/**
 * Memory Graph — Searchable AI knowledge & memory graph highlighting active
 * nodes, 1-hop neighbor relationships, and live memory inspection.
 */
export function MemoryGraph({
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  className = "",
}: MemoryGraphProps) {
  const reduced = Boolean(useReducedMotion())
  const [selectedId, setSelectedId] = React.useState<string>("user")
  const [query, setQuery] = React.useState("")

  const matchedIds = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return new Set(
      nodes
        .filter((n) => n.label.toLowerCase().includes(q) || n.detail.toLowerCase().includes(q))
        .map((n) => n.id)
    )
  }, [nodes, query])

  const neighborEdges = edges.filter((e) => e.from === selectedId || e.to === selectedId)
  const neighborIds = new Set(neighborEdges.flatMap((e) => [e.from, e.to]))
  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0]

  return (
    <div className={`rg-mgr ${className}`.trim()}>
      <div className="rg-mgr__head">
        <input
          type="search"
          className="rg-mgr__search"
          placeholder="Focus memory node..."
          aria-label="Search memory nodes"
          value={query}
          onChange={(e) => {
            const val = e.target.value
            setQuery(val)
            const hit = nodes.find((n) => n.label.toLowerCase().includes(val.trim().toLowerCase()))
            if (hit && val.trim()) setSelectedId(hit.id)
          }}
        />
        <span className="rg-mgr__count">{nodes.length} nodes</span>
      </div>

      <svg className="rg-mgr__canvas" viewBox="0 0 340 132" aria-label="Memory relationship graph">
        {edges.map((e) => {
          const a = nodes.find((n) => n.id === e.from)
          const b = nodes.find((n) => n.id === e.to)
          if (!a || !b) return null
          const isHi = e.from === selectedId || e.to === selectedId
          const mx = (a.x + b.x) / 2
          const my = (a.y + b.y) / 2 - 6
          return (
            <g key={`${e.from}-${e.to}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className="rg-mgr__edge"
                data-active={isHi ? "on" : undefined}
              />
              {isHi ? (
                <text x={mx} y={my} textAnchor="middle" className="rg-mgr__rel">
                  {e.relation}
                </text>
              ) : null}
            </g>
          )
        })}

        {nodes.map((n) => {
          const isSel = n.id === selectedId
          const isNeighbor = neighborIds.has(n.id)
          const dimmed =
            (matchedIds && !matchedIds.has(n.id)) || (!matchedIds && !isSel && !isNeighbor)

          return (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={`Select memory node ${n.label}`}
              className="rg-mgr__node-group"
              data-dim={dimmed ? "on" : undefined}
              onClick={() => setSelectedId(n.id)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault()
                  setSelectedId(n.id)
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <motion.rect
                x={n.x - (isSel ? 36 : 33)}
                y={n.y - (isSel ? 13 : 12)}
                width={isSel ? 72 : 66}
                height={isSel ? 26 : 24}
                rx={12}
                className="rg-mgr__node"
                data-selected={isSel ? "on" : undefined}
                animate={reduced ? undefined : { scale: isSel ? 1.04 : 1 }}
                transition={{ type: "spring", duration: 0.28, bounce: 0.2 }}
              />
              <text x={n.x} y={n.y + 3} textAnchor="middle" className="rg-mgr__node-text">
                {n.label}
              </text>
            </g>
          )
        })}
      </svg>

      {activeNode ? (
        <div className="rg-mgr__detail">
          <span className="rg-mgr__kind">{activeNode.kind}</span>
          <span className="rg-mgr__fact">{activeNode.detail}</span>
        </div>
      ) : null}
    </div>
  )
}

export default MemoryGraph
