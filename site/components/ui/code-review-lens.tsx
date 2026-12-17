"use client"

import * as React from "react"
import "./code-review-lens.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export type ReviewSeverity = "warn" | "note"

export interface CodeReviewThread {
  line: number
  code: string
  comment?: {
    id: string
    author: string
    severity: ReviewSeverity
    body: string
    resolved?: boolean
  }
}

export interface CodeReviewLensProps {
  filename?: string
  lines?: CodeReviewThread[]
  className?: string
}

const DEFAULT_LINES: CodeReviewThread[] = [
  { line: 12, code: "const token = headers.get('x-auth')" },
  {
    line: 13,
    code: "if (!token) return fetch(url)",
    comment: {
      id: "c1",
      author: "ai-reviewer",
      severity: "warn",
      body: "Fallback sends unauthenticated request. Guard or throw 401.",
      resolved: false,
    },
  },
  {
    line: 14,
    code: "return fetch(url, { cache: 'no-store' })",
    comment: {
      id: "c2",
      author: "lead-eng",
      severity: "note",
      body: "Consider passing AbortSignal for clean route cancellation.",
      resolved: false,
    },
  },
]

/**
 * Code Review Lens — Inline line-level code annotation surface with clickable
 * severity pins, filter pills, and resolve/reopen workflow.
 */
export function CodeReviewLens({
  filename = "src/edge-client.ts",
  lines: initialLines = DEFAULT_LINES,
  className = "",
}: CodeReviewLensProps) {
  const reduced = Boolean(useReducedMotion())
  const [filter, setFilter] = React.useState<"all" | ReviewSeverity>("all")
  const [activeLine, setActiveLine] = React.useState<number | null>(13)
  const [resolvedMap, setResolvedMap] = React.useState<Record<string, boolean>>({})

  const toggleResolve = (id: string, base: boolean | undefined) => {
    setResolvedMap((prev) => {
      const cur = prev[id] ?? Boolean(base)
      return { ...prev, [id]: !cur }
    })
  }

  return (
    <div className={`rg-crl ${className}`.trim()}>
      <div className="rg-crl__head">
        <span className="rg-crl__file">{filename}</span>
        <div className="rg-crl__filters">
          {(["all", "warn", "note"] as const).map((f) => (
            <button
              key={f}
              type="button"
              data-active={filter === f ? "on" : undefined}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-crl__code">
        {initialLines.map((row) => {
          const c = row.comment
          const showPin = Boolean(c && (filter === "all" || c.severity === filter))
          const isOpen = showPin && activeLine === row.line
          const resolved = c ? resolvedMap[c.id] ?? Boolean(c.resolved) : false

          return (
            <div key={row.line} className="rg-crl__block">
              <div className="rg-crl__line">
                <span className="rg-crl__ln">{row.line}</span>
                <code className="rg-crl__src">{row.code}</code>
                {showPin && c ? (
                  <button
                    type="button"
                    className="rg-crl__pin"
                    data-sev={resolved ? "done" : c.severity}
                    data-active={isOpen ? "on" : undefined}
                    aria-expanded={isOpen}
                    onClick={() => setActiveLine((cur) => (cur === row.line ? null : row.line))}
                  >
                    {resolved ? "Resolved" : c.severity}
                  </button>
                ) : null}
              </div>

              <AnimatePresence initial={false}>
                {isOpen && c ? (
                  <motion.div
                    className="rg-crl__thread"
                    initial={reduced ? undefined : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduced ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: reduced ? 0 : 0.16 }}
                  >
                    <p className="rg-crl__msg" data-resolved={resolved ? "on" : undefined}>
                      <strong>@{c.author}</strong> — {c.body}
                    </p>
                    <button
                      type="button"
                      className="rg-crl__resolve"
                      onClick={() => toggleResolve(c.id, c.resolved)}
                    >
                      {resolved ? "Reopen" : "Resolve"}
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CodeReviewLens
