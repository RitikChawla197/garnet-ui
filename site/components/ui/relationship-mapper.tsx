"use client"

import * as React from "react"
import "./relationship-mapper.css"

export type RelationType = "owns" | "depends" | "syncs"

export interface MapperNode {
  id: string
  label: string
  role: string
  x: number
  y: number
}

export interface MapperLink {
  id: string
  from: string
  to: string
  type: RelationType
}

export interface RelationshipMapperProps {
  initialNodes?: MapperNode[]
  initialLinks?: MapperLink[]
  className?: string
}

const DEFAULT_NODES: MapperNode[] = [
  { id: "n1", label: "Platform", role: "Team", x: 56, y: 36 },
  { id: "n2", label: "Auth API", role: "Service", x: 204, y: 32 },
  { id: "n3", label: "Edge DB", role: "Store", x: 274, y: 98 },
  { id: "n4", label: "Billing", role: "Service", x: 96, y: 102 },
]

const DEFAULT_LINKS: MapperLink[] = [
  { id: "l1", from: "n1", to: "n2", type: "owns" },
  { id: "l2", from: "n2", to: "n3", type: "depends" },
  { id: "l3", from: "n4", to: "n2", type: "syncs" },
]

/**
 * Relationship Mapper — Draggable record & service canvas supporting live node
 * linking, typed relationship presets, and click-to-unlink removal.
 */
export function RelationshipMapper({
  initialNodes = DEFAULT_NODES,
  initialLinks = DEFAULT_LINKS,
  className = "",
}: RelationshipMapperProps) {
  const [nodes, setNodes] = React.useState<MapperNode[]>(initialNodes)
  const [links, setLinks] = React.useState<MapperLink[]>(initialLinks)
  const [relType, setRelType] = React.useState<RelationType>("depends")
  const [sourceId, setSourceId] = React.useState<string | null>(null)
  const dragRef = React.useRef<{ id: string; dx: number; dy: number } | null>(null)
  const svgRef = React.useRef<SVGSVGElement>(null)

  const toSvgPt = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return { x: 0, y: 0 }
    return {
      x: ((clientX - rect.left) / rect.width) * 340,
      y: ((clientY - rect.top) / rect.height) * 140,
    }
  }

  const handleNodeClick = (id: string) => {
    if (!sourceId) {
      setSourceId(id)
      return
    }
    if (sourceId === id) {
      setSourceId(null)
      return
    }
    const exists = links.find(
      (l) => (l.from === sourceId && l.to === id) || (l.from === id && l.to === sourceId)
    )
    if (exists) {
      setLinks((prev) => prev.filter((l) => l.id !== exists.id))
    } else {
      setLinks((prev) => [
        ...prev,
        { id: `l-${Date.now()}`, from: sourceId, to: id, type: relType },
      ])
    }
    setSourceId(null)
  }

  return (
    <div className={`rg-rlm ${className}`.trim()}>
      <div className="rg-rlm__head">
        <span className="rg-rlm__hint">
          {sourceId ? "Click 2nd node to toggle link" : "Drag nodes · click 2 to link"}
        </span>
        <div className="rg-rlm__types">
          {(["owns", "depends", "syncs"] as const).map((t) => (
            <button
              key={t}
              type="button"
              data-active={relType === t ? "on" : undefined}
              onClick={() => setRelType(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        className="rg-rlm__canvas"
        viewBox="0 0 340 140"
        onPointerMove={(e) => {
          const d = dragRef.current
          if (!d) return
          const pt = toSvgPt(e.clientX, e.clientY)
          const nx = Math.max(36, Math.min(304, pt.x - d.dx))
          const ny = Math.max(20, Math.min(120, pt.y - d.dy))
          setNodes((prev) => prev.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n)))
        }}
        onPointerUp={() => {
          dragRef.current = null
        }}
        onPointerLeave={() => {
          dragRef.current = null
        }}
      >
        {links.map((link) => {
          const a = nodes.find((n) => n.id === link.from)
          const b = nodes.find((n) => n.id === link.to)
          if (!a || !b) return null
          const mx = (a.x + b.x) / 2
          const my = (a.y + b.y) / 2
          return (
            <g key={link.id}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className="rg-rlm__edge"
                data-type={link.type}
              />
              <text x={mx} y={my - 4} textAnchor="middle" className="rg-rlm__edge-lbl">
                {link.type}
              </text>
            </g>
          )
        })}

        {nodes.map((node) => {
          const selected = sourceId === node.id
          return (
            <g
              key={node.id}
              className="rg-rlm__node-group"
              role="button"
              tabIndex={0}
              aria-label={`Select or drag ${node.label}`}
              onPointerDown={(e) => {
                const pt = toSvgPt(e.clientX, e.clientY)
                dragRef.current = { id: node.id, dx: pt.x - node.x, dy: pt.y - node.y }
              }}
              onClick={() => handleNodeClick(node.id)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault()
                  handleNodeClick(node.id)
                }
              }}
            >
              <rect
                x={node.x - 32}
                y={node.y - 12}
                width={64}
                height={24}
                rx={10}
                className="rg-rlm__node"
                data-selected={selected ? "on" : undefined}
              />
              <text x={node.x} y={node.y + 3} textAnchor="middle" className="rg-rlm__node-lbl">
                {node.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default RelationshipMapper
