"use client"

import * as React from "react"
import "./pivot-table.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type PivotDimensionKey = "region" | "team" | "model"
export type PivotMeasureKey = "spend" | "runs"

export interface PivotRecord {
  region: string
  team: string
  model: string
  spend: number
  runs: number
}

export interface PivotTableProps {
  records: PivotRecord[]
  defaultRowDim?: PivotDimensionKey
  defaultColDim?: PivotDimensionKey
  defaultMeasure?: PivotMeasureKey
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.3, bounce: 0.1 }

const DIM_LABELS: Record<PivotDimensionKey, string> = {
  region: "Region",
  team: "Team",
  model: "Model",
}

export function PivotTable({
  records,
  defaultRowDim = "region",
  defaultColDim = "model",
  defaultMeasure = "spend",
  className = "",
}: PivotTableProps) {
  const reduce = useReducedMotion()
  const [rowDim, setRowDim] = React.useState<PivotDimensionKey>(defaultRowDim)
  const [colDim, setColDim] = React.useState<PivotDimensionKey>(defaultColDim)
  const [measure, setMeasure] = React.useState<PivotMeasureKey>(defaultMeasure)
  const [agg, setAgg] = React.useState<"sum" | "avg">("sum")
  const [dragDim, setDragDim] = React.useState<PivotDimensionKey | null>(null)

  const swapAxes = () => {
    setRowDim(colDim)
    setColDim(rowDim)
  }

  const dropInto = (target: "row" | "col", incoming: PivotDimensionKey) => {
    if (target === "row") {
      if (incoming === colDim) setColDim(rowDim)
      setRowDim(incoming)
    } else {
      if (incoming === rowDim) setRowDim(colDim)
      setColDim(incoming)
    }
    setDragDim(null)
  }

  const { rowKeys, colKeys, matrix, rowTotals, colTotals, grandTotal } = React.useMemo(() => {
    const rSet = new Set<string>()
    const cSet = new Set<string>()
    for (const rec of records) {
      rSet.add(rec[rowDim])
      cSet.add(rec[colDim])
    }
    const rKeys = Array.from(rSet)
    const cKeys = Array.from(cSet)

    const cellVals: Record<string, Record<string, { sum: number; count: number }>> = {}
    for (const r of rKeys) {
      cellVals[r] = {}
      for (const c of cKeys) cellVals[r][c] = { sum: 0, count: 0 }
    }
    for (const rec of records) {
      const cell = cellVals[rec[rowDim]]?.[rec[colDim]]
      if (cell) {
        cell.sum += rec[measure]
        cell.count += 1
      }
    }

    const outMatrix: Record<string, Record<string, number>> = {}
    const rTotals: Record<string, number> = {}
    const cTotals: Record<string, number> = {}
    let gSum = 0
    let gCount = 0

    for (const c of cKeys) cTotals[c] = 0
    for (const r of rKeys) {
      outMatrix[r] = {}
      let rowSum = 0
      let rowCount = 0
      for (const c of cKeys) {
        const entry = cellVals[r][c]
        const val =
          entry.count === 0
            ? 0
            : agg === "sum"
              ? entry.sum
              : Math.round(entry.sum / entry.count)
        outMatrix[r][c] = val
        rowSum += entry.sum
        rowCount += entry.count
        cTotals[c] += entry.sum
        gSum += entry.sum
        gCount += entry.count
      }
      rTotals[r] = rowCount === 0 ? 0 : agg === "sum" ? rowSum : Math.round(rowSum / rowCount)
    }

    if (agg === "avg") {
      for (const c of cKeys) {
        const cCount = records.filter((rec) => rec[colDim] === c).length || 1
        cTotals[c] = Math.round(cTotals[c] / cCount)
      }
    }
    const grand = gCount === 0 ? 0 : agg === "sum" ? gSum : Math.round(gSum / gCount)
    return { rowKeys: rKeys, colKeys: cKeys, matrix: outMatrix, rowTotals: rTotals, colTotals: cTotals, grandTotal: grand }
  }, [records, rowDim, colDim, measure, agg])

  const fmt = (val: number) => (measure === "spend" ? `$${val}` : `${val}`)
  const cycleRowDim = () => {
    const order: PivotDimensionKey[] = ["region", "team", "model"]
    const next = order[(order.indexOf(rowDim) + 1) % order.length]
    dropInto("row", next)
  }

  return (
    <div className={`rg-pvt ${className}`}>
      <div className="rg-pvt__wells">
        <div
          className="rg-pvt__well"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => dragDim && dropInto("row", dragDim)}
        >
          <span className="rg-pvt__wtag">Rows</span>
          <button
            type="button"
            draggable
            onDragStart={() => setDragDim(rowDim)}
            onClick={cycleRowDim}
            className="rg-pvt__chip"
            title="Drag to swap or click to cycle row dimension"
          >
            {DIM_LABELS[rowDim]}
          </button>
        </div>

        <button
          type="button"
          className="rg-pvt__swap"
          onClick={swapAxes}
          aria-label="Swap rows and columns"
          title="Swap rows & columns"
        >
          ⇄
        </button>

        <div
          className="rg-pvt__well"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => dragDim && dropInto("col", dragDim)}
        >
          <span className="rg-pvt__wtag">Cols</span>
          <button
            type="button"
            draggable
            onDragStart={() => setDragDim(colDim)}
            onClick={swapAxes}
            className="rg-pvt__chip"
          >
            {DIM_LABELS[colDim]}
          </button>
        </div>

        <div className="rg-pvt__measure">
          <button
            type="button"
            className="rg-pvt__mbtn"
            onClick={() => setMeasure((m) => (m === "spend" ? "runs" : "spend"))}
          >
            {measure === "spend" ? "Spend ($)" : "Runs"}
          </button>
          <button
            type="button"
            className="rg-pvt__abtn"
            onClick={() => setAgg((a) => (a === "sum" ? "avg" : "sum"))}
          >
            {agg.toUpperCase()}
          </button>
        </div>
      </div>

      <div className="rg-pvt__table-wrap">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.table
            key={`${rowDim}-${colDim}-${measure}-${agg}`}
            className="rg-pvt__table"
            initial={reduce ? false : { opacity: 0, filter: "blur(2px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={reduce ? INSTANT : SWAP}
          >
            <thead>
              <tr>
                <th>{DIM_LABELS[rowDim]} \ {DIM_LABELS[colDim]}</th>
                {colKeys.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th className="rg-pvt__tot-col">Total</th>
              </tr>
            </thead>
            <tbody>
              {rowKeys.map((r) => (
                <tr key={r}>
                  <td className="rg-pvt__row-lbl">{r}</td>
                  {colKeys.map((c) => (
                    <td key={c}>{fmt(matrix[r][c])}</td>
                  ))}
                  <td className="rg-pvt__tot-val">{fmt(rowTotals[r])}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>{agg === "sum" ? "Total" : "Average"}</td>
                {colKeys.map((c) => (
                  <td key={c}>{fmt(colTotals[c])}</td>
                ))}
                <td className="rg-pvt__grand">{fmt(grandTotal)}</td>
              </tr>
            </tfoot>
          </motion.table>
        </AnimatePresence>
      </div>
    </div>
  )
}
