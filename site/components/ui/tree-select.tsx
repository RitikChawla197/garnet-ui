"use client"

import * as React from "react"
import "./tree-select.css"

export interface TreeNode {
  id: string
  label: string
  children?: TreeNode[]
  disabled?: boolean
}

export interface TreeSelectProps {
  nodes: TreeNode[]
  value?: string[]
  defaultValue?: string[]
  /** Fires with every selected id, leaves and fully-selected branches alike. */
  onChange?: (ids: string[]) => void
  searchable?: boolean
  defaultExpanded?: string[]
  disabled?: boolean
  name?: string
  "aria-label"?: string
  className?: string
}

type Check = "on" | "off" | "partial"

function leavesOf(node: TreeNode): string[] {
  if (!node.children?.length) return node.disabled ? [] : [node.id]
  return node.children.flatMap(leavesOf)
}

function walk(nodes: TreeNode[], fn: (n: TreeNode, parents: TreeNode[]) => void, parents: TreeNode[] = []) {
  for (const n of nodes) {
    fn(n, parents)
    if (n.children) walk(n.children, fn, [...parents, n])
  }
}

export function TreeSelect({
  nodes,
  value,
  defaultValue,
  onChange,
  searchable = true,
  defaultExpanded,
  disabled = false,
  name,
  "aria-label": ariaLabel = "Tree",
  className,
}: TreeSelectProps) {
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? [])
  const selected = React.useMemo(() => new Set(controlled ? value : internal), [controlled, value, internal])

  const [expanded, setExpanded] = React.useState<Set<string>>(
    () => new Set(defaultExpanded ?? nodes.map((n) => n.id)),
  )
  const [query, setQuery] = React.useState("")

  const commit = React.useCallback(
    (next: Set<string>) => {
      const ids = [...next]
      if (!controlled) setInternal(ids)
      onChange?.(ids)
    },
    [controlled, onChange],
  )

  /**
   * A branch is on when every selectable leaf under it is on, partial when
   * some are. Deriving this from the leaves rather than storing a state per
   * node is what keeps parents and children from drifting apart.
   */
  const stateOf = React.useCallback(
    (node: TreeNode): Check => {
      const leaves = leavesOf(node)
      if (leaves.length === 0) return "off"
      const on = leaves.filter((id) => selected.has(id)).length
      return on === 0 ? "off" : on === leaves.length ? "on" : "partial"
    },
    [selected],
  )

  function toggle(node: TreeNode) {
    if (disabled || node.disabled) return
    const leaves = leavesOf(node)
    const next = new Set(selected)
    const turningOn = stateOf(node) !== "on"
    for (const id of leaves) {
      if (turningOn) next.add(id)
      else next.delete(id)
    }
    commit(next)
  }

  // Matching keeps ancestors, so a hit three levels down is still reachable.
  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    const keep = new Set<string>()
    walk(nodes, (n, parents) => {
      if (n.label.toLowerCase().includes(q)) {
        keep.add(n.id)
        for (const p of parents) keep.add(p.id)
        for (const leaf of leavesOf(n)) keep.add(leaf)
      }
    })
    return keep
  }, [nodes, query])

  const rows: { node: TreeNode; depth: number }[] = []
  const collect = (list: TreeNode[], depth: number) => {
    for (const n of list) {
      if (visible && !visible.has(n.id)) continue
      rows.push({ node: n, depth })
      if (n.children?.length && (expanded.has(n.id) || visible)) collect(n.children, depth + 1)
    }
  }
  collect(nodes, 0)

  const allLeaves = React.useMemo(() => nodes.flatMap(leavesOf), [nodes])
  const chosen = allLeaves.filter((id) => selected.has(id)).length

  return (
    <div className={["rg-tsel", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {searchable ? (
        <input
          className="rg-tsel__search"
          type="text"
          autoComplete="off"
          placeholder="Filter"
          value={query}
          disabled={disabled}
          aria-label="Filter tree"
          onChange={(e) => setQuery(e.target.value)}
        />
      ) : null}

      <ul className="rg-tsel__tree" role="tree" aria-label={ariaLabel} aria-multiselectable="true">
        {rows.map(({ node, depth }) => {
          const state = stateOf(node)
          const branch = Boolean(node.children?.length)
          const isOpen = expanded.has(node.id) || Boolean(visible)
          return (
            <li
              key={node.id}
              className="rg-tsel__row"
              role="treeitem"
              aria-level={depth + 1}
              aria-selected={state === "on"}
              aria-checked={state === "partial" ? "mixed" : state === "on"}
              aria-expanded={branch ? isOpen : undefined}
              aria-disabled={node.disabled || undefined}
              style={{ ["--rg-ts-depth" as string]: depth }}
            >
              <button
                type="button"
                className="rg-tsel__twisty"
                tabIndex={-1}
                aria-hidden={!branch}
                disabled={!branch || disabled || Boolean(visible)}
                onClick={() =>
                  setExpanded((prev) => {
                    const next = new Set(prev)
                    if (next.has(node.id)) next.delete(node.id)
                    else next.add(node.id)
                    return next
                  })
                }
              >
                {branch ? (
                  <svg viewBox="0 0 16 16" data-open={isOpen || undefined}>
                    <path d="M6 4l4 4-4 4" />
                  </svg>
                ) : null}
              </button>

              <button
                type="button"
                className="rg-tsel__label"
                disabled={disabled || node.disabled}
                onClick={() => toggle(node)}
              >
                <span className="rg-tsel__box" data-state={state} aria-hidden="true">
                  {state === "on" ? (
                    <svg viewBox="0 0 16 16"><path d="M3.6 8.3 6.5 11.2 12.4 5.3" /></svg>
                  ) : state === "partial" ? (
                    <svg viewBox="0 0 16 16"><path d="M4 8h8" /></svg>
                  ) : null}
                </span>
                <span className="rg-tsel__text">{node.label}</span>
                {branch ? (
                  <span className="rg-tsel__count">{leavesOf(node).length}</span>
                ) : null}
              </button>
            </li>
          )
        })}

        {rows.length === 0 ? <li className="rg-tsel__none">No matches</li> : null}
      </ul>

      <div className="rg-tsel__foot">
        <span>
          {chosen} of {allLeaves.length} selected
        </span>
        <button
          type="button"
          className="rg-tsel__clear"
          disabled={disabled || chosen === 0}
          onClick={() => commit(new Set())}
        >
          Clear
        </button>
      </div>

      {name ? <input type="hidden" name={name} value={[...selected].join(",")} /> : null}
    </div>
  )
}

export default TreeSelect
