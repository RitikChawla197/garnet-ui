"use client"

import * as React from "react"
import "./command-palette.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface CommandItem {
  id: string
  label: string
  group: string
  shortcut?: string
  hint?: string
  onSelect?: () => void
}

export interface CommandPaletteProps {
  items: CommandItem[]
  /** Render inline inside a page or as a global Cmd/Ctrl+K modal dialog. Defaults to "inline". */
  mode?: "inline" | "modal"
  /** Controlled open state when mode="modal". */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Enable Cmd+K / Ctrl+K keyboard shortcut when mode="modal". Defaults to true. */
  bindShortcut?: boolean
  placeholder?: string
  /** Optional trigger label rendered when mode="modal". */
  triggerLabel?: string
  onAction?: (item: CommandItem) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const POP = { type: "spring" as const, duration: 0.36, bounce: 0.14 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function CommandPalette({
  items,
  mode = "inline",
  open: controlledOpen,
  onOpenChange,
  bindShortcut = true,
  placeholder = "Search commands, pages, records…",
  triggerLabel = "Open command palette",
  onAction,
  className = "",
}: CommandPaletteProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const [internalOpen, setInternalOpen] = React.useState(mode === "inline")
  const isOpen = mode === "inline" ? true : (controlledOpen ?? internalOpen)

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }

  const [query, setQuery] = React.useState("")
  const [activeIdx, setActiveIdx] = React.useState(0)
  const [lastRan, setLastRan] = React.useState<string | null>(null)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  React.useEffect(() => {
    if (mode !== "modal" || !bindShortcut) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen(!isOpen)
      } else if (e.key === "Escape" && isOpen) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [mode, bindShortcut, isOpen])

  /**
   * Focus goes into the palette on open and back out on close.
   *
   * A native <dialog> opened with showModal() gets the return half from
   * the browser. This one is a div with role="dialog", so nothing
   * restores focus unless it does it itself - and without that, pressing
   * Escape drops the caret at the top of the document and the user has
   * to tab back to wherever they were.
   */
  const returnFocusTo = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    if (mode !== "modal") return
    if (isOpen) {
      const active = document.activeElement
      returnFocusTo.current = active instanceof HTMLElement ? active : null
      const id = window.setTimeout(() => inputRef.current?.focus(), 30)
      return () => window.clearTimeout(id)
    }
    const back = returnFocusTo.current
    returnFocusTo.current = null
    /* Restore only when focus was orphaned by the close. If something
       else took it deliberately - an item that opens a field, say -
       stealing it back would be worse than doing nothing. By the time
       this runs the palette is unmounted, so the orphaned case is an
       active element of body or nothing at all. */
    const active = document.activeElement
    const orphaned = !active || active === document.body
    if (back && back.isConnected && orphaned) back.focus()
  }, [mode, isOpen])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q) ||
        (it.hint?.toLowerCase().includes(q) ?? false),
    )
  }, [items, query])

  const grouped = React.useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIdx: number }[]>()
    filtered.forEach((item, flatIdx) => {
      const arr = map.get(item.group)
      if (arr) arr.push({ item, flatIdx })
      else map.set(item.group, [{ item, flatIdx }])
    })
    return Array.from(map.entries())
  }, [filtered])

  React.useEffect(() => {
    setActiveIdx(0)
  }, [query, filtered.length])

  const triggerItem = (item: CommandItem) => {
    item.onSelect?.()
    onAction?.(item)
    setLastRan(item.label)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setLastRan(null), 1500)
    if (mode === "modal") setOpen(false)
  }

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === "Enter" && filtered[activeIdx]) {
      e.preventDefault()
      triggerItem(filtered[activeIdx])
    }
  }

  const paletteCard = (
    <div className="rg-cmdp__card" role="dialog" aria-label="Command palette">
      <div className="rg-cmdp__bar">
        <svg className="rg-cmdp__search-ico" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5 L14 14" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          className="rg-cmdp__input"
          value={query}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKeyDown}
        />
        <AnimatePresence mode="popLayout" initial={false}>
          {lastRan ? (
            <motion.span
              key="ran"
              className="rg-cmdp__ran"
              initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : POP}
            >
              Ran: {lastRan}
            </motion.span>
          ) : (
            <kbd key="kbd" className="rg-cmdp__kbd">⌘K</kbd>
          )}
        </AnimatePresence>
      </div>

      <div className="rg-cmdp__list" role="listbox">
        {grouped.length === 0 ? (
          <div className="rg-cmdp__empty">No matching actions or records</div>
        ) : (
          grouped.map(([groupName, entries]) => (
            <div key={groupName} className="rg-cmdp__group">
              <div className="rg-cmdp__ghead">{groupName}</div>
              {entries.map(({ item, flatIdx }) => {
                const active = activeIdx === flatIdx
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className="rg-cmdp__row"
                    data-active={active ? "on" : undefined}
                    onMouseEnter={() => setActiveIdx(flatIdx)}
                    onClick={() => triggerItem(item)}
                    whileTap={reduce ? undefined : { scale: 0.99 }}
                    transition={PRESS}
                  >
                    {active && (
                      <motion.span
                        layoutId={`rg-cmdp-hi-${scopeId}`}
                        className="rg-cmdp__row-bg"
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      />
                    )}
                    <span className="rg-cmdp__row-left">
                      <span className="rg-cmdp__row-lbl">{item.label}</span>
                      {item.hint && <span className="rg-cmdp__row-hint">{item.hint}</span>}
                    </span>
                    {item.shortcut && <kbd className="rg-cmdp__shortcut">{item.shortcut}</kbd>}
                  </motion.button>
                )
              })}
            </div>
          ))
        )}
      </div>
    </div>
  )

  if (mode === "inline") {
    return <div className={`rg-cmdp ${className}`}>{paletteCard}</div>
  }

  return (
    <div className={`rg-cmdp rg-cmdp--modal ${className}`}>
      <motion.button
        type="button"
        className="rg-cmdp__trigger"
        onClick={() => setOpen(true)}
        whileTap={reduce ? undefined : { scale: 0.97 }}
        transition={PRESS}
      >
        <span>{triggerLabel}</span>
        <kbd className="rg-cmdp__kbd">⌘K</kbd>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="rg-cmdp__backdrop"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? INSTANT : { duration: 0.16 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false)
            }}
          >
            <motion.div
              className="rg-cmdp__modal-box"
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 4, filter: "blur(4px)" }}
              transition={reduce ? INSTANT : POP}
            >
              {paletteCard}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CommandPalette
