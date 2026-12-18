"use client"

import * as React from "react"
import "./rbac-permission-matrix.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type Grant = "allow" | "deny"
/** What a cell holds: an explicit grant, or nothing — in which case it inherits. */
export type CellValue = Grant | undefined

export interface RbacRole {
  id: string
  name: string
  /** Role id this one inherits unset permissions from. */
  inheritsFrom?: string
  /** Locks the column — useful for a built-in owner role. */
  locked?: boolean
}

export interface RbacResource {
  id: string
  label: string
  group?: string
}

export type RbacValue = Record<string, Record<string, CellValue>>

export interface RoleColumnProps {
  role: RbacRole
  inheritedFrom?: RbacRole
  className?: string
}

export function RoleColumn({ role, inheritedFrom, className = "" }: RoleColumnProps) {
  return (
    <div className={`rg-rbac__role ${className}`.trim()} data-locked={role.locked ? "true" : "false"}>
      <span className="rg-rbac__role-name">{role.name}</span>
      {inheritedFrom && <span className="rg-rbac__role-sub">↳ {inheritedFrom.name}</span>}
      {role.locked && <span className="rg-rbac__role-sub">locked</span>}
    </div>
  )
}

/** Walks the inheritance chain for the effective grant, ignoring the role's own cell. */
function inherited(
  roles: RbacRole[],
  value: RbacValue,
  roleId: string,
  resourceId: string,
  seen: string[] = [],
): Grant {
  const role = roles.find((r) => r.id === roleId)
  if (!role?.inheritsFrom || seen.includes(role.inheritsFrom)) return "deny"
  const parent = role.inheritsFrom
  const own = value[parent]?.[resourceId]
  if (own) return own
  return inherited(roles, value, parent, resourceId, [...seen, parent])
}

const NEXT: Record<string, CellValue> = { undefined: "allow", allow: "deny", deny: undefined }

export interface RbacMatrixProps {
  roles: RbacRole[]
  resources: RbacResource[]
  /** Explicit grants only. Anything unset inherits. Omit onChange to keep state inside. */
  value?: RbacValue
  onChange?: (next: RbacValue) => void
  onSave?: (next: RbacValue) => void
  className?: string
}

export function RbacMatrix({
  roles,
  resources,
  value,
  onChange,
  onSave,
  className = "",
}: RbacMatrixProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState<RbacValue>(value ?? {})
  const v = onChange ? (value ?? {}) : inner
  const setV = (next: RbacValue) => (onChange ? onChange(next) : setInner(next))

  const [baseline, setBaseline] = React.useState<string>(() => JSON.stringify(value ?? {}))

  const changes = React.useMemo(() => {
    const base = JSON.parse(baseline) as RbacValue
    let n = 0
    for (const role of roles) {
      for (const res of resources) {
        if ((base[role.id]?.[res.id] ?? undefined) !== (v[role.id]?.[res.id] ?? undefined)) n++
      }
    }
    return n
  }, [v, roles, resources, baseline])

  const cycle = (roleId: string, resourceId: string) => {
    const role = roles.find((r) => r.id === roleId)
    if (role?.locked) return
    const curr = v[roleId]?.[resourceId]
    const next = NEXT[String(curr)]
    const row = { ...(v[roleId] ?? {}) }
    if (next === undefined) delete row[resourceId]
    else row[resourceId] = next
    setV({ ...v, [roleId]: row })
  }

  const reset = () => {
    setV(JSON.parse(baseline) as RbacValue)
  }

  const save = () => {
    setBaseline(JSON.stringify(v))
    onSave?.(v)
  }

  return (
    <div className={`rg-rbac ${className}`.trim()}>
      <div className="rg-rbac__scroll">
        <div
          className="rg-rbac__grid"
          style={{ gridTemplateColumns: `minmax(130px, 1.4fr) repeat(${roles.length}, minmax(78px, 1fr))` }}
        >
          <div className="rg-rbac__corner" />
          {roles.map((r) => (
            <RoleColumn
              key={r.id}
              role={r}
              inheritedFrom={roles.find((p) => p.id === r.inheritsFrom)}
            />
          ))}

          {resources.map((res) => (
            <React.Fragment key={res.id}>
              <div className="rg-rbac__res">
                <span className="rg-rbac__res-label">{res.label}</span>
                {res.group && <span className="rg-rbac__res-group">{res.group}</span>}
              </div>

              {roles.map((role) => {
                const explicit = v[role.id]?.[res.id]
                const inh = inherited(roles, v, role.id, res.id)
                const effective: Grant = explicit ?? inh
                // a root role inherits nothing, so its grants are origins, not overrides
                const override =
                  Boolean(role.inheritsFrom) && explicit !== undefined && explicit !== inh
                return (
                  <button
                    key={role.id}
                    type="button"
                    className="rg-rbac__cell"
                    data-state={effective}
                    data-explicit={explicit !== undefined ? "true" : "false"}
                    data-locked={role.locked ? "true" : "false"}
                    onClick={() => cycle(role.id, res.id)}
                    aria-label={`${role.name}, ${res.label}: ${effective}${explicit === undefined ? " (inherited)" : ""}`}
                    disabled={role.locked}
                  >
                    <span className="rg-rbac__mark" aria-hidden>
                      {effective === "allow" ? "✓" : "✕"}
                    </span>
                    {override && <span className="rg-rbac__badge" aria-hidden>override</span>}
                  </button>
                )
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="rg-rbac__legend">
        <span className="rg-rbac__key"><i className="rg-rbac__swatch" data-state="allow" />allow</span>
        <span className="rg-rbac__key"><i className="rg-rbac__swatch" data-state="deny" />deny</span>
        <span className="rg-rbac__key"><i className="rg-rbac__swatch" data-inherited="true" />inherited</span>
        <span className="rg-rbac__hint">click a cell to cycle</span>
      </div>

      <AnimatePresence initial={false}>
        {changes > 0 && (
          <motion.div
            className="rg-rbac__diff"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 420, damping: 32 }}
          >
            <span className="rg-rbac__diff-text">
              {changes} unsaved change{changes > 1 ? "s" : ""}
            </span>
            <span className="rg-rbac__diff-actions">
              <button type="button" className="rg-rbac__ghost" onClick={reset}>
                Reset
              </button>
              <button type="button" className="rg-rbac__save" onClick={save}>
                Save
              </button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default RbacMatrix
