"use client"

import * as React from "react"
import "./select.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  /** Options sharing a group render under one heading. */
  group?: string
}

export interface SelectProps {
  options: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  /** Submitted with the surrounding form via a hidden input. */
  name?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  /** Match the trigger width. Off lets the list size to its content. */
  matchWidth?: boolean
  className?: string
}

/** Jump to the next option whose label starts with what was typed. */
function useTypeahead(options: SelectOption[], onMatch: (index: number) => void) {
  const buffer = React.useRef("")
  const timer = React.useRef<number>(0)

  return React.useCallback(
    (char: string, from: number) => {
      window.clearTimeout(timer.current)
      buffer.current += char.toLowerCase()
      timer.current = window.setTimeout(() => (buffer.current = ""), 600)

      const q = buffer.current
      const n = options.length
      for (let i = 1; i <= n; i++) {
        const idx = (from + i) % n
        const o = options[idx]
        if (!o.disabled && o.label.toLowerCase().startsWith(q)) {
          onMatch(idx)
          return
        }
      }
    },
    [options, onMatch],
  )
}

/**
 * A select built as a listbox rather than a styled <select>, because a native
 * select cannot show two lines per option or be themed consistently across
 * platforms — but it keeps the behaviour people expect from one: arrow keys,
 * Home/End, typeahead, Escape to close, and a hidden input so it submits.
 */
export function Select({
  options, value, defaultValue, onValueChange, placeholder = "Select…",
  disabled, name, id, matchWidth = true, className, ...aria
}: SelectProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const rootId = id ?? autoId

  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : uncontrolled

  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)

  const selectedIndex = options.findIndex((o) => o.value === current)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const commit = (i: number) => {
    const o = options[i]
    if (!o || o.disabled) return
    if (!isControlled) setUncontrolled(o.value)
    onValueChange?.(o.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const typeahead = useTypeahead(options, setActive)

  // opening should land on the current value, not the top of the list
  React.useEffect(() => {
    if (open) setActive(selectedIndex >= 0 ? selectedIndex : 0)
  }, [open, selectedIndex])

  // keep the active option in view while arrowing
  React.useEffect(() => {
    if (!open) return
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [active, open])

  // close on outside pointer or focus leaving the component
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  }, [open])

  const step = (dir: 1 | -1) => {
    const n = options.length
    let i = active
    for (let k = 0; k < n; k++) {
      i = (i + dir + n) % n
      if (!options[i].disabled) break
    }
    setActive(i)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); open ? step(1) : setOpen(true); break
      case "ArrowUp": e.preventDefault(); open ? step(-1) : setOpen(true); break
      case "Home": if (open) { e.preventDefault(); setActive(options.findIndex((o) => !o.disabled)) } break
      case "End": if (open) { e.preventDefault(); for (let i = options.length - 1; i >= 0; i--) if (!options[i].disabled) { setActive(i); break } } break
      case "Enter": e.preventDefault(); open ? commit(active) : setOpen(true); break
      case " ": if (!open) { e.preventDefault(); setOpen(true) } break
      case "Escape": if (open) { e.preventDefault(); setOpen(false); triggerRef.current?.focus() } break
      case "Tab": if (open) setOpen(false); break
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          if (!open) setOpen(true)
          typeahead(e.key, active)
        }
    }
  }

  // headings render before the first option of each group
  let lastGroup: string | undefined

  return (
    <div
      ref={rootRef}
      className={`rg-sel${disabled ? " rg-sel--disabled" : ""}${className ? ` ${className}` : ""}`}
      data-open={open ? "true" : undefined}
    >
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}

      <button
        ref={triggerRef}
        type="button"
        id={rootId}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={`${rootId}-list`}
        /* focus never leaves the trigger, so the highlighted option has to be
           announced from here — on the list it is never read. */
        aria-activedescendant={open ? `${rootId}-opt-${active}` : undefined}
        aria-label={aria["aria-label"]}
        aria-labelledby={aria["aria-labelledby"]}
        disabled={disabled}
        className="rg-sel__trigger"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
      >
        <span className={`rg-sel__value${selected ? "" : " rg-sel__value--empty"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <motion.span
          className="rg-sel__caret"
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 6.5 4 4 4-4" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            ref={listRef}
            id={`${rootId}-list`}
            role="listbox"
            tabIndex={-1}
            className="rg-sel__list"
            style={matchWidth ? { width: "100%" } : undefined}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={reduce ? { duration: 0 } : { duration: 0.14, ease: [0.2, 0.8, 0.3, 1] }}
            onKeyDown={onKeyDown}
          >
            {options.map((o, i) => {
              const heading = o.group && o.group !== lastGroup ? o.group : undefined
              lastGroup = o.group
              return (
                <React.Fragment key={o.value}>
                  {heading ? (
                    <li role="presentation" className="rg-sel__group">
                      {heading}
                    </li>
                  ) : null}
                  <li
                    id={`${rootId}-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={o.value === current}
                    aria-disabled={o.disabled || undefined}
                    className="rg-sel__opt"
                    data-active={i === active ? "true" : undefined}
                    data-on={o.value === current ? "true" : undefined}
                    onPointerEnter={() => !o.disabled && setActive(i)}
                    onClick={() => commit(i)}
                  >
                    <span className="rg-sel__opt-copy">
                      <span className="rg-sel__opt-label">{o.label}</span>
                      {o.description ? (
                        <span className="rg-sel__opt-desc">{o.description}</span>
                      ) : null}
                    </span>
                    {o.value === current ? (
                      <svg className="rg-sel__tick" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m3 8.4 3.2 3.2L13 4.8" />
                      </svg>
                    ) : null}
                  </li>
                </React.Fragment>
              )
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
