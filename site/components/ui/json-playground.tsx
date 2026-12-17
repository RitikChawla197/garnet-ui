"use client"

import * as React from "react"
import "./json-playground.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export type JsonPlaygroundMode = "tree" | "raw"

export interface JsonPlaygroundProps {
  /** Initial JSON string or structured object. */
  value?: string | Record<string, unknown>
  /** Fires whenever valid JSON updates. */
  onChange?: (next: string) => void
  className?: string
}

const DEFAULT_JSON = JSON.stringify(
  {
    service: "garnet-edge",
    version: 2,
    streaming: true,
    limits: { maxTokens: 4096, retries: 2 },
    regions: ["us-east", "eu-west"],
  },
  null,
  2
)

function renderScalar(val: unknown): { text: string; tone: string } {
  if (typeof val === "string") return { text: `"${val}"`, tone: "str" }
  if (typeof val === "number") return { text: String(val), tone: "num" }
  if (typeof val === "boolean") return { text: String(val), tone: "bool" }
  if (val === null) return { text: "null", tone: "null" }
  return { text: String(val), tone: "str" }
}

export interface JsonTreeNodeProps {
  label: string
  data: unknown
  path: string
  search: string
  copiedPath: string | null
  onCopyPath: (path: string) => void
  depth?: number
}

export function JsonTreeNode({
  label,
  data,
  path,
  search,
  copiedPath,
  onCopyPath,
  depth = 0,
}: JsonTreeNodeProps) {
  const [open, setOpen] = React.useState(depth < 2)
  const isObj = typeof data === "object" && data !== null
  const isArr = Array.isArray(data)

  const matchesSearch =
    search.trim() !== "" &&
    (label.toLowerCase().includes(search.toLowerCase()) ||
      (!isObj && String(data).toLowerCase().includes(search.toLowerCase())))

  if (!isObj) {
    const { text, tone } = renderScalar(data)
    return (
      <div
        className="rg-jpl__row"
        data-match={matchesSearch ? "on" : undefined}
        style={{ paddingLeft: `${depth * 12}px` }}
      >
        <span className="rg-jpl__key">{label}:</span>
        <span className={`rg-jpl__val rg-jpl__val--${tone}`}>{text}</span>
        <button
          type="button"
          className="rg-jpl__copy"
          onClick={() => onCopyPath(path)}
          aria-label={`Copy path ${path}`}
        >
          {copiedPath === path ? "Copied" : "Path"}
        </button>
      </div>
    )
  }

  const entries = isArr
    ? (data as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(data as Record<string, unknown>)

  return (
    <div className="rg-jpl__branch">
      <div className="rg-jpl__row" style={{ paddingLeft: `${depth * 12}px` }}>
        <button
          type="button"
          className="rg-jpl__toggle"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="rg-jpl__chev" data-open={open ? "on" : undefined}>›</span>
          <span className="rg-jpl__key">{label}</span>
          <span className="rg-jpl__count">
            {isArr ? `[${entries.length}]` : `{${entries.length}}`}
          </span>
        </button>
        <button
          type="button"
          className="rg-jpl__copy"
          onClick={() => onCopyPath(path)}
          aria-label={`Copy path ${path}`}
        >
          {copiedPath === path ? "Copied" : "Path"}
        </button>
      </div>

      {open ? (
        <div className="rg-jpl__children">
          {entries.map(([k, v]) => {
            const nextPath = isArr ? `${path}[${k}]` : `${path}.${k}`
            return (
              <JsonTreeNode
                key={nextPath}
                label={k}
                data={v}
                path={nextPath}
                search={search}
                copiedPath={copiedPath}
                onCopyPath={onCopyPath}
                depth={depth + 1}
              />
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/**
 * JSON Playground — Dual tree/raw JSON editor with collapsible branches, inline
 * validation, path copy, format/minify controls, and instant search filtering.
 */
export function JsonPlayground({
  value,
  onChange,
  className = "",
}: JsonPlaygroundProps) {
  const reduced = Boolean(useReducedMotion())
  const initial = React.useMemo(
    () => (typeof value === "string" ? value : value ? JSON.stringify(value, null, 2) : DEFAULT_JSON),
    [value]
  )

  const [rawText, setRawText] = React.useState(initial)
  const [mode, setMode] = React.useState<JsonPlaygroundMode>("tree")
  const [search, setSearch] = React.useState("")
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null)

  const parsed = React.useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(rawText) as unknown }
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid JSON syntax",
      }
    }
  }, [rawText])

  const updateRaw = (next: string) => {
    setRawText(next)
    try {
      JSON.parse(next)
      onChange?.(next)
    } catch {
      // Wait for valid syntax before firing controlled onChange
    }
  }

  const handleFormat = (pretty: boolean) => {
    if (!parsed.ok) return
    const next = pretty ? JSON.stringify(parsed.data, null, 2) : JSON.stringify(parsed.data)
    setRawText(next)
    onChange?.(next)
  }

  const handleCopyPath = (path: string) => {
    setCopiedPath(path)
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(path).catch(() => {})
    }
    window.setTimeout(() => {
      setCopiedPath((prev) => (prev === path ? null : prev))
    }, 1100)
  }

  return (
    <div className={`rg-jpl ${className}`.trim()}>
      <div className="rg-jpl__head">
        <div className="rg-jpl__tabs" role="tablist" aria-label="JSON view mode">
          {(["tree", "raw"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              data-active={mode === m ? "on" : undefined}
              onClick={() => setMode(m)}
            >
              {m === "tree" ? "Tree" : "Raw"}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="rg-jpl__search"
          placeholder="Filter key..."
          aria-label="Filter JSON keys"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="rg-jpl__actions">
          <button type="button" onClick={() => handleFormat(true)} disabled={!parsed.ok}>
            Fmt
          </button>
          <button type="button" onClick={() => handleFormat(false)} disabled={!parsed.ok}>
            Min
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mode === "tree" ? (
          <motion.div
            key="tree"
            className="rg-jpl__body"
            initial={reduced ? undefined : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
          >
            {parsed.ok ? (
              <JsonTreeNode
                label="root"
                data={parsed.data}
                path="$"
                search={search}
                copiedPath={copiedPath}
                onCopyPath={handleCopyPath}
              />
            ) : (
              <div className="rg-jpl__error">Syntax error: {parsed.error}</div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="raw"
            className="rg-jpl__raw-wrap"
            initial={reduced ? undefined : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
          >
            <textarea
              className="rg-jpl__textarea"
              aria-label="Raw JSON editor"
              value={rawText}
              onChange={(e) => updateRaw(e.target.value)}
              spellCheck={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rg-jpl__foot">
        <span className="rg-jpl__status" data-ok={parsed.ok ? "on" : undefined}>
          <span className="rg-jpl__dot" aria-hidden="true" />
          {parsed.ok ? "Valid JSON" : "Parse error"}
        </span>
        <span className="rg-jpl__hint">
          {copiedPath ? `Copied ${copiedPath}` : "Click Path to copy pointer"}
        </span>
      </div>
    </div>
  )
}

export default JsonPlayground
