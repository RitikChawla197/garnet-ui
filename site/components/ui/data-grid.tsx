"use client"

import * as React from "react"
import "./data-grid.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface DataGridColumn<T extends Record<string, string | number>> {
  key: keyof T & string
  label: string
  width?: number
  align?: "left" | "right"
  sortable?: boolean
}

export interface DataGridProps<T extends Record<string, string | number>> {
  rows: T[]
  columns: DataGridColumn<T>[]
  /** Column key used for row grouping and pivot rows. */
  groupBy?: keyof T & string
  /** Column key used for pivot columns. */
  pivotBy?: keyof T & string
  /** Optional numeric metric key summed inside pivot cells (defaults to row count). */
  metricKey?: keyof T & string
  /** Viewport height of the virtualized body in px. Defaults to 160. */
  height?: number
  /** Filename used by Export CSV. Defaults to "garnet-export.csv". */
  exportFilename?: string
  onExport?: (csv: string) => void
  className?: string
}

type ViewMode = "flat" | "grouped" | "pivot"

interface VirtualItem<T> {
  kind: "group" | "row"
  key: string
  groupValue?: string
  count?: number
  row?: T
}

const ROW_HEIGHT = 32
const OVERSCAN = 4
const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function csvEscape(v: string | number | undefined): string {
  const s = String(v ?? "")
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function DataGrid<T extends Record<string, string | number>>({
  rows,
  columns,
  groupBy,
  pivotBy,
  metricKey,
  height = 160,
  exportFilename = "garnet-export.csv",
  onExport,
  className = "",
}: DataGridProps<T>) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()

  const [mode, setMode] = React.useState<ViewMode>("flat")
  const [sortKey, setSortKey] = React.useState<string | null>(null)
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc")
  const [widths, setWidths] = React.useState<Record<string, number>>(() => {
    const out: Record<string, number> = {}
    for (const c of columns) out[c.key] = c.width ?? 116
    return out
  })
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const [scrollTop, setScrollTop] = React.useState(0)
  const [exported, setExported] = React.useState(false)
  const exportTimerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(exportTimerRef.current), [])

  const sortedRows = React.useMemo(() => {
    if (!sortKey) return rows
    const copy = [...rows]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
    return copy
  }, [rows, sortKey, sortDir])

  const virtualList = React.useMemo<VirtualItem<T>[]>(() => {
    if (mode !== "grouped" || !groupBy) {
      return sortedRows.map((row, idx) => ({
        kind: "row",
        key: String(row.id ?? idx),
        row,
      }))
    }
    const groups = new Map<string, T[]>()
    for (const r of sortedRows) {
      const gk = String(r[groupBy] ?? "Other")
      const arr = groups.get(gk)
      if (arr) arr.push(r)
      else groups.set(gk, [r])
    }
    const out: VirtualItem<T>[] = []
    for (const [gk, list] of groups) {
      out.push({ kind: "group", key: `grp:${gk}`, groupValue: gk, count: list.length })
      if (!collapsed[gk]) {
        list.forEach((row, idx) => {
          out.push({ kind: "row", key: `row:${gk}:${row.id ?? idx}`, row })
        })
      }
    }
    return out
  }, [mode, groupBy, sortedRows, collapsed])

  const pivotData = React.useMemo(() => {
    if (!groupBy || !pivotBy) return null
    const colVals = Array.from(new Set(rows.map((r) => String(r[pivotBy])))).sort()
    const map = new Map<string, Record<string, number>>()
    for (const r of rows) {
      const rk = String(r[groupBy])
      const ck = String(r[pivotBy])
      const val = metricKey ? Number(r[metricKey]) || 0 : 1
      const entry = map.get(rk) ?? {}
      entry[ck] = (entry[ck] ?? 0) + val
      entry.__total = (entry.__total ?? 0) + val
      map.set(rk, entry)
    }
    return { colVals, rows: Array.from(map.entries()) }
  }, [rows, groupBy, pivotBy, metricKey])

  const totalHeight = virtualList.length * ROW_HEIGHT
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
  const visibleCount = Math.ceil(height / ROW_HEIGHT) + OVERSCAN * 2
  const endIdx = Math.min(virtualList.length, startIdx + visibleCount)
  const visibleItems = virtualList.slice(startIdx, endIdx)

  const gridTemplate = columns.map((c) => `${widths[c.key] ?? 116}px`).join(" ")

  const toggleSort = (key: string, sortable?: boolean) => {
    if (sortable === false) return
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir("asc")
    } else if (sortDir === "asc") {
      setSortDir("desc")
    } else {
      setSortKey(null)
    }
  }

  const startResize = (key: string, e: React.PointerEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    e.preventDefault()
    const startX = e.clientX
    const startW = widths[key] ?? 116
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(64, Math.min(280, Math.round(startW + (ev.clientX - startX))))
      setWidths((prev) => ({ ...prev, [key]: next }))
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const handleExport = () => {
    const header = columns.map((c) => csvEscape(c.label)).join(",")
    const body = sortedRows.map((r) => columns.map((c) => csvEscape(r[c.key])).join(",")).join("\n")
    const csv = `${header}\n${body}`
    onExport?.(csv)
    if (typeof window !== "undefined") {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = exportFilename
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 500)
    }
    setExported(true)
    window.clearTimeout(exportTimerRef.current)
    exportTimerRef.current = window.setTimeout(() => setExported(false), 1800)
  }

  const modes: ViewMode[] = ["flat"]
  if (groupBy) modes.push("grouped")
  if (groupBy && pivotBy) modes.push("pivot")

  return (
    <div className={`rg-dg ${className}`}>
      <div className="rg-dg__toolbar">
        <div className="rg-dg__modes" role="tablist" aria-label="Grid view mode">
          {modes.map((m) => {
            const active = mode === m
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-dg__mode"
                data-active={active ? "on" : undefined}
                onClick={() => {
                  setMode(m)
                  setScrollTop(0)
                }}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-dg-mode-${scopeId}`}
                    className="rg-dg__mode-bg"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-dg__mode-label">
                  {m === "flat" ? "Grid" : m === "grouped" ? "Group" : "Pivot"}
                </span>
              </button>
            )
          })}
        </div>

        <div className="rg-dg__right">
          <span className="rg-dg__count">{rows.length.toLocaleString()} rows</span>
          <motion.button
            type="button"
            className="rg-dg__export"
            onClick={handleExport}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {exported ? (
                <motion.span
                  key="ok"
                  className="rg-dg__export-in"
                  initial={reduce ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={reduce ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
                  transition={reduce ? INSTANT : TRACK}
                >
                  <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
                    <motion.path
                      d="M3.5 8.4 L6.7 11.4 L12.5 4.8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={reduce ? INSTANT : { duration: 0.24, ease: EASE_OUT }}
                    />
                  </svg>
                  Exported
                </motion.span>
              ) : (
                <motion.span
                  key="csv"
                  className="rg-dg__export-in"
                  initial={reduce ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={reduce ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
                  transition={reduce ? INSTANT : TRACK}
                >
                  Export CSV
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {mode === "pivot" && pivotData ? (
        <div className="rg-dg__pivot-wrap" style={{ height: height + 30 }}>
          <table className="rg-dg__pivot">
            <thead>
              <tr>
                <th>{groupBy}</th>
                {pivotData.colVals.map((c) => (
                  <th key={c} className="rg-dg__num">{c}</th>
                ))}
                <th className="rg-dg__num">Total</th>
              </tr>
            </thead>
            <tbody>
              {pivotData.rows.map(([rk, entry]) => (
                <tr key={rk}>
                  <td className="rg-dg__pivot-key">{rk}</td>
                  {pivotData.colVals.map((c) => (
                    <td key={c} className="rg-dg__num">{(entry[c] ?? 0).toLocaleString()}</td>
                  ))}
                  <td className="rg-dg__num rg-dg__pivot-total">{(entry.__total ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rg-dg__scroll-x">
          <div className="rg-dg__header" style={{ gridTemplateColumns: gridTemplate }}>
            {columns.map((col) => {
              const sorted = sortKey === col.key
              return (
                <div
                  key={col.key}
                  className="rg-dg__th"
                  data-align={col.align}
                  role={col.sortable ? "button" : undefined}
                  tabIndex={col.sortable ? 0 : undefined}
                  aria-sort={
                    col.sortable
                      ? sorted
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                  onClick={() => toggleSort(col.key, col.sortable)}
                  onKeyDown={
                    col.sortable
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            toggleSort(col.key, col.sortable)
                          }
                        }
                      : undefined
                  }
                >
                  <span className="rg-dg__th-label">{col.label}</span>
                  {sorted && (
                    <span className="rg-dg__sort" aria-label={sortDir}>
                      {sortDir === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                  <span
                    className="rg-dg__resizer"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={`Resize ${col.label} column`}
                    onPointerDown={(e) => startResize(col.key, e)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              )
            })}
          </div>

          <div
            className="rg-dg__viewport"
            style={{ height }}
            onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          >
            <div className="rg-dg__spacer" style={{ height: totalHeight }}>
              {visibleItems.map((item, localIdx) => {
                const absIdx = startIdx + localIdx
                const top = absIdx * ROW_HEIGHT
                if (item.kind === "group") {
                  const gk = item.groupValue ?? ""
                  const isClosed = Boolean(collapsed[gk])
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className="rg-dg__group-row"
                      style={{ top, height: ROW_HEIGHT }}
                      aria-expanded={!isClosed}
                      onClick={() => setCollapsed((prev) => ({ ...prev, [gk]: !prev[gk] }))}
                    >
                      <span className="rg-dg__caret" data-open={isClosed ? undefined : "on"}>▸</span>
                      <span className="rg-dg__gname">{gk}</span>
                      <span className="rg-dg__gcount">{item.count}</span>
                    </button>
                  )
                }
                const row = item.row
                if (!row) return null
                return (
                  <div
                    key={item.key}
                    className="rg-dg__row"
                    style={{ top, height: ROW_HEIGHT, gridTemplateColumns: gridTemplate }}
                  >
                    {columns.map((col) => (
                      <div key={col.key} className="rg-dg__td" data-align={col.align}>
                        {String(row[col.key] ?? "")}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataGrid
