"use client"

import * as React from "react"
import "./org-chart.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface OrgNode {
  id: string
  name: string
  role: string
  department?: string
  location?: string
  status?: "online" | "busy" | "away"
  children?: OrgNode[]
}

export interface OrgChartProps {
  root: OrgNode
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.28, bounce: 0.08 }

function countSubtree(node: OrgNode): number {
  if (!node.children?.length) return 0
  return node.children.reduce((acc, c) => acc + 1 + countSubtree(c), 0)
}

function countAll(node: OrgNode): number {
  return 1 + countSubtree(node)
}

function findNodeWithPath(
  node: OrgNode,
  targetId: string,
  trail: OrgNode[] = [],
): { node: OrgNode; path: OrgNode[] } | null {
  const nextTrail = [...trail, node]
  if (node.id === targetId) return { node, path: nextTrail }
  for (const child of node.children ?? []) {
    const hit = findNodeWithPath(child, targetId, nextTrail)
    if (hit) return hit
  }
  return null
}

function collectBranchIds(node: OrgNode, out: string[] = []): string[] {
  if (node.children?.length) {
    out.push(node.id)
    node.children.forEach((c) => collectBranchIds(c, out))
  }
  return out
}

function initialsOf(name: string): string {
  const parts = name.replace(/\./g, " ").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function matchesQuery(node: OrgNode, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  if (
    node.name.toLowerCase().includes(q) ||
    node.role.toLowerCase().includes(q) ||
    (node.department?.toLowerCase().includes(q) ?? false)
  ) {
    return true
  }
  return (node.children ?? []).some((c) => matchesQuery(c, q))
}

function OrgBranch({
  node,
  depth,
  selectedId,
  collapsed,
  query,
  reduce,
  onSelect,
  onToggle,
}: {
  node: OrgNode
  depth: number
  selectedId: string
  collapsed: Record<string, boolean>
  query: string
  reduce: boolean | null
  onSelect: (id: string) => void
  onToggle: (id: string) => void
}) {
  const visibleChildren = (node.children ?? []).filter((c) => matchesQuery(c, query))
  const hasChildren = visibleChildren.length > 0
  const isOpen = query ? true : !collapsed[node.id]
  const totalReports = countSubtree(node)
  const isSelected = selectedId === node.id
  const directMatch =
    Boolean(query) &&
    (node.name.toLowerCase().includes(query.toLowerCase()) ||
      node.role.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="rg-org__branch" data-depth={depth}>
      <div className="rg-org__node-wrap">
        <button
          type="button"
          className={`rg-org__card ${depth === 0 ? "rg-org__card--root" : ""}`}
          data-active={isSelected ? "on" : undefined}
          data-match={directMatch ? "on" : undefined}
          onClick={() => onSelect(node.id)}
        >
          <span className="rg-org__avatar" aria-hidden="true">
            {initialsOf(node.name)}
            {node.status && <span className="rg-org__dot" data-status={node.status} />}
          </span>
          <span className="rg-org__identity">
            <span className="rg-org__name">{node.name}</span>
            <span className="rg-org__role">{node.role}</span>
          </span>
          {totalReports > 0 && (
            <span
              role="button"
              tabIndex={0}
              className="rg-org__toggle"
              aria-label={isOpen ? `Collapse ${node.name}'s reports` : `Expand ${node.name}'s reports`}
              onClick={(e) => {
                e.stopPropagation()
                onToggle(node.id)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  e.stopPropagation()
                  onToggle(node.id)
                }
              }}
            >
              {isOpen ? "−" : `+${totalReports}`}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && hasChildren && (
          <motion.div
            key={`kids-${node.id}`}
            className="rg-org__subtree"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={reduce ? INSTANT : SWAP}
          >
            <div className="rg-org__stem-v" aria-hidden="true" />
            <div
              className="rg-org__row"
              data-single={visibleChildren.length === 1 ? "on" : undefined}
            >
              {visibleChildren.map((child, idx) => (
                <div
                  key={child.id}
                  className="rg-org__slot"
                  data-first={idx === 0 ? "on" : undefined}
                  data-last={idx === visibleChildren.length - 1 ? "on" : undefined}
                >
                  <div className="rg-org__slot-conn" aria-hidden="true" />
                  <OrgBranch
                    node={child}
                    depth={depth + 1}
                    selectedId={selectedId}
                    collapsed={collapsed}
                    query={query}
                    reduce={reduce}
                    onSelect={onSelect}
                    onToggle={onToggle}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function OrgChart({ root, className = "" }: OrgChartProps) {
  const reduce = useReducedMotion()
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const [selectedId, setSelectedId] = React.useState(root.id)
  const [query, setQuery] = React.useState("")
  const [exported, setExported] = React.useState(false)

  const totalMembers = React.useMemo(() => countAll(root), [root])
  const branchIds = React.useMemo(() => collectBranchIds(root), [root])
  const allCollapsed = branchIds.length > 0 && branchIds.every((id) => collapsed[id])

  const selectedInfo = React.useMemo(
    () => findNodeWithPath(root, selectedId) ?? { node: root, path: [root] },
    [root, selectedId],
  )

  const toggle = React.useCallback((id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const toggleAll = () => {
    if (allCollapsed) {
      setCollapsed({})
    } else {
      const next: Record<string, boolean> = {}
      branchIds.forEach((id) => {
        if (id !== root.id) next[id] = true
      })
      // If root was the only branch or all sub-branches already collapsed, collapse root too
      const subBranches = branchIds.filter((id) => id !== root.id)
      const subAllClosed = subBranches.length === 0 || subBranches.every((id) => collapsed[id])
      if (subAllClosed) next[root.id] = true
      setCollapsed(next)
    }
  }

  const handleExport = () => {
    const json = JSON.stringify(root, null, 2)
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(json).catch(() => {})
    }
    setExported(true)
    window.setTimeout(() => setExported(false), 1400)
  }

  const reports = selectedInfo.node.children?.length ?? 0
  const totalTeam = countSubtree(selectedInfo.node)
  const chain = selectedInfo.path.map((n) => n.name).join(" → ")

  return (
    <div className={`rg-org ${className}`.trim()}>
      <div className="rg-org__bar">
        <div className="rg-org__heading">
          <span className="rg-org__title">Org Directory</span>
          <span className="rg-org__count">{totalMembers} people</span>
        </div>

        <div className="rg-org__tools">
          <input
            type="search"
            className="rg-org__search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter org chart by name or role"
          />
          <button type="button" className="rg-org__btn" onClick={toggleAll}>
            {Object.values(collapsed).some(Boolean) ? "Expand" : "Collapse"}
          </button>
          <button type="button" className="rg-org__btn" onClick={handleExport}>
            {exported ? "Copied" : "JSON"}
          </button>
        </div>
      </div>

      <div className="rg-org__canvas">
        <OrgBranch
          node={root}
          depth={0}
          selectedId={selectedId}
          collapsed={collapsed}
          query={query.trim()}
          reduce={reduce}
          onSelect={setSelectedId}
          onToggle={toggle}
        />
      </div>

      <div className="rg-org__inspector">
        <div className="rg-org__ins-main">
          <span className="rg-org__ins-name">{selectedInfo.node.name}</span>
          <span className="rg-org__ins-sep">·</span>
          <span className="rg-org__ins-role">{selectedInfo.node.role}</span>
          {selectedInfo.node.department && (
            <>
              <span className="rg-org__ins-sep">·</span>
              <span className="rg-org__ins-dept">{selectedInfo.node.department}</span>
            </>
          )}
        </div>
        <div className="rg-org__ins-meta">
          <span>{chain}</span>
          <span className="rg-org__ins-reports">
            {reports > 0 ? `${reports} direct · ${totalTeam} total` : "Individual contributor"}
          </span>
        </div>
      </div>
    </div>
  )
}

export default OrgChart
