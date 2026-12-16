"use client"

import * as React from "react"
import "./conversation-branch-tree.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ConversationBranchNode {
  id: string
  parentId?: string | null
  label: string
  turnLabel: string
  strategy: string
  tokens: number
  summary: string
}

export interface ConversationBranchTreeProps {
  nodes: ConversationBranchNode[]
  defaultActiveId?: string
  onFork?: (created: ConversationBranchNode, parent: ConversationBranchNode) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function ConversationBranchTree({
  nodes,
  defaultActiveId,
  onFork,
  className = "",
}: ConversationBranchTreeProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [branchNodes, setBranchNodes] = React.useState<ConversationBranchNode[]>(nodes)
  const [activeId, setActiveId] = React.useState(defaultActiveId ?? nodes[1]?.id ?? nodes[0]?.id ?? "")
  const [compareMode, setCompareMode] = React.useState(false)

  const activeNode = React.useMemo(
    () => branchNodes.find((n) => n.id === activeId) ?? branchNodes[0],
    [branchNodes, activeId],
  )

  const comparePartner = React.useMemo(() => {
    if (!activeNode) return null
    const sibling = branchNodes.find(
      (n) => n.id !== activeNode.id && n.parentId === activeNode.parentId && activeNode.parentId,
    )
    return sibling ?? branchNodes.find((n) => n.id !== activeNode.id) ?? null
  }, [branchNodes, activeNode])

  const depthOf = React.useCallback(
    (node: ConversationBranchNode): number => {
      let depth = 0
      let cur: ConversationBranchNode | undefined = node
      while (cur?.parentId && depth < 4) {
        depth += 1
        cur = branchNodes.find((n) => n.id === cur?.parentId)
      }
      return depth
    },
    [branchNodes],
  )

  const forkActive = () => {
    if (!activeNode) return
    const nextIndex = branchNodes.length + 1
    const forkNode: ConversationBranchNode = {
      id: `fork-${nextIndex}`,
      parentId: activeNode.parentId ?? activeNode.id,
      label: `Branch ${String.fromCharCode(64 + nextIndex - 1)}`,
      turnLabel: `${activeNode.turnLabel}.${nextIndex - 1}`,
      strategy: "Counterfactual",
      tokens: Math.max(24, activeNode.tokens - 14),
      summary: `Forked from ${activeNode.label}: tests stricter downside weighting before committing budget.`,
    }
    setBranchNodes((prev) => [...prev, forkNode])
    setActiveId(forkNode.id)
    setCompareMode(true)
    onFork?.(forkNode, activeNode)
  }

  if (!activeNode) return null

  const tokenDiff = comparePartner ? activeNode.tokens - comparePartner.tokens : 0

  return (
    <div className={`rg-cbt ${className}`}>
      <div className="rg-cbt__bar">
        <div className="rg-cbt__bar-left">
          <span className="rg-cbt__dot" aria-hidden="true" />
          <span className="rg-cbt__head-title">Thread Forks ({branchNodes.length})</span>
        </div>
        <div className="rg-cbt__bar-actions">
          <button
            type="button"
            className="rg-cbt__mode"
            data-on={compareMode ? "on" : undefined}
            aria-pressed={compareMode}
            onClick={() => setCompareMode((v) => !v)}
          >
            {compareMode ? "Focus" : "Compare"}
          </button>
          <motion.button
            type="button"
            className="rg-cbt__fork"
            onClick={forkActive}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
              <circle cx="4.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="4.5" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="11.5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M4.5 5 V11 M4.5 8.5 C4.5 6.8 11.5 8 11.5 7.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span>Fork</span>
          </motion.button>
        </div>
      </div>

      <div className="rg-cbt__body">
        <div className="rg-cbt__tree" role="tablist" aria-label="Conversation branches">
          {branchNodes.slice(0, 4).map((node) => {
            const active = node.id === activeNode.id
            const depth = depthOf(node)
            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-cbt__node"
                data-depth={depth > 0 ? "1" : "0"}
                data-active={active ? "on" : undefined}
                onClick={() => setActiveId(node.id)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-cbt-hi-${scopeId}`}
                    className="rg-cbt__node-bg"
                    transition={reduce ? INSTANT : TRACK}
                    aria-hidden="true"
                  />
                )}
                {depth > 0 && <span className="rg-cbt__branch-line" aria-hidden="true" />}
                <span className="rg-cbt__node-main">
                  <span className="rg-cbt__node-label">{node.label}</span>
                  <span className="rg-cbt__node-strat">{node.strategy}</span>
                </span>
                <span className="rg-cbt__turn">{node.turnLabel}</span>
              </button>
            )
          })}
        </div>

        <div className="rg-cbt__detail" role="tabpanel">
          <AnimatePresence mode="popLayout" initial={false}>
            {compareMode && comparePartner ? (
              <motion.div
                key={`cmp-${activeNode.id}-${comparePartner.id}`}
                className="rg-cbt__cmp"
                initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <div className="rg-cbt__cmp-head">
                  <span className="rg-cbt__pill">{activeNode.label} vs {comparePartner.label}</span>
                  <span className="rg-cbt__delta" data-neg={tokenDiff < 0 ? "on" : undefined}>
                    {tokenDiff >= 0 ? `+${tokenDiff}` : tokenDiff} tok
                  </span>
                </div>
                <div className="rg-cbt__cmp-cards">
                  <div className="rg-cbt__cmp-card" data-primary="on">
                    <span className="rg-cbt__cmp-name">{activeNode.label}</span>
                    <p className="rg-cbt__cmp-text">{activeNode.summary}</p>
                  </div>
                  <div className="rg-cbt__cmp-card">
                    <span className="rg-cbt__cmp-name">{comparePartner.label}</span>
                    <p className="rg-cbt__cmp-text">{comparePartner.summary}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`focus-${activeNode.id}`}
                className="rg-cbt__focus"
                initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <div className="rg-cbt__fhead">
                  <span className="rg-cbt__pill">{activeNode.strategy}</span>
                  <span className="rg-cbt__tok">{activeNode.tokens} tokens</span>
                </div>
                <p className="rg-cbt__summary">{activeNode.summary}</p>
                <span className="rg-cbt__hint">
                  {activeNode.parentId ? `Forked from ${activeNode.parentId}` : "Root turn"} · click Fork to branch
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
