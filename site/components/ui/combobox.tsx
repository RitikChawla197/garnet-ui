"use client"

import * as React from "react"
import "./combobox.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ComboboxOption {
  value: string
  label: string
  hint?: string
}

export interface ComboboxProps {
  options: ComboboxOption[]
  /** Allow selecting multiple options with dismissible chips. */
  multiple?: boolean
  /** Selected value(s): string[] when multiple=true, string when single. */
  value?: string | string[]
  defaultValue?: string | string[]
  onChange?: (next: string | string[]) => void
  /** Optional async search callback triggered as the user types. */
  onSearch?: (query: string) => Promise<ComboboxOption[]>
  placeholder?: string
  defaultOpen?: boolean
  /** Keep options list inline beneath input (useful inside compact embeds). */
  inline?: boolean
  maxListHeight?: number
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.1 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function normalizeArr(val: string | string[] | undefined): string[] {
  if (Array.isArray(val)) return val
  return val ? [val] : []
}

export function Combobox({
  options: initialOptions,
  multiple = false,
  value,
  defaultValue,
  onChange,
  onSearch,
  placeholder = "Search options…",
  defaultOpen = false,
  inline = false,
  maxListHeight = 128,
  className = "",
}: ComboboxProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const [internalVal, setInternalVal] = React.useState<string[]>(() => normalizeArr(defaultValue))
  const selected = value !== undefined ? normalizeArr(value) : internalVal

  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(defaultOpen || inline)
  const [asyncOptions, setAsyncOptions] = React.useState<ComboboxOption[] | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [activeIdx, setActiveIdx] = React.useState(0)

  React.useEffect(() => {
    if (!onSearch) {
      setAsyncOptions(null)
      return
    }
    let alive = true
    setLoading(true)
    const t = window.setTimeout(async () => {
      try {
        const res = await onSearch(query)
        if (alive) setAsyncOptions(res)
      } finally {
        if (alive) setLoading(false)
      }
    }, 180)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [query, onSearch])

  React.useEffect(() => {
    if (inline || !open) return
    const onDocDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocDown)
    return () => document.removeEventListener("mousedown", onDocDown)
  }, [inline, open])

  const pool = asyncOptions ?? initialOptions
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q || asyncOptions) return pool
    return pool.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.hint?.toLowerCase().includes(q) ?? false),
    )
  }, [pool, query, asyncOptions])

  React.useEffect(() => {
    setActiveIdx(0)
  }, [filtered.length, query])

  const optionLookup = React.useMemo(() => {
    const map = new Map<string, ComboboxOption>()
    for (const o of initialOptions) map.set(o.value, o)
    for (const o of pool) map.set(o.value, o)
    return map
  }, [initialOptions, pool])

  const commit = (nextArr: string[]) => {
    if (value === undefined) setInternalVal(nextArr)
    onChange?.(multiple ? nextArr : (nextArr[0] ?? ""))
  }

  const toggleOption = (val: string) => {
    if (multiple) {
      const exists = selected.includes(val)
      commit(exists ? selected.filter((v) => v !== val) : [...selected, val])
      setQuery("")
      inputRef.current?.focus()
    } else {
      commit([val])
      setQuery("")
      if (!inline) setOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setOpen(true)
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === "Enter" && (open || inline) && filtered[activeIdx]) {
      e.preventDefault()
      toggleOption(filtered[activeIdx].value)
    } else if (e.key === "Backspace" && !query && multiple && selected.length > 0) {
      commit(selected.slice(0, -1))
    } else if (e.key === "Escape" && !inline) {
      setOpen(false)
    }
  }

  const isVisible = inline || open

  return (
    <div ref={wrapRef} className={`rg-cb ${inline ? "rg-cb--inline" : ""} ${className}`}>
      <div
        className="rg-cb__control"
        data-open={isVisible ? "on" : undefined}
        onClick={() => {
          setOpen(true)
          inputRef.current?.focus()
        }}
      >
        <div className="rg-cb__chips">
          {multiple ? (
            <AnimatePresence initial={false}>
              {selected.map((val) => {
                const opt = optionLookup.get(val)
                return (
                  <motion.span
                    key={val}
                    className="rg-cb__chip"
                    initial={reduce ? false : { opacity: 0, scale: 0.9, filter: "blur(3px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.88, filter: "blur(3px)" }}
                    transition={reduce ? INSTANT : SWAP}
                  >
                    <span>{opt?.label ?? val}</span>
                    <button
                      type="button"
                      className="rg-cb__chip-x"
                      aria-label={`Remove ${opt?.label ?? val}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        commit(selected.filter((v) => v !== val))
                      }}
                    >
                      ×
                    </button>
                  </motion.span>
                )
              })}
            </AnimatePresence>
          ) : selected[0] && !query ? (
            <span className="rg-cb__single-val">{optionLookup.get(selected[0])?.label ?? selected[0]}</span>
          ) : null}

          <input
            ref={inputRef}
            type="text"
            className="rg-cb__input"
            role="combobox"
            aria-expanded={isVisible}
            aria-autocomplete="list"
            value={query}
            placeholder={selected.length === 0 || (multiple && selected.length > 0) ? placeholder : ""}
            aria-label={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onKeyDown={handleKeyDown}
          />
        </div>

        <div className="rg-cb__suffix">
          {loading ? (
            <svg className="rg-cb__spin" viewBox="0 0 16 16" width="13" height="13" fill="none" aria-label="Loading">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.9" />
              <path d="M14 8 A6 6 0 0 0 8 2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          ) : (
            <motion.span
              className="rg-cb__caret"
              animate={{ rotate: isVisible ? 180 : 0 }}
              transition={reduce ? INSTANT : SWAP}
              aria-hidden="true"
            >
              ▾
            </motion.span>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isVisible && (
          <motion.div
            className="rg-cb__menu"
            role="listbox"
            aria-multiselectable={multiple || undefined}
            style={{ maxHeight: maxListHeight }}
            initial={inline || reduce ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={inline || reduce ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(4px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {filtered.length === 0 ? (
              <div className="rg-cb__empty">{loading ? "Searching…" : "No matching options"}</div>
            ) : (
              filtered.map((opt, idx) => {
                const isActive = activeIdx === idx
                const isSelected = selected.includes(opt.value)
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className="rg-cb__opt"
                    data-active={isActive ? "on" : undefined}
                    data-selected={isSelected ? "on" : undefined}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => toggleOption(opt.value)}
                    whileTap={reduce ? undefined : { scale: 0.985 }}
                    transition={PRESS}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`rg-cb-hi-${scopeId}`}
                        className="rg-cb__opt-bg"
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      />
                    )}
                    <span className="rg-cb__opt-main">
                      <span className="rg-cb__opt-label">{opt.label}</span>
                      {opt.hint && <span className="rg-cb__opt-hint">{opt.hint}</span>}
                    </span>
                    {isSelected && (
                      <svg className="rg-cb__check" viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                        <motion.path
                          d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduce ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={reduce ? INSTANT : { duration: 0.22, ease: EASE_OUT }}
                        />
                      </svg>
                    )}
                  </motion.button>
                )
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Combobox
