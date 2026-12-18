"use client"

import * as React from "react"
import "./column-mapper-importer.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SourceColumn {
  name: string
  /** A couple of real values, so the mapping can be judged at a glance. */
  samples?: string[]
}

export interface TargetField {
  id: string
  label: string
  type?: "string" | "number" | "date" | "email" | "boolean"
  required?: boolean
}

export type ColumnMapping = Record<string, string | undefined>

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")

/** Best-effort first pass: exact, then containment, on normalised names. */
export function autoMap(columns: SourceColumn[], schema: TargetField[]): ColumnMapping {
  const out: ColumnMapping = {}
  const taken = new Set<string>()
  for (const col of columns) {
    const c = norm(col.name)
    let hit = schema.find((f) => !taken.has(f.id) && (norm(f.id) === c || norm(f.label) === c))
    if (!hit) {
      hit = schema.find(
        (f) => !taken.has(f.id) && (c.includes(norm(f.id)) || norm(f.label).includes(c)),
      )
    }
    if (hit) {
      out[col.name] = hit.id
      taken.add(hit.id)
    }
  }
  return out
}

export interface ColumnMapRowProps {
  column: SourceColumn
  schema: TargetField[]
  mappedTo?: string
  duplicate?: boolean
  onChange: (fieldId: string | undefined) => void
  className?: string
}

export function ColumnMapRow({
  column,
  schema,
  mappedTo,
  duplicate,
  onChange,
  className = "",
}: ColumnMapRowProps) {
  const field = schema.find((f) => f.id === mappedTo)
  const state = duplicate ? "duplicate" : mappedTo ? "mapped" : "skipped"

  return (
    <div className={`rg-cmi__row ${className}`.trim()} data-state={state}>
      <div className="rg-cmi__src">
        <span className="rg-cmi__src-name">{column.name}</span>
        {column.samples && column.samples.length > 0 && (
          <span className="rg-cmi__samples">
            {column.samples.slice(0, 2).map((s, i) => (
              <span key={i} className="rg-cmi__sample">
                {s}
              </span>
            ))}
          </span>
        )}
      </div>

      <span className="rg-cmi__arrow" aria-hidden>
        →
      </span>

      <div className="rg-cmi__target">
        <select
          className="rg-cmi__select"
          value={mappedTo ?? ""}
          onChange={(e) => onChange(e.target.value || undefined)}
          aria-label={`Map ${column.name} to`}
        >
          <option value="">Skip this column</option>
          {schema.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
              {f.required ? " *" : ""}
            </option>
          ))}
        </select>
        {field?.type && <span className="rg-cmi__type">{field.type}</span>}
      </div>
    </div>
  )
}

export interface CsvMapperProps {
  columns: SourceColumn[]
  schema: TargetField[]
  /** Source column name to target field id. Omit onChange to keep state inside. */
  value?: ColumnMapping
  onChange?: (next: ColumnMapping) => void
  onConfirm?: (mapping: ColumnMapping) => void
  /** Run the name-matching pass on first render. Default true. */
  autoMatch?: boolean
  fileName?: string
  className?: string
}

export function CsvMapper({
  columns,
  schema,
  value,
  onChange,
  onConfirm,
  autoMatch = true,
  fileName = "import.csv",
  className = "",
}: CsvMapperProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState<ColumnMapping>(
    () => value ?? (autoMatch ? autoMap(columns, schema) : {}),
  )
  const map = onChange ? (value ?? {}) : inner
  const setMap = (next: ColumnMapping) => (onChange ? onChange(next) : setInner(next))

  const counts = React.useMemo(() => {
    const n: Record<string, number> = {}
    for (const v of Object.values(map)) if (v) n[v] = (n[v] ?? 0) + 1
    return n
  }, [map])

  const required = schema.filter((f) => f.required)
  const mappedIds = new Set(Object.values(map).filter(Boolean) as string[])
  const missing = required.filter((f) => !mappedIds.has(f.id))
  const dupes = Object.entries(counts).filter(([, n]) => n > 1).map(([id]) => id)
  const ready = missing.length === 0 && dupes.length === 0

  return (
    <div className={`rg-cmi ${className}`.trim()}>
      <div className="rg-cmi__head">
        <div className="rg-cmi__file">
          <span className="rg-cmi__file-name">{fileName}</span>
          <span className="rg-cmi__file-sub">
            {columns.length} columns · {mappedIds.size} mapped
          </span>
        </div>
        <div className="rg-cmi__progress">
          <span className="rg-cmi__progress-text">
            {required.length - missing.length}/{required.length} required
          </span>
          <span className="rg-cmi__track" aria-hidden>
            <motion.span
              className="rg-cmi__fill"
              data-ready={ready ? "true" : "false"}
              initial={{ scaleX: 0 }}
              animate={{
                scaleX: required.length ? (required.length - missing.length) / required.length : 1,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 24 }}
            />
          </span>
        </div>
      </div>

      <div className="rg-cmi__rows">
        {columns.map((col) => {
          const to = map[col.name]
          return (
            <ColumnMapRow
              key={col.name}
              column={col}
              schema={schema}
              mappedTo={to}
              duplicate={Boolean(to && counts[to] > 1)}
              onChange={(fieldId) => setMap({ ...map, [col.name]: fieldId })}
            />
          )
        })}
      </div>

      <div className="rg-cmi__foot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dupes.length ? "dupe" : missing.length ? "missing" : "ready"}
            className="rg-cmi__status"
            data-tone={dupes.length || missing.length ? "warn" : "ok"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16 }}
          >
            {dupes.length
              ? `${dupes.map((d) => schema.find((f) => f.id === d)?.label ?? d).join(", ")} mapped more than once`
              : missing.length
                ? `${missing.map((f) => f.label).join(", ")} still unmapped`
                : "Every required field is mapped"}
          </motion.span>
        </AnimatePresence>

        {onConfirm && (
          <button
            type="button"
            className="rg-cmi__primary"
            disabled={!ready}
            onClick={() => onConfirm(map)}
          >
            Import {columns.length} columns
          </button>
        )}
      </div>
    </div>
  )
}

export default CsvMapper
