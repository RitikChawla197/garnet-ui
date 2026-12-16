"use client"

import * as React from "react"
import "./prompt-version-history.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PromptVersion {
  id: string
  version: string
  author: string
  timestamp: string
  summary?: string
  prompt: string
}

export interface PromptVersionHistoryProps {
  /** Ordered list of prompt versions (newest first recommended). */
  versions: PromptVersion[]
  /** ID of the currently deployed live version. Defaults to versions[0]?.id. */
  liveId?: string
  /** Optional rollback callback; component updates live indicator internally when uncontrolled. */
  onRollback?: (version: PromptVersion) => void | Promise<void>
  className?: string
}

interface DiffLine {
  kind: "same" | "add" | "del"
  text: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function diffPrompts(prevText: string, nextText: string): DiffLine[] {
  const a = prevText.split("\n")
  const b = nextText.split("\n")
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ kind: "del", text: a[i] })
      i++
    } else {
      out.push({ kind: "add", text: b[j] })
      j++
    }
  }
  while (i < m) out.push({ kind: "del", text: a[i++] })
  while (j < n) out.push({ kind: "add", text: b[j++] })
  return out
}

export function PromptVersionHistory({
  versions,
  liveId,
  onRollback,
  className = "",
}: PromptVersionHistoryProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [internalLiveId, setInternalLiveId] = React.useState<string>(liveId ?? versions[0]?.id ?? "")
  const activeLiveId = liveId ?? internalLiveId
  const [selectedId, setSelectedId] = React.useState<string>(versions[0]?.id ?? "")
  const [rolling, setRolling] = React.useState(false)
  const [justRestored, setJustRestored] = React.useState<string | null>(null)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const selectedIndex = Math.max(
    0,
    versions.findIndex((v) => v.id === selectedId),
  )
  const selected = versions[selectedIndex] ?? versions[0]
  const baseline = versions[selectedIndex + 1] ?? null

  const lines = React.useMemo(() => {
    if (!selected) return []
    if (!baseline) {
      return selected.prompt.split("\n").map((text) => ({ kind: "add" as const, text }))
    }
    return diffPrompts(baseline.prompt, selected.prompt)
  }, [selected, baseline])

  const addedCount = lines.filter((l) => l.kind === "add").length
  const removedCount = lines.filter((l) => l.kind === "del").length
  const isLive = selected?.id === activeLiveId

  const handleRollback = async () => {
    if (!selected || isLive || rolling) return
    setRolling(true)
    try {
      await onRollback?.(selected)
      if (!liveId) setInternalLiveId(selected.id)
      setJustRestored(selected.version)
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setJustRestored(null), 1800)
    } finally {
      setRolling(false)
    }
  }

  if (!selected) return null

  return (
    <div className={`rg-pvh ${className}`}>
      <div className="rg-pvh__top">
        <div className="rg-pvh__strip" role="tablist" aria-label="Prompt versions">
          {versions.map((v) => {
            const active = v.id === selected.id
            const live = v.id === activeLiveId
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-pvh__vtab"
                data-active={active ? "on" : undefined}
                onClick={() => setSelectedId(v.id)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-pvh-pill-${scopeId}`}
                    className="rg-pvh__vtab-bg"
                    transition={reduce ? INSTANT : TRACK}
                  />
                )}
                <span className="rg-pvh__vtab-in">
                  {live && <span className="rg-pvh__live-dot" title="Live version" aria-label="Live" />}
                  {v.version}
                </span>
              </button>
            )
          })}
        </div>

        <div className="rg-pvh__actions">
          <AnimatePresence mode="popLayout" initial={false}>
            {justRestored ? (
              <motion.span
                key="restored"
                className="rg-pvh__badge rg-pvh__badge--ok"
                initial={reduce ? false : { y: 5, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(4px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true">
                  <motion.path
                    d="M3.5 8.3 L6.6 11.2 L12.5 4.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? INSTANT : { duration: 0.25, ease: EASE_OUT }}
                  />
                </svg>
                Restored {justRestored}
              </motion.span>
            ) : isLive ? (
              <motion.span
                key="live"
                className="rg-pvh__badge rg-pvh__badge--live"
                initial={reduce ? false : { y: 5, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(4px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                Production
              </motion.span>
            ) : (
              <motion.button
                key="rollback"
                type="button"
                className="rg-pvh__rollback"
                disabled={rolling}
                onClick={handleRollback}
                initial={reduce ? false : { y: 5, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { y: -5, opacity: 0, filter: "blur(4px)" }}
                whileTap={reduce || rolling ? undefined : { scale: 0.96 }}
                transition={reduce ? INSTANT : PRESS}
              >
                {rolling ? "Rolling back…" : `Rollback to ${selected.version}`}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="rg-pvh__meta">
        <div className="rg-pvh__who">
          <span className="rg-pvh__author">{selected.author}</span>
          <span className="rg-pvh__sep" aria-hidden="true">·</span>
          <span className="rg-pvh__time">{selected.timestamp}</span>
          {selected.summary && (
            <>
              <span className="rg-pvh__sep" aria-hidden="true">·</span>
              <span className="rg-pvh__summary">{selected.summary}</span>
            </>
          )}
        </div>
        <div className="rg-pvh__counts">
          <span className="rg-pvh__add">+{addedCount}</span>
          <span className="rg-pvh__del">-{removedCount}</span>
        </div>
      </div>

      <div className="rg-pvh__well">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={selected.id}
            className="rg-pvh__diff"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {lines.map((line, i) => (
              <div key={i} className={`rg-pvh__line rg-pvh__line--${line.kind}`}>
                <span className="rg-pvh__sigil" aria-hidden="true">
                  {line.kind === "add" ? "+" : line.kind === "del" ? "-" : " "}
                </span>
                <span className="rg-pvh__text">{line.text}</span>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default PromptVersionHistory
