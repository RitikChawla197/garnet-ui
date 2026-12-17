"use client"

import * as React from "react"
import "./workflow-builder.css"
import { motion, useReducedMotion } from "motion/react"

export type WorkflowStepStatus = "idle" | "running" | "done"

export interface WorkflowStepNode {
  id: string
  kind: string
  label: string
  detail: string
}

export interface WorkflowNodeProps {
  node: WorkflowStepNode
  status: WorkflowStepStatus
  selected: boolean
  onSelect: () => void
}

export function WorkflowNode({ node, status, selected, onSelect }: WorkflowNodeProps) {
  const reduced = Boolean(useReducedMotion())
  return (
    <motion.button
      type="button"
      className="rg-wfb__node"
      data-status={status}
      data-selected={selected ? "on" : undefined}
      onClick={onSelect}
      whileTap={reduced ? undefined : { scale: 0.97 }}
    >
      <span className="rg-wfb__kind">{node.kind}</span>
      <span className="rg-wfb__label">{node.label}</span>
    </motion.button>
  )
}

export interface WorkflowEdgeProps {
  active: boolean
}

export function WorkflowEdge({ active }: WorkflowEdgeProps) {
  return (
    <span className="rg-wfb__edge" data-active={active ? "on" : undefined} aria-hidden="true">
      <span className="rg-wfb__edge-pulse" />
    </span>
  )
}

export interface WorkflowPaletteProps {
  onAdd: (kind: string, label: string, detail: string) => void
  disabled: boolean
}

export function WorkflowPalette({ onAdd, disabled }: WorkflowPaletteProps) {
  return (
    <div className="rg-wfb__palette">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAdd("Guard", "PII Filter", "Masks sensitive emails & tokens")}
      >
        + Filter
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAdd("Notify", "Webhook", "Posts JSON result to Slack")}
      >
        + Webhook
      </button>
    </div>
  )
}

export interface WorkflowBuilderProps {
  initialNodes?: WorkflowStepNode[]
  className?: string
}

const DEFAULT_WORKFLOW: WorkflowStepNode[] = [
  { id: "w1", kind: "Trigger", label: "Webhook In", detail: "Listens for PR events" },
  { id: "w2", kind: "Model", label: "Summarize", detail: "Extracts concise diff summary" },
  { id: "w3", kind: "Action", label: "Post Reply", detail: "Writes comment back to thread" },
]

/**
 * Workflow Builder — Interactive connected automation pipeline with node palette
 * additions, edge connectors, inspection bar, and deterministic run simulation.
 */
export function WorkflowBuilder({
  initialNodes = DEFAULT_WORKFLOW,
  className = "",
}: WorkflowBuilderProps) {
  const [nodes, setNodes] = React.useState<WorkflowStepNode[]>(initialNodes)
  const [selectedId, setSelectedId] = React.useState<string>(initialNodes[0]?.id ?? "w1")
  const [runStep, setRunStep] = React.useState<number>(-1)
  const timerRef = React.useRef<number[]>([])

  React.useEffect(() => {
    return () => {
      timerRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const startRun = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id))
    timerRef.current = []
    setRunStep(0)
    nodes.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setRunStep(idx + 1)
      }, (idx + 1) * 520)
      timerRef.current.push(id)
    })
  }

  const handleAdd = (kind: string, label: string, detail: string) => {
    if (nodes.length >= 4) return
    const next: WorkflowStepNode = {
      id: `w-${Date.now()}`,
      kind,
      label,
      detail,
    }
    setNodes((prev) => [...prev, next])
    setSelectedId(next.id)
    setRunStep(-1)
  }

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0]
  const valid = nodes.length >= 2

  return (
    <div className={`rg-wfb ${className}`.trim()}>
      <div className="rg-wfb__head">
        <span className="rg-wfb__valid" data-ok={valid ? "on" : undefined}>
          {valid ? `Valid · ${nodes.length} steps` : "Add step"}
        </span>
        <WorkflowPalette onAdd={handleAdd} disabled={nodes.length >= 4} />
        <button type="button" className="rg-wfb__run" onClick={startRun}>
          {runStep >= 0 && runStep < nodes.length ? "Running..." : "Simulate"}
        </button>
      </div>

      <div className="rg-wfb__canvas">
        {nodes.map((node, idx) => {
          const status: WorkflowStepStatus =
            runStep < 0 ? "idle" : idx < runStep ? "done" : idx === runStep ? "running" : "idle"
          return (
            <React.Fragment key={node.id}>
              <WorkflowNode
                node={node}
                status={status}
                selected={node.id === selectedId}
                onSelect={() => setSelectedId(node.id)}
              />
              {idx < nodes.length - 1 ? <WorkflowEdge active={runStep > idx} /> : null}
            </React.Fragment>
          )
        })}
      </div>

      {selectedNode ? (
        <div className="rg-wfb__detail">
          <span className="rg-wfb__detail-tag">{selectedNode.kind}</span>
          <span className="rg-wfb__detail-text">{selectedNode.detail}</span>
        </div>
      ) : null}
    </div>
  )
}

export default WorkflowBuilder
