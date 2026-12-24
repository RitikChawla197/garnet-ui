"use client"

import * as React from "react"
import "./data-table.css"

export interface Column<T> {
  key: string
  header: string
  width?: number
  minWidth?: number
  sortable?: boolean
  align?: "left" | "right"
  /** Falls back to String(row[key]). */
  render?: (row: T) => React.ReactNode
  /** Falls back to row[key]; return a primitive to sort by. */
  sortValue?: (row: T) => string | number
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  selectable?: boolean
  selected?: string[]
  onSelectionChange?: (ids: string[]) => void
  height?: number
  emptyText?: string
  "aria-label"?: string
  className?: string
}

interface Sort { key: string; dir: "asc" | "desc" }

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable = false,
  selected,
  onSelectionChange,
  height = 320,
  emptyText = "Nothing to show",
  "aria-label": ariaLabel = "Data",
  className,
}: DataTableProps<T>) {
  const [sorts, setSorts] = React.useState<Sort[]>([])
  const [widths, setWidths] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(columns.map((c) => [c.key, c.width ?? 160])),
  )

  const controlled = selected !== undefined
  const [internal, setInternal] = React.useState<string[]>([])
  const chosen = React.useMemo(() => new Set(controlled ? selected : internal), [controlled, selected, internal])

  const anchor = React.useRef<string | null>(null)
  const resizing = React.useRef<{ key: string; startX: number; startW: number } | null>(null)

  const commit = React.useCallback(
    (next: Set<string>) => {
      const ids = rows.map(rowKey).filter((id) => next.has(id))
      if (!controlled) setInternal(ids)
      onSelectionChange?.(ids)
    },
    [controlled, onSelectionChange, rowKey, rows],
  )

  /** Shift adds a secondary sort rather than replacing the primary one. */
  function toggleSort(col: Column<T>, additive: boolean) {
    if (!col.sortable) return
    setSorts((prev) => {
      const at = prev.findIndex((s) => s.key === col.key)
      if (!additive) {
        if (at === -1) return [{ key: col.key, dir: "asc" }]
        if (prev[at].dir === "asc") return [{ key: col.key, dir: "desc" }]
        return []
      }
      if (at === -1) return [...prev, { key: col.key, dir: "asc" }]
      const next = [...prev]
      if (next[at].dir === "asc") next[at] = { key: col.key, dir: "desc" }
      else next.splice(at, 1)
      return next
    })
  }

  const sorted = React.useMemo(() => {
    if (sorts.length === 0) return rows
    const byKey = Object.fromEntries(columns.map((c) => [c.key, c]))
    const val = (row: T, key: string) => {
      const col = byKey[key]
      if (col?.sortValue) return col.sortValue(row)
      const raw = (row as Record<string, unknown>)[key]
      return typeof raw === "number" ? raw : String(raw ?? "")
    }
    // Copy before sorting: mutating the caller's array in place is a
    // surprise that shows up as a stale render somewhere else entirely.
    return [...rows].sort((a, b) => {
      for (const s of sorts) {
        const av = val(a, s.key)
        const bv = val(b, s.key)
        if (av === bv) continue
        const cmp = typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv), undefined, { numeric: true })
        return s.dir === "asc" ? cmp : -cmp
      }
      return 0
    })
  }, [columns, rows, sorts])

  function startResize(e: React.PointerEvent, col: Column<T>) {
    e.preventDefault()
    e.stopPropagation()
    resizing.current = { key: col.key, startX: e.clientX, startW: widths[col.key] ?? 160 }
    const min = col.minWidth ?? 70

    const onMove = (ev: PointerEvent) => {
      const r = resizing.current
      if (!r) return
      setWidths((w) => ({ ...w, [r.key]: Math.max(min, r.startW + (ev.clientX - r.startX)) }))
    }
    const onUp = () => {
      resizing.current = null
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      document.body.classList.remove("rg-dt-resizing")
    }
    document.body.classList.add("rg-dt-resizing")
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  function clickRow(id: string, e: React.MouseEvent) {
    if (!selectable) return
    const next = new Set(chosen)
    if (e.shiftKey && anchor.current) {
      const ids = sorted.map(rowKey)
      const a = ids.indexOf(anchor.current)
      const b = ids.indexOf(id)
      if (a !== -1 && b !== -1) for (let i = Math.min(a, b); i <= Math.max(a, b); i++) next.add(ids[i])
    } else {
      if (next.has(id)) next.delete(id)
      else next.add(id)
      anchor.current = id
    }
    commit(next)
  }

  const allIds = sorted.map(rowKey)
  const allOn = allIds.length > 0 && allIds.every((id) => chosen.has(id))
  const someOn = allIds.some((id) => chosen.has(id))

  const total = columns.reduce((n, c) => n + (widths[c.key] ?? 160), 0) + (selectable ? 40 : 0)

  return (
    <div className={["rg-dt", className].filter(Boolean).join(" ")}>
      <div className="rg-dt__scroll" style={{ height }}>
        <table
          className="rg-dt__table"
          aria-label={ariaLabel}
          aria-rowcount={rows.length}
          // Fixed layout with explicit widths: without it the browser
          // re-measures every column on each render and a resize drag
          // fights the auto algorithm.
          style={{ width: total, tableLayout: "fixed" }}
        >
          <thead>
            <tr>
              {selectable ? (
                <th className="rg-dt__pick" style={{ width: 40 }}>
                  <input
                    type="checkbox"
                    checked={allOn}
                    ref={(el) => {
                      if (el) el.indeterminate = !allOn && someOn
                    }}
                    aria-label={allOn ? "Clear selection" : "Select all rows"}
                    onChange={() => commit(allOn ? new Set() : new Set(allIds))}
                  />
                </th>
              ) : null}

              {columns.map((col) => {
                const s = sorts.find((x) => x.key === col.key)
                const order = sorts.length > 1 && s ? sorts.indexOf(s) + 1 : null
                return (
                  <th
                    key={col.key}
                    style={{ width: widths[col.key] }}
                    data-align={col.align}
                    aria-sort={s ? (s.dir === "asc" ? "ascending" : "descending") : col.sortable ? "none" : undefined}
                  >
                    <div className="rg-dt__th">
                      {col.sortable ? (
                        <button
                          type="button"
                          className="rg-dt__sort"
                          onClick={(e) => toggleSort(col, e.shiftKey)}
                        >
                          <span>{col.header}</span>
                          <span className="rg-dt__arrow" data-dir={s?.dir} aria-hidden="true">
                            <svg viewBox="0 0 16 16"><path d="M8 3.5v9M4.5 7 8 3.5 11.5 7" /></svg>
                          </span>
                          {order ? <span className="rg-dt__order" aria-hidden="true">{order}</span> : null}
                        </button>
                      ) : (
                        <span className="rg-dt__plain">{col.header}</span>
                      )}

                      <span
                        className="rg-dt__grip"
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize ${col.header}`}
                        tabIndex={0}
                        onPointerDown={(e) => startResize(e, col)}
                        onKeyDown={(e) => {
                          const min = col.minWidth ?? 70
                          const step = e.shiftKey ? 24 : 8
                          if (e.key === "ArrowLeft") {
                            e.preventDefault()
                            setWidths((w) => ({ ...w, [col.key]: Math.max(min, (w[col.key] ?? 160) - step) }))
                          } else if (e.key === "ArrowRight") {
                            e.preventDefault()
                            setWidths((w) => ({ ...w, [col.key]: (w[col.key] ?? 160) + step }))
                          }
                        }}
                      />
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td className="rg-dt__empty" colSpan={columns.length + (selectable ? 1 : 0)}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              sorted.map((row, i) => {
                const id = rowKey(row)
                const on = chosen.has(id)
                return (
                  <tr
                    key={id}
                    aria-rowindex={i + 2}
                    aria-selected={selectable ? on : undefined}
                    data-on={on ? "" : undefined}
                    onClick={(e) => clickRow(id, e)}
                  >
                    {selectable ? (
                      <td className="rg-dt__pick">
                        <input
                          type="checkbox"
                          checked={on}
                          aria-label={`Select row ${i + 1}`}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => clickRow(id, e as unknown as React.MouseEvent)}
                        />
                      </td>
                    ) : null}
                    {columns.map((col) => (
                      <td key={col.key} data-align={col.align} style={{ width: widths[col.key] }}>
                        <span className="rg-dt__cell">
                          {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "")}
                        </span>
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="rg-dt__foot">
        <span>{rows.length} rows</span>
        {selectable ? <span>{chosen.size} selected</span> : null}
        {sorts.length > 0 ? (
          <button type="button" className="rg-dt__reset" onClick={() => setSorts([])}>
            Clear sort
          </button>
        ) : (
          <span className="rg-dt__tip">Shift-click a header to add a sort</span>
        )}
      </div>
    </div>
  )
}

export default DataTable
