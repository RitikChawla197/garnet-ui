"use client"

import * as React from "react"
import "./action-history.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export interface HistoryNodeItem {
  id: string
  label: string
  branch: "main" | "alt"
  time: string
  summary: string
}

export interface ActionHistoryProps {
  nodes?: HistoryNodeItem[]
  onRestore?: (node: HistoryNodeItem) => void
  className?: string
}

const DEFAULT_NODES: HistoryNodeItem[] = [
  { id: "h1", label: "Init canvas", branch: "main", time: "09:12", summary: "Base token grid & 4 columns" },
  { id: "h2", label: "Add sidebar", branch: "main", time: "09:14", summary: "Collapsible 220px navigation rail" },
  { id: "h3", label: "Compact pass", branch: "alt", time: "09:16", summary: "Branched 180px dense layout experiment" },
  { id: "h4", label: "Ship tokens", branch: "main", time: "09:19", summary: "Synced --accent swatches & light mode" },
]

/**
 * Action History — Visual branching undo/redo timeline with node preview,
 * step navigation, and explicit state restoration.
 */
export function ActionHistory({
  nodes = DEFAULT_NODES,
  onRestore,
  className = "",
}: ActionHistoryProps) {
  const reduced = Boolean(useReducedMotion())
  const [activeId, setActiveId] = React.useState(nodes[nodes.length - 1]?.id ?? "h1")
  const [previewId, setPreviewId] = React.useState(nodes[nodes.length - 1]?.id ?? "h1")

  const idx = Math.max(0, nodes.findIndex((n) => n.id === activeId))
  const previewNode = nodes.find((n) => n.id === previewId) ?? nodes[0]

  const stepBy = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(nodes.length - 1, idx + delta))
    const target = nodes[nextIdx]
    if (target) {
      setActiveId(target.id)
      setPreviewId(target.id)
      onRestore?.(target)
    }
  }

  return (
    <div className={`rg-ach ${className}`.trim()}>
      <div className="rg-ach__head">
        <span className="rg-ach__title">Branch History</span>
        <div className="rg-ach__nav">
          <button
            type="button"
            disabled={idx <= 0}
            onClick={() => stepBy(-1)}
          >
            Undo
          </button>
          <button
            type="button"
            disabled={idx >= nodes.length - 1}
            onClick={() => stepBy(1)}
          >
            Redo
          </button>
        </div>
      </div>

      <div className="rg-ach__list" role="listbox" aria-label="Action snapshots">
        {nodes.map((node, i) => {
          const isCurrent = node.id === activeId
          const isPreview = node.id === previewId
          return (
            <button
              key={node.id}
              type="button"
              role="option"
              aria-selected={isPreview}
              className="rg-ach__row"
              data-branch={node.branch}
              data-preview={isPreview ? "on" : undefined}
              data-current={isCurrent ? "on" : undefined}
              onClick={() => setPreviewId(node.id)}
            >
              <span className="rg-ach__rail" aria-hidden="true">
                <span className="rg-ach__dot" />
                {i < nodes.length - 1 ? <span className="rg-ach__stem" /> : null}
              </span>
              <span className="rg-ach__label">{node.label}</span>
              <span className="rg-ach__branch">{node.branch}</span>
              <span className="rg-ach__time">{node.time}</span>
            </button>
          )
        })}
      </div>

      {previewNode ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={previewNode.id}
            className="rg-ach__preview"
            initial={reduced ? undefined : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -3 }}
            transition={{ duration: reduced ? 0 : 0.14 }}
          >
            <span className="rg-ach__summary">{previewNode.summary}</span>
            <button
              type="button"
              className="rg-ach__restore"
              disabled={previewNode.id === activeId}
              onClick={() => {
                setActiveId(previewNode.id)
                onRestore?.(previewNode)
              }}
            >
              {previewNode.id === activeId ? "Active" : "Restore"}
            </button>
          </motion.div>
        </AnimatePresence>
      ) : null}
    </div>
  )
}

export default ActionHistory
