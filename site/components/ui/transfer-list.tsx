"use client"

import * as React from "react"
import "./transfer-list.css"

export interface TransferItem {
  id: string
  label: string
  meta?: string
  disabled?: boolean
}

export interface TransferListProps {
  items: TransferItem[]
  /** Ids on the right-hand side. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (selected: string[]) => void
  titles?: [string, string]
  searchable?: boolean
  height?: number
  disabled?: boolean
  name?: string
  className?: string
}

type SideKey = "left" | "right"

export function TransferList({
  items,
  value,
  defaultValue,
  onChange,
  titles = ["Available", "Selected"],
  searchable = true,
  height = 210,
  disabled = false,
  name,
  className,
}: TransferListProps) {
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? [])
  const chosen = React.useMemo(
    () => new Set(controlled ? value : internal),
    [controlled, value, internal],
  )

  const [marked, setMarked] = React.useState<Record<SideKey, Set<string>>>({
    left: new Set(),
    right: new Set(),
  })
  const [query, setQuery] = React.useState<Record<SideKey, string>>({ left: "", right: "" })
  // Anchor for shift-ranges, per side — the thing that makes these usable
  // when you have forty items to move.
  const anchor = React.useRef<Record<SideKey, string | null>>({ left: null, right: null })

  const commit = React.useCallback(
    (next: Set<string>) => {
      const ids = items.filter((i) => next.has(i.id)).map((i) => i.id)
      if (!controlled) setInternal(ids)
      onChange?.(ids)
    },
    [controlled, items, onChange],
  )

  const sides: Record<SideKey, TransferItem[]> = {
    left: items.filter((i) => !chosen.has(i.id)),
    right: items.filter((i) => chosen.has(i.id)),
  }

  const shown = (side: SideKey) => {
    const q = query[side].trim().toLowerCase()
    if (!q) return sides[side]
    return sides[side].filter(
      (i) => i.label.toLowerCase().includes(q) || i.meta?.toLowerCase().includes(q),
    )
  }

  /** Only the modifier flags are read, so a keyboard event works here too. */
  type Mods = { shiftKey: boolean; metaKey: boolean; ctrlKey: boolean }

  function click(side: SideKey, item: TransferItem, e: Mods) {
    if (disabled || item.disabled) return
    const list = shown(side)
    const next = new Set(marked[side])

    if (e.shiftKey && anchor.current[side]) {
      const a = list.findIndex((i) => i.id === anchor.current[side])
      const b = list.findIndex((i) => i.id === item.id)
      if (a !== -1 && b !== -1) {
        for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
          if (!list[i].disabled) next.add(list[i].id)
        }
      }
    } else if (e.metaKey || e.ctrlKey) {
      if (next.has(item.id)) next.delete(item.id)
      else next.add(item.id)
      anchor.current[side] = item.id
    } else {
      next.clear()
      next.add(item.id)
      anchor.current[side] = item.id
    }

    setMarked({ ...marked, [side]: next })
  }

  function move(dir: SideKey, all = false) {
    if (disabled) return
    const from: SideKey = dir === "right" ? "left" : "right"
    const pool = all ? shown(from).filter((i) => !i.disabled).map((i) => i.id) : [...marked[from]]
    if (pool.length === 0) return

    const next = new Set(chosen)
    for (const id of pool) {
      if (dir === "right") next.add(id)
      else next.delete(id)
    }
    commit(next)
    setMarked({ left: new Set(), right: new Set() })
    anchor.current = { left: null, right: null }
  }

  function pane(side: SideKey) {
    const list = shown(side)
    const title = side === "left" ? titles[0] : titles[1]
    return (
      <div className="rg-tfl__pane">
        <div className="rg-tfl__head">
          <span className="rg-tfl__title">{title}</span>
          <span className="rg-tfl__count">{sides[side].length}</span>
        </div>

        {searchable ? (
          <input
            className="rg-tfl__search"
            type="text"
            autoComplete="off"
            placeholder="Filter"
            value={query[side]}
            disabled={disabled}
            aria-label={`Filter ${title}`}
            onChange={(e) => setQuery({ ...query, [side]: e.target.value })}
          />
        ) : null}

        <ul
          className="rg-tfl__list"
          role="listbox"
          aria-multiselectable="true"
          aria-label={title}
          style={{ height }}
          // Double-click is the shortcut people reach for first.
          onDoubleClick={() => move(side === "left" ? "right" : "left")}
          /* role="listbox" promises arrow navigation. Without it the
             move buttons are reachable but nothing can be selected to
             move, so a keyboard user can only ever "move all". */
          onKeyDown={(e) => {
            const options = Array.from(
              e.currentTarget.querySelectorAll<HTMLLIElement>('[role="option"]'),
            )
            if (!options.length) return
            const el = (e.target as HTMLElement).closest('[role="option"]') as HTMLLIElement | null
            const i = el ? options.indexOf(el) : -1
            const go = (n: number) => {
              e.preventDefault()
              const next = options[Math.max(0, Math.min(n, options.length - 1))]
              next?.focus()
            }
            if (e.key === "ArrowDown") return go(i + 1)
            if (e.key === "ArrowUp") return go(i < 0 ? 0 : i - 1)
            if (e.key === "Home") return go(0)
            if (e.key === "End") return go(options.length - 1)
            if ((e.key === " " || e.key === "Enter") && i >= 0) {
              e.preventDefault()
              const item = shown(side)[i]
              /* Space toggles one; Enter moves what is selected. */
              if (e.key === " ") click(side, item, { shiftKey: e.shiftKey, metaKey: true, ctrlKey: true })
              else move(side === "left" ? "right" : "left")
            }
          }}
        >
          {list.length === 0 ? (
            <li className="rg-tfl__none">{query[side] ? "No matches" : "Nothing here"}</li>
          ) : (
            list.map((item) => (
              <li
                key={item.id}
                role="option"
                aria-selected={marked[side].has(item.id)}
                aria-disabled={item.disabled || undefined}
                className="rg-tfl__item"
                data-on={marked[side].has(item.id) ? "" : undefined}
                tabIndex={
                  item.disabled ? -1 : marked[side].has(item.id) || list.indexOf(item) === 0 ? 0 : -1
                }
                onClick={(e) => click(side, item, e)}
              >
                <span className="rg-tfl__label">{item.label}</span>
                {item.meta ? <span className="rg-tfl__meta">{item.meta}</span> : null}
              </li>
            ))
          )}
        </ul>
      </div>
    )
  }

  const canRight = marked.left.size > 0
  const canLeft = marked.right.size > 0

  return (
    <div className={["rg-tfl", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {pane("left")}

      <div className="rg-tfl__controls">
        <button type="button" disabled={disabled || sides.left.length === 0} aria-label={`Move all to ${titles[1]}`} onClick={() => move("right", true)}>
          <svg viewBox="0 0 16 16"><path d="M3 4l4 4-4 4M9 4l4 4-4 4" /></svg>
        </button>
        <button type="button" disabled={!canRight || disabled} aria-label={`Move selected to ${titles[1]}`} onClick={() => move("right")}>
          <svg viewBox="0 0 16 16"><path d="M6 4l4 4-4 4" /></svg>
        </button>
        <button type="button" disabled={!canLeft || disabled} aria-label={`Move selected to ${titles[0]}`} onClick={() => move("left")}>
          <svg viewBox="0 0 16 16"><path d="M10 4L6 8l4 4" /></svg>
        </button>
        <button type="button" disabled={disabled || sides.right.length === 0} aria-label={`Move all to ${titles[0]}`} onClick={() => move("left", true)}>
          <svg viewBox="0 0 16 16"><path d="M13 4L9 8l4 4M7 4L3 8l4 4" /></svg>
        </button>
      </div>

      {pane("right")}

      {name ? <input type="hidden" name={name} value={[...chosen].join(",")} /> : null}
    </div>
  )
}

export default TransferList
