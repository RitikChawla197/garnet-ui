"use client"

import * as React from "react"
import "./animated-node-beam.css"
import { motion, useReducedMotion } from "motion/react"

export interface BeamNode {
  id: string
  label: string
  sublabel?: string
  /** Column placement in the diagram. */
  column: "left" | "hub" | "right"
  /** Optional small emblem glyph character or SVG path key. */
  badge?: string
}

export interface BeamEdge {
  from: string
  to: string
  /** Optional delay offset (in seconds) for staggered energy pulses. */
  delay?: number
  /** Curve bow magnitude in pixels. */
  curvature?: number
}

export interface AnimatedNodeBeamProps {
  nodes?: BeamNode[]
  edges?: BeamEdge[]
  /** Reverse flow direction across beams. */
  reverse?: boolean
  /** Highlight paths connected to this node ID (controlled or interactive fallback). */
  activeNodeId?: string
  onSelectNode?: (id: string) => void
  className?: string
}

interface ComputedPath {
  key: string
  from: string
  to: string
  d: string
  delay: number
  isReverse: boolean
}

const DEFAULT_NODES: BeamNode[] = [
  { id: "prompt", label: "Prompt", sublabel: "User Input", column: "left", badge: "01" },
  { id: "context", label: "Context", sublabel: "RAG Index", column: "left", badge: "02" },
  { id: "hub", label: "Policy Router", sublabel: "Garnet Core", column: "hub", badge: "◆" },
  { id: "model", label: "Model", sublabel: "Inference", column: "right", badge: "03" },
  { id: "tools", label: "Tools", sublabel: "Sandboxed", column: "right", badge: "04" },
]

const DEFAULT_EDGES: BeamEdge[] = [
  { from: "prompt", to: "hub", delay: 0, curvature: 24 },
  { from: "context", to: "hub", delay: 0.55, curvature: -24 },
  { from: "hub", to: "model", delay: 0.3, curvature: 24 },
  { from: "hub", to: "tools", delay: 0.85, curvature: -24 },
]

const PRESS_SPRING = { type: "spring", stiffness: 500, damping: 24, mass: 0.5 } as const

/**
 * Animated Node Beam — Architecture diagram connecting source, hub, and target
 * nodes with smooth SVG bezier curves and traveling --accent gradient pulses.
 */
export function AnimatedNodeBeam({
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  reverse = false,
  activeNodeId: controlledActiveId,
  onSelectNode,
  className = "",
}: AnimatedNodeBeamProps) {
  const reduced = Boolean(useReducedMotion())
  const uid = React.useId().replace(/[^\w-]/g, "")
  const stageRef = React.useRef<HTMLDivElement>(null)
  const nodeRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const [internalActive, setInternalActive] = React.useState<string>("hub")
  const [paths, setPaths] = React.useState<ComputedPath[]>([])
  const [boxSize, setBoxSize] = React.useState({ w: 360, h: 196 })

  const activeId = controlledActiveId ?? internalActive

  const leftNodes = React.useMemo(() => nodes.filter((n) => n.column === "left"), [nodes])
  const hubNodes = React.useMemo(() => nodes.filter((n) => n.column === "hub"), [nodes])
  const rightNodes = React.useMemo(() => nodes.filter((n) => n.column === "right"), [nodes])

  const measurePaths = React.useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const sr = stage.getBoundingClientRect()
    if (sr.width === 0 || sr.height === 0) return

    setBoxSize({ w: Math.round(sr.width), h: Math.round(sr.height) })

    const next: ComputedPath[] = []
    edges.forEach((edge, idx) => {
      const a = nodeRefs.current[edge.from]
      const b = nodeRefs.current[edge.to]
      if (!a || !b) return
      const ar = a.getBoundingClientRect()
      const br = b.getBoundingClientRect()

      const x1 = ar.left - sr.left + ar.width / 2
      const y1 = ar.top - sr.top + ar.height / 2
      const x2 = br.left - sr.left + br.width / 2
      const y2 = br.top - sr.top + br.height / 2

      const mx = (x1 + x2) / 2
      const bow = edge.curvature ?? 0
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${(y1 + bow).toFixed(1)}, ${mx.toFixed(1)} ${(y2 - bow).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`

      next.push({
        key: `${edge.from}-${edge.to}-${idx}`,
        from: edge.from,
        to: edge.to,
        d,
        delay: edge.delay ?? idx * 0.4,
        isReverse: reverse,
      })
    })
    setPaths(next)
  }, [edges, reverse])

  React.useLayoutEffect(() => {
    measurePaths()
    const stage = stageRef.current
    if (!stage || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => measurePaths())
    ro.observe(stage)
    return () => ro.disconnect()
  }, [measurePaths, nodes])

  const handlePick = (id: string) => {
    setInternalActive(id)
    onSelectNode?.(id)
  }

  const renderNode = (node: BeamNode) => {
    const isHub = node.column === "hub"
    const isSelected = activeId === node.id
    const isConnected =
      isSelected ||
      edges.some(
        (e) => (e.from === activeId && e.to === node.id) || (e.to === activeId && e.from === node.id),
      )

    return (
      <motion.button
        key={node.id}
        ref={(el) => {
          nodeRefs.current[node.id] = el
        }}
        type="button"
        className={`rg-anb__node ${isHub ? "rg-anb__node--hub" : ""}`}
        data-active={isSelected ? "on" : undefined}
        data-linked={isConnected ? "on" : undefined}
        aria-pressed={isSelected}
        whileTap={reduced ? undefined : { scale: 0.96 }}
        transition={PRESS_SPRING}
        onClick={() => handlePick(node.id)}
      >
        {node.badge ? (
          <span className="rg-anb__badge" aria-hidden="true">
            {node.badge}
          </span>
        ) : null}
        <span className="rg-anb__copy">
          <span className="rg-anb__label">{node.label}</span>
          {node.sublabel ? <span className="rg-anb__sub">{node.sublabel}</span> : null}
        </span>
      </motion.button>
    )
  }

  return (
    <div
      ref={stageRef}
      className={`rg-anb ${className}`.trim()}
      data-reduced={reduced ? "on" : undefined}
    >
      <svg
        className="rg-anb__svg"
        viewBox={`0 0 ${boxSize.w} ${boxSize.h}`}
        width={boxSize.w}
        height={boxSize.h}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--anb-accent)" stopOpacity="0" />
            <stop offset="35%" stopColor="var(--anb-accent)" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="75%" stopColor="var(--anb-accent)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--anb-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {paths.map((p) => {
          const highlighted = !activeId || p.from === activeId || p.to === activeId
          return (
            <g key={p.key} data-hi={highlighted ? "on" : undefined}>
              <path d={p.d} className="rg-anb__track" />
              {highlighted && !reduced ? (
                <path
                  d={p.d}
                  className="rg-anb__pulse"
                  data-rev={p.isReverse ? "on" : undefined}
                  stroke={`url(#${uid}-beam)`}
                  style={{ animationDelay: `${p.delay}s` }}
                />
              ) : null}
              {highlighted && reduced ? (
                <path d={p.d} className="rg-anb__static-hi" />
              ) : null}
            </g>
          )
        })}
      </svg>

      <div className="rg-anb__grid">
        <div className="rg-anb__col">{leftNodes.map(renderNode)}</div>
        <div className="rg-anb__col rg-anb__col--hub">{hubNodes.map(renderNode)}</div>
        <div className="rg-anb__col">{rightNodes.map(renderNode)}</div>
      </div>
    </div>
  )
}

export default AnimatedNodeBeam
