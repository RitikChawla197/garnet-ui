"use client"

import * as React from "react"
import "./tree-view.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TreeNode {
  id: string
  label: string
  /** Optional secondary badge or metadata shown on the right. */
  meta?: string
  /** Child nodes. If omitted while lazy=true, expands via onLoadChildren. */
  children?: TreeNode[]
  /** Enables asynchronous lazy child loading on expand. */
  lazy?: boolean
}

export interface TreeViewProps {
  nodes: TreeNode[]
  /** Controlled expanded IDs. */
  defaultExpandedIds?: string[]
  /** Controlled selected IDs (multi-select). */
  selectedIds?: string[]
  defaultSelectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  onNodesChange?: (next: TreeNode[]) => void
  /** Async fetcher invoked once when expanding a node with lazy=true. */
  onLoadChildren?: (node: TreeNode) => Promise<TreeNode[]>
  className?: string
}

type DropZone = "before" | "inside" | "after"

interface DropTarget {
  id: string
  zone: DropZone
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.1 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function containsNode(tree: TreeNode[], targetId: string, candidateId: string): boolean {
  for (const n of tree) {
    if (n.id === targetId) {
      const check = (items?: TreeNode[]): boolean =>
        Boolean(items?.some((c) => c.id === candidateId || check(c.children)))
      return check(n.children)
    }
    if (n.children && containsNode(n.children, targetId, candidateId)) return true
  }
  return false
}

function removeNode(tree: TreeNode[], id: string): { next: TreeNode[]; removed: TreeNode | null } {
  let removed: TreeNode | null = null
  const walk = (list: TreeNode[]): TreeNode[] =>
    list.reduce<TreeNode[]>((acc, n) => {
      if (n.id === id) {
        removed = n
        return acc
      }
      if (n.children) {
        acc.push({ ...n, children: walk(n.children) })
      } else {
        acc.push(n)
      }
      return acc
    }, [])
  return { next: walk(tree), removed }
}

function insertNode(tree: TreeNode[], targetId: string, zone: DropZone, node: TreeNode): TreeNode[] {
  const walk = (list: TreeNode[]): TreeNode[] => {
    const out: TreeNode[] = []
    for (const item of list) {
      if (item.id === targetId) {
        if (zone === "before") {
          out.push(node, item)
        } else if (zone === "after") {
          out.push(item, node)
        } else {
          out.push({ ...item, children: [...(item.children ?? []), node], lazy: false })
        }
      } else if (item.children) {
        out.push({ ...item, children: walk(item.children) })
      } else {
        out.push(item)
      }
    }
    return out
  }
  return walk(tree)
}

function attachChildren(tree: TreeNode[], id: string, children: TreeNode[]): TreeNode[] {
  return tree.map((n) => {
    if (n.id === id) return { ...n, children, lazy: false }
    if (n.children) return { ...n, children: attachChildren(n.children, id, children) }
    return n
  })
}

export function TreeView({
  nodes: initialNodes,
  defaultExpandedIds = [],
  selectedIds: controlledSelected,
  defaultSelectedIds = [],
  onSelectionChange,
  onNodesChange,
  onLoadChildren,
  className = "",
}: TreeViewProps) {
  const reduce = useReducedMotion()
  const [tree, setTree] = React.useState<TreeNode[]>(initialNodes)
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(defaultExpandedIds))
  const [internalSelected, setInternalSelected] = React.useState<Set<string>>(() => new Set(defaultSelectedIds))
  const [loadingIds, setLoadingIds] = React.useState<Set<string>>(new Set())
  const [dragId, setDragId] = React.useState<string | null>(null)
  const [dropTarget, setDropTarget] = React.useState<DropTarget | null>(null)

  const selectedSet = controlledSelected ? new Set(controlledSelected) : internalSelected

  const updateTree = (next: TreeNode[]) => {
    setTree(next)
    onNodesChange?.(next)
  }

  /**
   * The visible rows, in the order a reader moves through them.
   *
   * role="tree" promises arrow-key navigation; without it the tree is
   * announced as a tree and then cannot be entered, which is worse than
   * not claiming the role at all.
   */
  const visible = React.useMemo(() => {
    const out: { node: TreeNode; depth: number; hasBranch: boolean }[] = []
    const walk = (list: TreeNode[], depth: number) => {
      for (const node of list) {
        const hasBranch = Boolean(node.children?.length || node.lazy)
        out.push({ node, depth, hasBranch })
        if (hasBranch && expanded.has(node.id) && node.children) walk(node.children, depth + 1)
      }
    }
    walk(tree, 0)
    return out
  }, [tree, expanded])

  /* Roving tabindex: exactly one row is in the tab order, so Tab enters
     and leaves the tree rather than walking every node in it. */
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const activeId = focusId && visible.some((v) => v.node.id === focusId)
    ? focusId
    : visible[0]?.node.id ?? null
  const rowRefs = React.useRef(new Map<string, HTMLDivElement | null>())

  const focusRow = React.useCallback((id: string | null) => {
    if (!id) return
    setFocusId(id)
    rowRefs.current.get(id)?.focus()
  }, [])

  const onTreeKeyDown = (e: React.KeyboardEvent) => {
    /* Read the focused row from the DOM, not from state. A row focused
       in this same tick has not re-rendered yet, so the state copy is a
       render behind - and the first keypress after Tab would act on the
       wrong node. */
    const el = (e.target as HTMLElement)?.closest?.('[role="treeitem"]') as HTMLElement | null
    const current_id =
      [...rowRefs.current.entries()].find(([, node]) => node === el)?.[0] ?? activeId
    if (!current_id) return
    const i = visible.findIndex((v) => v.node.id === current_id)
    if (i < 0) return
    const current = visible[i]
    const isOpen = expanded.has(current.node.id)

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        focusRow(visible[Math.min(i + 1, visible.length - 1)]?.node.id ?? null)
        break
      case "ArrowUp":
        e.preventDefault()
        focusRow(visible[Math.max(i - 1, 0)]?.node.id ?? null)
        break
      case "Home":
        e.preventDefault()
        focusRow(visible[0]?.node.id ?? null)
        break
      case "End":
        e.preventDefault()
        focusRow(visible[visible.length - 1]?.node.id ?? null)
        break
      case "ArrowRight":
        e.preventDefault()
        /* Closed branch opens; open branch steps into its first child.
           That second half is the part usually missing. */
        if (current.hasBranch && !isOpen) void toggleExpand(current.node)
        else if (current.hasBranch && isOpen) focusRow(visible[i + 1]?.node.id ?? null)
        break
      case "ArrowLeft": {
        e.preventDefault()
        if (current.hasBranch && isOpen) {
          void toggleExpand(current.node)
          break
        }
        /* Otherwise move to the parent, which is the nearest row above
           at a shallower depth. */
        for (let j = i - 1; j >= 0; j--) {
          if (visible[j].depth < current.depth) {
            focusRow(visible[j].node.id)
            break
          }
        }
        break
      }
      case "Enter":
      case " ":
        e.preventDefault()
        toggleSelect(current.node.id, true)
        break
      default:
        break
    }
  }

  const toggleSelect = (id: string, additive: boolean) => {
    const next = new Set(additive ? selectedSet : selectedSet)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    if (!controlledSelected) setInternalSelected(next)
    onSelectionChange?.(Array.from(next))
  }

  const clearSelection = () => {
    if (!controlledSelected) setInternalSelected(new Set())
    onSelectionChange?.([])
  }

  const toggleExpand = async (node: TreeNode) => {
    const isOpen = expanded.has(node.id)
    if (isOpen) {
      const next = new Set(expanded)
      next.delete(node.id)
      setExpanded(next)
      return
    }
    if (node.lazy && !node.children && onLoadChildren) {
      setLoadingIds((prev) => new Set(prev).add(node.id))
      try {
        const loaded = await onLoadChildren(node)
        setTree((prev) => {
          const updated = attachChildren(prev, node.id, loaded)
          onNodesChange?.(updated)
          return updated
        })
      } finally {
        setLoadingIds((prev) => {
          const next = new Set(prev)
          next.delete(node.id)
          return next
        })
      }
    }
    setExpanded((prev) => new Set(prev).add(node.id))
  }

  const moveNode = (sourceId: string, targetId: string, zone: DropZone) => {
    if (sourceId === targetId) return
    if (containsNode(tree, sourceId, targetId)) return
    const { next, removed } = removeNode(tree, sourceId)
    if (!removed) return
    const updated = insertNode(next, targetId, zone, removed)
    updateTree(updated)
    if (zone === "inside") {
      setExpanded((prev) => new Set(prev).add(targetId))
    }
  }

  const renderNodes = (list: TreeNode[], depth: number) =>
    list.map((node) => {
      const hasBranch = Boolean(node.children?.length || node.lazy)
      const isOpen = expanded.has(node.id)
      const isLoading = loadingIds.has(node.id)
      const isChecked = selectedSet.has(node.id)
      const isDragging = dragId === node.id
      const activeDrop = dropTarget?.id === node.id ? dropTarget.zone : null

      return (
        <div
          key={node.id}
          className="rg-tv__branch"
          role="treeitem"
          aria-expanded={hasBranch ? isOpen : undefined}
          aria-selected={isChecked}
          aria-level={depth + 1}
          tabIndex={node.id === activeId ? 0 : -1}
          ref={(el) => {
            rowRefs.current.set(node.id, el)
          }}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(node.id)
          }}
        >
          <div
            className="rg-tv__row"
            style={{ paddingLeft: 8 + depth * 16 }}
            data-dragging={isDragging ? "on" : undefined}
            data-selected={isChecked ? "on" : undefined}
            data-drop={activeDrop ?? undefined}
            draggable
            onDragStart={(e) => {
              e.stopPropagation()
              setDragId(node.id)
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData("text/plain", node.id)
            }}
            onDragOver={(e) => {
              e.preventDefault()
              e.stopPropagation()
              if (!dragId || dragId === node.id) return
              const rect = e.currentTarget.getBoundingClientRect()
              const ratio = (e.clientY - rect.top) / rect.height
              const zone: DropZone =
                ratio < 0.28 ? "before" : ratio > 0.72 || (!hasBranch && ratio > 0.5) ? "after" : "inside"
              setDropTarget({ id: node.id, zone })
            }}
            onDragLeave={() => {
              setDropTarget((prev) => (prev?.id === node.id ? null : prev))
            }}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const src = dragId || e.dataTransfer.getData("text/plain")
              if (src && dropTarget?.id === node.id) {
                moveNode(src, node.id, dropTarget.zone)
              }
              setDragId(null)
              setDropTarget(null)
            }}
            onDragEnd={() => {
              setDragId(null)
              setDropTarget(null)
            }}
          >
            <button
              type="button"
              className="rg-tv__chev"
              data-hidden={!hasBranch ? "on" : undefined}
              aria-label={isOpen ? `Collapse ${node.label}` : `Expand ${node.label}`}
              onClick={() => hasBranch && toggleExpand(node)}
            >
              {isLoading ? (
                <svg className="rg-tv__spin" viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                  <path d="M14 8 A6 6 0 0 0 8 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <motion.span
                  className="rg-tv__arrow"
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={reduce ? INSTANT : SWAP}
                  aria-hidden="true"
                >
                  ▸
                </motion.span>
              )}
            </button>

            <button
              type="button"
              className="rg-tv__check"
              aria-label={`Select ${node.label}`}
              data-checked={isChecked ? "on" : undefined}
              onClick={(e) => toggleSelect(node.id, e.metaKey || e.ctrlKey || true)}
            >
              {isChecked && (
                <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
                  <motion.path
                    d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? INSTANT : { duration: 0.2, ease: EASE_OUT }}
                  />
                </svg>
              )}
            </button>

            <span
              className="rg-tv__label"
              onClick={() => (hasBranch ? toggleExpand(node) : toggleSelect(node.id, true))}
            >
              {node.label}
            </span>

            {node.meta && <span className="rg-tv__meta">{node.meta}</span>}
            <span className="rg-tv__grip" aria-hidden="true">⋮⋮</span>
          </div>

          <AnimatePresence initial={false}>
            {isOpen && node.children && node.children.length > 0 && (
              <motion.div
                className="rg-tv__children"
                role="group"
                initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
                animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                {renderNodes(node.children, depth + 1)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )
    })

  return (
    <div className={`rg-tv ${className}`}>
      <div className="rg-tv__head">
        <span className="rg-tv__hint">Drag to reorder · Click branch to expand</span>
        <div className="rg-tv__head-right">
          {selectedSet.size > 0 && (
            <>
              <span className="rg-tv__sel-pill">{selectedSet.size} selected</span>
              <motion.button
                type="button"
                className="rg-tv__clear"
                onClick={clearSelection}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                transition={PRESS}
              >
                Clear
              </motion.button>
            </>
          )}
        </div>
      </div>

      <div className="rg-tv__well" role="tree" aria-multiselectable="true" onKeyDown={onTreeKeyDown}>
        {renderNodes(tree, 0)}
      </div>
    </div>
  )
}

export default TreeView
