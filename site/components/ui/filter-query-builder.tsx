"use client"

import * as React from "react"
import "./filter-query-builder.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type FilterFieldType = "string" | "number" | "enum" | "boolean" | "date"

export interface FilterField {
  id: string
  label: string
  type?: FilterFieldType
  /** Choices for an enum field. */
  options?: string[]
}

export interface Filter {
  id: string
  field: string
  operator: string
  value: string
}

export type FilterJoin = "and" | "or"

const OPERATORS: Record<FilterFieldType, { id: string; label: string }[]> = {
  string: [
    { id: "is", label: "is" },
    { id: "is_not", label: "is not" },
    { id: "contains", label: "contains" },
    { id: "not_contains", label: "does not contain" },
    { id: "starts_with", label: "starts with" },
  ],
  number: [
    { id: "eq", label: "=" },
    { id: "neq", label: "≠" },
    { id: "gt", label: ">" },
    { id: "gte", label: "≥" },
    { id: "lt", label: "<" },
    { id: "lte", label: "≤" },
  ],
  enum: [
    { id: "is", label: "is" },
    { id: "is_not", label: "is not" },
  ],
  boolean: [{ id: "is", label: "is" }],
  date: [
    { id: "before", label: "before" },
    { id: "after", label: "after" },
    { id: "on", label: "on" },
  ],
}

export function operatorsFor(type: FilterFieldType = "string") {
  return OPERATORS[type] ?? OPERATORS.string
}

export interface FilterChipProps {
  filter: Filter
  field?: FilterField
  onRemove?: () => void
  onClick?: () => void
  className?: string
}

export function FilterChip({ filter, field, onRemove, onClick, className = "" }: FilterChipProps) {
  const type = field?.type ?? "string"
  const opLabel = operatorsFor(type).find((o) => o.id === filter.operator)?.label ?? filter.operator
  return (
    <span className={`rg-fqb__chip ${className}`.trim()}>
      <button type="button" className="rg-fqb__chip-main" onClick={onClick}>
        <span className="rg-fqb__chip-field">{field?.label ?? filter.field}</span>
        <span className="rg-fqb__chip-op">{opLabel}</span>
        <span className="rg-fqb__chip-val">{filter.value || "…"}</span>
      </button>
      {onRemove && (
        <button type="button" className="rg-fqb__chip-x" onClick={onRemove} aria-label="Remove filter">
          ✕
        </button>
      )}
    </span>
  )
}

export interface FilterBuilderProps {
  fields: FilterField[]
  /** Omit onChange to keep the list inside the component. */
  value?: Filter[]
  onChange?: (next: Filter[]) => void
  join?: FilterJoin
  onJoinChange?: (next: FilterJoin) => void
  className?: string
}

let seq = 0

export function FilterBuilder({
  fields,
  value,
  onChange,
  join,
  onJoinChange,
  className = "",
}: FilterBuilderProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState<Filter[]>(value ?? [])
  const [innerJoin, setInnerJoin] = React.useState<FilterJoin>(join ?? "and")
  const list = onChange ? (value ?? []) : inner
  const setList = (next: Filter[]) => (onChange ? onChange(next) : setInner(next))
  const j = onJoinChange ? (join ?? "and") : innerJoin
  const setJoin = (next: FilterJoin) => (onJoinChange ? onJoinChange(next) : setInnerJoin(next))

  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState<Filter | null>(null)
  const rootRef = React.useRef<HTMLDivElement | null>(null)

  const close = React.useCallback(() => {
    setOpen(false)
    setEditing(null)
    setDraft(null)
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, close])

  const startNew = () => {
    const f = fields[0]
    if (!f) return
    setDraft({
      id: `f${++seq}`,
      field: f.id,
      operator: operatorsFor(f.type)[0]?.id ?? "is",
      value: "",
    })
    setEditing(null)
    setOpen(true)
  }

  const startEdit = (filter: Filter) => {
    setDraft({ ...filter })
    setEditing(filter.id)
    setOpen(true)
  }

  const commit = () => {
    if (!draft || !draft.value.trim()) return
    setList(editing ? list.map((f) => (f.id === editing ? draft : f)) : [...list, draft])
    close()
  }

  const field = fields.find((f) => f.id === draft?.field)
  const type = field?.type ?? "string"
  const ops = operatorsFor(type)

  return (
    <div className={`rg-fqb ${className}`.trim()} ref={rootRef}>
      <div className="rg-fqb__row">
        {list.map((f, i) => (
          <React.Fragment key={f.id}>
            {i > 0 && (
              <button
                type="button"
                className="rg-fqb__join"
                onClick={() => setJoin(j === "and" ? "or" : "and")}
                aria-label={`Join: ${j}. Click to switch.`}
              >
                {j}
              </button>
            )}
            <motion.span
              layout={!reduce}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 480, damping: 32 }}
            >
              <FilterChip
                filter={f}
                field={fields.find((x) => x.id === f.field)}
                onClick={() => startEdit(f)}
                onRemove={() => setList(list.filter((x) => x.id !== f.id))}
              />
            </motion.span>
          </React.Fragment>
        ))}

        <button type="button" className="rg-fqb__add" onClick={startNew} aria-expanded={open}>
          <span aria-hidden>+</span> Filter
        </button>

        {list.length > 0 && (
          <button type="button" className="rg-fqb__clear" onClick={() => setList([])}>
            Clear
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && draft && (
          <motion.div
            className="rg-fqb__pop"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(4px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(4px)" }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 420, damping: 33 }}
          >
            <div className="rg-fqb__col">
              <span className="rg-fqb__col-key">Property</span>
              <div className="rg-fqb__opts">
                {fields.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="rg-fqb__opt"
                    data-on={draft.field === f.id ? "true" : "false"}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        field: f.id,
                        operator: operatorsFor(f.type)[0]?.id ?? "is",
                        value: "",
                      })
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rg-fqb__col">
              <span className="rg-fqb__col-key">Operator</span>
              <div className="rg-fqb__opts">
                {ops.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className="rg-fqb__opt"
                    data-on={draft.operator === o.id ? "true" : "false"}
                    onClick={() => setDraft({ ...draft, operator: o.id })}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rg-fqb__col">
              <span className="rg-fqb__col-key">Value</span>
              {type === "enum" || type === "boolean" ? (
                <div className="rg-fqb__opts">
                  {(type === "boolean" ? ["true", "false"] : field?.options ?? []).map((o) => (
                    <button
                      key={o}
                      type="button"
                      className="rg-fqb__opt"
                      data-on={draft.value === o ? "true" : "false"}
                      onClick={() => setDraft({ ...draft, value: o })}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  className="rg-fqb__input"
                  type={type === "number" ? "number" : type === "date" ? "date" : "text"}
                  value={draft.value}
                  placeholder="value"
                  aria-label={`${field} value`}
                  autoFocus
                  onChange={(e) => setDraft({ ...draft, value: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      commit()
                    }
                  }}
                />
              )}
            </div>

            <div className="rg-fqb__pop-actions">
              <button type="button" className="rg-fqb__ghost" onClick={close}>
                Cancel
              </button>
              <button type="button" className="rg-fqb__apply" onClick={commit} disabled={!draft.value.trim()}>
                {editing ? "Update" : "Add"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FilterBuilder
