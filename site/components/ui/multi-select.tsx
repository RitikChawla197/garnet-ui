"use client"

import * as React from "react"
import "./multi-select.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface MultiSelectOption {
  value: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}

export interface MultiSelectProps {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (values: string[]) => void
  placeholder?: string
  /** Chips shown before collapsing to "+n more". */
  maxVisible?: number
  max?: number
  searchable?: boolean
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

export function MultiSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = "Select…",
  maxVisible = 3,
  max,
  searchable = true,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: MultiSelectProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const listId = `${fieldId}-list`

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? [])
  const selected = controlled ? value : internal

  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)

  const rootRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const commit = React.useCallback(
    (next: string[]) => {
      if (!controlled) setInternal(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.description?.toLowerCase().includes(q),
    )
  }, [options, query])

  // Grouping is derived rather than required, so a flat list stays flat.
  const groups = React.useMemo(() => {
    const map = new Map<string, MultiSelectOption[]>()
    for (const o of filtered) {
      const k = o.group ?? ""
      if (!map.has(k)) map.set(k, [])
      map.get(k)!.push(o)
    }
    return [...map.entries()]
  }, [filtered])

  const flat = React.useMemo(() => groups.flatMap(([, items]) => items), [groups])

  const full = max !== undefined && selected.length >= max

  function toggle(o: MultiSelectOption) {
    if (o.disabled) return
    const on = selected.includes(o.value)
    if (!on && full) return
    commit(on ? selected.filter((v) => v !== o.value) : [...selected, o.value])
  }

  function openMenu() {
    setOpen(true)
    setActive(0)
  }

  // Focus belongs in an effect, not a rAF after setState: a frame can land
  // before React has committed the menu, and then there is nothing to focus.
  React.useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  function closeMenu(returnFocus = true) {
    setOpen(false)
    setQuery("")
    if (returnFocus) triggerRef.current?.focus()
  }

  // Clicking away closes; the listener only exists while open.
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false)
        setQuery("")
      }
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [open])

  function onMenuKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => Math.min(flat.length - 1, i + 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === "Enter" || (e.key === " " && !searchable)) {
      e.preventDefault()
      const o = flat[active]
      // Toggling does not close — the whole point is picking several.
      if (o) toggle(o)
    } else if (e.key === "Escape") {
      e.preventDefault()
      closeMenu()
    } else if (e.key === "Tab") {
      closeMenu(false)
    } else if (e.key === "Backspace" && query === "" && selected.length) {
      commit(selected.slice(0, -1))
    }
  }

  const chosen = options.filter((o) => selected.includes(o.value))
  const visible = chosen.slice(0, maxVisible)
  const overflow = chosen.length - visible.length

  return (
    <div
      ref={rootRef}
      className={["rg-ms", className].filter(Boolean).join(" ")}
      data-disabled={disabled || undefined}
    >
      <button
        ref={triggerRef}
        type="button"
        id={fieldId}
        className="rg-ms__trigger"
        data-open={open || undefined}
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
            e.preventDefault()
            openMenu()
          }
        }}
      >
        <span className="rg-ms__face">
          {chosen.length === 0 ? (
            <span className="rg-ms__placeholder">{placeholder}</span>
          ) : (
            <>
              {visible.map((o) => (
                <span key={o.value} className="rg-ms__chip">
                  {o.label}
                  <span
                    className="rg-ms__x"
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${o.label}`}
                    onClick={(e) => {
                      // Stop the trigger from toggling the menu as well.
                      e.stopPropagation()
                      commit(selected.filter((v) => v !== o.value))
                    }}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4" />
                    </svg>
                  </span>
                </span>
              ))}
              {overflow > 0 ? <span className="rg-ms__more">+{overflow} more</span> : null}
            </>
          )}
        </span>

        <svg className="rg-ms__caret" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6.5 8 10.5l4-4" />
        </svg>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="rg-ms__menu"
            initial={reduce ? false : { opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onMenuKeyDown}
          >
            {searchable ? (
              <div className="rg-ms__search">
                <input
                  ref={searchRef}
                  type="text"
                  autoComplete="off"
                  placeholder="Search"
                  value={query}
                  aria-label="Filter options"
                  aria-controls={listId}
                  aria-activedescendant={flat[active] ? `${listId}-${flat[active].value}` : undefined}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setActive(0)
                  }}
                />
              </div>
            ) : null}

            <ul className="rg-ms__list" id={listId} role="listbox" aria-multiselectable="true">
              {flat.length === 0 ? (
                <li className="rg-ms__none">No matches</li>
              ) : (
                groups.map(([group, items]) => (
                  <React.Fragment key={group || "_"}>
                    {group ? (
                      <li className="rg-ms__group" role="presentation">
                        {group}
                      </li>
                    ) : null}
                    {items.map((o) => {
                      const on = selected.includes(o.value)
                      const idx = flat.indexOf(o)
                      const blocked = !on && full
                      return (
                        <li
                          key={o.value}
                          id={`${listId}-${o.value}`}
                          role="option"
                          aria-selected={on}
                          aria-disabled={o.disabled || blocked || undefined}
                          className="rg-ms__opt"
                          data-active={idx === active ? "" : undefined}
                          data-on={on ? "" : undefined}
                          onMouseEnter={() => setActive(idx)}
                          onMouseDown={(e) => {
                            e.preventDefault()
                            toggle(o)
                          }}
                        >
                          <span className="rg-ms__box" aria-hidden="true">
                            {on ? (
                              <svg viewBox="0 0 16 16">
                                <path d="M3.6 8.3 6.5 11.2 12.4 5.3" />
                              </svg>
                            ) : null}
                          </span>
                          <span className="rg-ms__text">
                            <span className="rg-ms__label">{o.label}</span>
                            {o.description ? (
                              <span className="rg-ms__desc">{o.description}</span>
                            ) : null}
                          </span>
                        </li>
                      )
                    })}
                  </React.Fragment>
                ))
              )}
            </ul>

            <div className="rg-ms__foot">
              <span>
                {selected.length} selected{max ? ` of ${max}` : ""}
              </span>
              <button
                type="button"
                className="rg-ms__clear"
                disabled={selected.length === 0}
                onMouseDown={(e) => {
                  e.preventDefault()
                  commit([])
                }}
              >
                Clear
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {name ? <input type="hidden" name={name} value={selected.join(",")} /> : null}
    </div>
  )
}

export default MultiSelect
