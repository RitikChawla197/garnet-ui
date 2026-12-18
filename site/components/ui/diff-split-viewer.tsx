"use client"

import * as React from "react"
import "./diff-split-viewer.css"
import { motion, useReducedMotion } from "motion/react"

export type DiffView = "split" | "unified"

type DiffOp =
  | { t: "eq"; text: string; ai: number; bi: number }
  | { t: "del"; text: string; ai: number }
  | { t: "add"; text: string; bi: number }

/**
 * Longest-common-subsequence line diff. The DP table is quadratic, so past
 * `cap` lines it falls back to a positional compare rather than locking up.
 */
export function diffLines(a: string[], b: string[], cap = 1200): DiffOp[] {
  const n = a.length
  const m = b.length

  if (n > cap || m > cap) {
    const out: DiffOp[] = []
    const len = Math.max(n, m)
    for (let i = 0; i < len; i++) {
      if (i < n && i < m && a[i] === b[i]) out.push({ t: "eq", text: a[i], ai: i, bi: i })
      else {
        if (i < n) out.push({ t: "del", text: a[i], ai: i })
        if (i < m) out.push({ t: "add", text: b[i], bi: i })
      }
    }
    return out
  }

  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const ops: DiffOp[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ t: "eq", text: a[i], ai: i, bi: j })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ t: "del", text: a[i], ai: i })
      i++
    } else {
      ops.push({ t: "add", text: b[j], bi: j })
      j++
    }
  }
  while (i < n) ops.push({ t: "del", text: a[i], ai: i++ })
  while (j < m) ops.push({ t: "add", text: b[j], bi: j++ })
  return ops
}

/** Pairs ops into left/right rows so the two columns stay aligned. */
function toRows(ops: DiffOp[]) {
  const rows: {
    left: { n: number; text: string } | null
    right: { n: number; text: string } | null
    kind: "eq" | "del" | "add" | "mod"
  }[] = []

  let k = 0
  while (k < ops.length) {
    const op = ops[k]
    if (op.t === "eq") {
      rows.push({ left: { n: op.ai + 1, text: op.text }, right: { n: op.bi + 1, text: op.text }, kind: "eq" })
      k++
      continue
    }
    // gather the run of removals then additions and zip them
    const dels: DiffOp[] = []
    const adds: DiffOp[] = []
    while (k < ops.length && ops[k].t === "del") dels.push(ops[k++])
    while (k < ops.length && ops[k].t === "add") adds.push(ops[k++])
    const len = Math.max(dels.length, adds.length)
    for (let x = 0; x < len; x++) {
      const d = dels[x] as Extract<DiffOp, { t: "del" }> | undefined
      const ad = adds[x] as Extract<DiffOp, { t: "add" }> | undefined
      rows.push({
        left: d ? { n: d.ai + 1, text: d.text } : null,
        right: ad ? { n: ad.bi + 1, text: ad.text } : null,
        kind: d && ad ? "mod" : d ? "del" : "add",
      })
    }
  }
  return rows
}

export interface DiffSplitViewerProps {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  /** Omit onViewChange to let the component own the toggle. */
  view?: DiffView
  onViewChange?: (next: DiffView) => void
  /** Shown beside the labels, e.g. a filename. */
  title?: string
  /** Hide unchanged lines beyond this many either side of a change. */
  context?: number
  className?: string
}

export function DiffSplitViewer({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  view,
  onViewChange,
  title,
  context,
  className = "",
}: DiffSplitViewerProps) {
  const reduced = Boolean(useReducedMotion())
  const [innerView, setInnerView] = React.useState<DiffView>("split")
  const v = onViewChange ? (view ?? "split") : innerView
  const setV = (next: DiffView) => (onViewChange ? onViewChange(next) : setInnerView(next))

  const ops = React.useMemo(
    () => diffLines(before.replace(/\r\n?/g, "\n").split("\n"), after.replace(/\r\n?/g, "\n").split("\n")),
    [before, after],
  )

  const added = ops.filter((o) => o.t === "add").length
  const removed = ops.filter((o) => o.t === "del").length

  const rows = React.useMemo(() => toRows(ops), [ops])

  /** Which rows survive the context window. null means show everything. */
  const visible = React.useMemo(() => {
    if (context == null) return null
    const keep = new Set<number>()
    rows.forEach((r, idx) => {
      if (r.kind !== "eq") {
        for (let d = -context; d <= context; d++) {
          const at = idx + d
          if (at >= 0 && at < rows.length) keep.add(at)
        }
      }
    })
    return keep
  }, [rows, context])

  const unified = React.useMemo(() => {
    const out: { kind: "eq" | "del" | "add"; n: number | null; text: string }[] = []
    for (const o of ops) {
      if (o.t === "eq") out.push({ kind: "eq", n: o.bi + 1, text: o.text })
      else if (o.t === "del") out.push({ kind: "del", n: o.ai + 1, text: o.text })
      else out.push({ kind: "add", n: o.bi + 1, text: o.text })
    }
    return out
  }, [ops])

  return (
    <div className={`rg-dsv ${className}`.trim()} data-view={v}>
      <div className="rg-dsv__bar">
        <div className="rg-dsv__names">
          {title && <span className="rg-dsv__title">{title}</span>}
          <span className="rg-dsv__stat rg-dsv__stat--add">+{added}</span>
          <span className="rg-dsv__stat rg-dsv__stat--del">&minus;{removed}</span>
        </div>
        <div className="rg-dsv__toggle" role="tablist" aria-label="Diff view">
          {(["split", "unified"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={v === t}
              className="rg-dsv__tab"
              data-on={v === t ? "true" : "false"}
              onClick={() => setV(t)}
            >
              {t === "split" ? "Split" : "Unified"}
            </button>
          ))}
        </div>
      </div>

      {v === "split" ? (
        <div className="rg-dsv__panes">
          <div className="rg-dsv__head">{beforeLabel}</div>
          <div className="rg-dsv__head">{afterLabel}</div>

          <div className="rg-dsv__scroll">
            {rows.map((r, idx) =>
              visible && !visible.has(idx) ? null : (
                <div className="rg-dsv__pair" key={idx} data-kind={r.kind}>
                  <div className="rg-dsv__cell" data-side="left" data-blank={r.left ? "false" : "true"}>
                    <span className="rg-dsv__ln">{r.left?.n ?? ""}</span>
                    <code className="rg-dsv__code">{r.left?.text ?? ""}</code>
                  </div>
                  <div className="rg-dsv__cell" data-side="right" data-blank={r.right ? "false" : "true"}>
                    <span className="rg-dsv__ln">{r.right?.n ?? ""}</span>
                    <code className="rg-dsv__code">{r.right?.text ?? ""}</code>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      ) : (
        <motion.div
          className="rg-dsv__unified"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.1 : 0.22 }}
        >
          {unified.map((l, idx) => (
            <div className="rg-dsv__uline" key={idx} data-kind={l.kind}>
              <span className="rg-dsv__sign" aria-hidden>
                {l.kind === "add" ? "+" : l.kind === "del" ? "\u2212" : " "}
              </span>
              <span className="rg-dsv__ln">{l.n}</span>
              <code className="rg-dsv__code">{l.text}</code>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}

export default DiffSplitViewer
