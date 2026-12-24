"use client"

import * as React from "react"
import "./settings-panel.css"

export type SettingControl =
  | { type: "switch"; value?: boolean }
  | { type: "select"; value?: string; options: { value: string; label: string }[] }
  | { type: "text"; value?: string; placeholder?: string }

export interface SettingRow {
  id: string
  label: string
  /** Read out WITH the control, not merely printed beside it. */
  description?: string
  control: SettingControl
}

export interface SettingGroup {
  /** Becomes the fieldset's legend. */
  title: string
  description?: string
  rows: SettingRow[]
  /** Renders apart, with its action styled as destructive. */
  danger?: boolean
}

export interface SettingsPanelProps {
  groups?: SettingGroup[]
  onChange?: (id: string, value: string | boolean) => void
  className?: string
}

const GROUPS: SettingGroup[] = [
  {
    title: "Appearance",
    description: "How Garnet looks on this device.",
    rows: [
      { id: "theme", label: "Theme", description: "System follows your operating system setting.", control: { type: "select", value: "system", options: [
        { value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" } ] } },
      { id: "motion", label: "Reduced motion", description: "Overrides the animations with instant state changes. Your OS setting already does this; use it to force the behaviour on.", control: { type: "switch", value: false } },
      { id: "density", label: "Compact density", description: "Tighter rows and smaller type throughout.", control: { type: "switch", value: true } },
    ],
  },
  {
    title: "Notifications",
    rows: [
      { id: "digest", label: "Weekly digest", description: "One email on Mondays with what changed.", control: { type: "switch", value: true } },
      { id: "address", label: "Delivery address", description: "Where the digest is sent.", control: { type: "text", value: "hello@example.com", placeholder: "you@example.com" } },
    ],
  },
]

export function SettingsPanel({ groups = GROUPS, onChange, className }: SettingsPanelProps) {
  const [state, setState] = React.useState<Record<string, string | boolean>>(() => {
    const seed: Record<string, string | boolean> = {}
    for (const g of groups) {
      for (const r of g.rows) {
        seed[r.id] = r.control.type === "switch" ? Boolean(r.control.value) : String(r.control.value ?? "")
      }
    }
    return seed
  })

  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const ctl = (id: string) => `rg-set-${uid}-${id}`
  const desc = (id: string) => `rg-set-${uid}-${id}-d`

  const set = (id: string, v: string | boolean) => {
    setState((p) => ({ ...p, [id]: v }))
    onChange?.(id, v)
  }

  return (
    <div className={["rg-set", className].filter(Boolean).join(" ")}>
      {groups.map((g) => (
        /*
          A real fieldset with a legend. This is the thing almost every
          settings page skips, and it is what makes a screen reader say
          "Appearance, Reduced motion, switch, off" rather than leaving
          the group name stranded in a heading three rows up.
        */
        <fieldset key={g.title} className="rg-set__group" data-danger={g.danger || undefined}>
          <legend className="rg-set__legend">{g.title}</legend>
          {g.description ? <p className="rg-set__gdesc">{g.description}</p> : null}

          <div className="rg-set__rows">
            {g.rows.map((r) => (
              <div className="rg-set__row" key={r.id}>
                <div className="rg-set__copy">
                  <label htmlFor={ctl(r.id)}>{r.label}</label>
                  {/*
                    Tied to the control with aria-describedby. Sitting
                    visually beneath it is not an association: without
                    this the explanation is never read, and the user is
                    asked to toggle something whose consequence they were
                    not told.
                  */}
                  {r.description ? (
                    <p id={desc(r.id)} className="rg-set__desc">
                      {r.description}
                    </p>
                  ) : null}
                </div>

                <div className="rg-set__control">
                  {r.control.type === "switch" ? (
                    <label className="rg-set__switch">
                      <input
                        id={ctl(r.id)}
                        type="checkbox"
                        /* A checkbox announced as a switch: on and off
                           rather than checked and unchecked, which is
                           what this control actually means. */
                        role="switch"
                        checked={Boolean(state[r.id])}
                        aria-describedby={r.description ? desc(r.id) : undefined}
                        onChange={(e) => set(r.id, e.target.checked)}
                      />
                      <span className="rg-set__track" aria-hidden="true">
                        <span className="rg-set__thumb" />
                      </span>
                    </label>
                  ) : r.control.type === "select" ? (
                    <select
                      id={ctl(r.id)}
                      value={String(state[r.id] ?? "")}
                      aria-describedby={r.description ? desc(r.id) : undefined}
                      onChange={(e) => set(r.id, e.target.value)}
                    >
                      {r.control.options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={ctl(r.id)}
                      type="text"
                      value={String(state[r.id] ?? "")}
                      placeholder={r.control.placeholder}
                      aria-describedby={r.description ? desc(r.id) : undefined}
                      onChange={(e) => set(r.id, e.target.value)}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  )
}
