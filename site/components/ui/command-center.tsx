"use client"

import * as React from "react"
import "./command-center.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export interface CommandEntry {
  id: string
  group: string
  label: string
  shortcut?: string
  children?: CommandEntry[]
}

export interface CommandCenterProps {
  commands?: CommandEntry[]
  onExecute?: (entry: CommandEntry) => void
  className?: string
}

const DEFAULT_COMMANDS: CommandEntry[] = [
  {
    id: "theme",
    group: "Workspace",
    label: "Switch Theme & Accent",
    shortcut: "T",
    children: [
      { id: "theme-dark", group: "Theme", label: "Dark Obsidian", shortcut: "D" },
      { id: "theme-light", group: "Theme", label: "Crisp Light", shortcut: "L" },
      { id: "theme-crimson", group: "Accent", label: "Garnet Crimson", shortcut: "1" },
    ],
  },
  { id: "deploy", group: "Actions", label: "Deploy Production Build", shortcut: "⌘D" },
  { id: "logs", group: "Actions", label: "Inspect Edge Traces", shortcut: "G L" },
  {
    id: "agents",
    group: "Agents",
    label: "Route Subagent Pool",
    shortcut: "A",
    children: [
      { id: "ag-flash", group: "Agents", label: "Pin Fast Flash Worker", shortcut: "1" },
      { id: "ag-pro", group: "Agents", label: "Pin Deep Reasoning Worker", shortcut: "2" },
    ],
  },
]

/**
 * Command Center — Fuzzy-searchable keyboard command router with nested sub-menu
 * navigation, recent action history pills, and keyboard shortcut badges.
 */
export function CommandCenter({
  commands = DEFAULT_COMMANDS,
  onExecute,
  className = "",
}: CommandCenterProps) {
  const reduced = Boolean(useReducedMotion())
  const [query, setQuery] = React.useState("")
  const [stack, setStack] = React.useState<CommandEntry[]>([])
  const [selected, setSelected] = React.useState(0)
  const [recent, setRecent] = React.useState<string[]>(["Deploy Production Build"])

  const parent = stack[stack.length - 1]
  const pool = parent?.children ?? commands
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return pool
    return pool.filter(
      (c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    )
  }, [pool, query])

  React.useEffect(() => {
    setSelected(0)
  }, [query, stack.length])

  const trigger = (item: CommandEntry) => {
    if (item.children && item.children.length > 0) {
      setStack((prev) => [...prev, item])
      setQuery("")
      return
    }
    setRecent((prev) => [item.label, ...prev.filter((r) => r !== item.label)].slice(0, 2))
    onExecute?.(item)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelected((s) => Math.min(Math.max(0, filtered.length - 1), s + 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelected((s) => Math.max(0, s - 1))
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault()
      trigger(filtered[selected])
    } else if ((e.key === "Backspace" && !query && stack.length > 0) || e.key === "Escape") {
      if (stack.length > 0) {
        e.preventDefault()
        setStack((prev) => prev.slice(0, -1))
      }
    }
  }

  return (
    <div className={`rg-cmc ${className}`.trim()} onKeyDown={handleKeyDown}>
      <div className="rg-cmc__search-row">
        {parent ? (
          <button
            type="button"
            className="rg-cmc__back"
            onClick={() => setStack((prev) => prev.slice(0, -1))}
          >
            ← {parent.label}
          </button>
        ) : null}
        <input
          type="search"
          className="rg-cmc__input"
          placeholder={parent ? `Filter ${parent.label}...` : "Search commands..."}
          aria-label="Search commands"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {!parent && recent.length > 0 ? (
        <div className="rg-cmc__recent">
          <span className="rg-cmc__recent-lbl">Recent</span>
          {recent.map((r) => (
            <button
              key={r}
              type="button"
              className="rg-cmc__chip"
              onClick={() => setQuery(r)}
            >
              {r}
            </button>
          ))}
        </div>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={parent?.id ?? "root"}
          className="rg-cmc__list"
          role="listbox"
          aria-label="Command results"
          initial={reduced ? undefined : { opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -6 }}
          transition={{ duration: reduced ? 0 : 0.14 }}
        >
          {filtered.length === 0 ? (
            <div className="rg-cmc__empty">No matching commands</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === selected}
                className="rg-cmc__row"
                data-active={idx === selected ? "on" : undefined}
                onMouseEnter={() => setSelected(idx)}
                onClick={() => trigger(item)}
              >
                <span className="rg-cmc__group">{item.group}</span>
                <span className="rg-cmc__label">{item.label}</span>
                <span className="rg-cmc__right">
                  {item.shortcut ? <kbd className="rg-cmc__kbd">{item.shortcut}</kbd> : null}
                  {item.children ? <span className="rg-cmc__arrow">→</span> : null}
                </span>
              </button>
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default CommandCenter
