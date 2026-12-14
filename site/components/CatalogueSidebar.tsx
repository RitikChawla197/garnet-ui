"use client"

import * as React from "react"
import { HookSidebar } from "@/components/ui/hook-sidebar"
import { OPEN_COMMAND_EVENT } from "@/components/CommandMenu"
import { Tooltip } from "@/components/ui/tooltip"
import { CATEGORIES, byCategory } from "@/content/catalogue"

/**
 * Feeds the catalogue into Rare UI's Hook Sidebar, with an inline `/` filter
 * and click-to-open global Cmd+K command modal.
 */
export function CatalogueSidebar() {
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const q = query.trim().toLowerCase()
  const groups = CATEGORIES.map((cat) => {
    const items = byCategory(cat).filter(
      (e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.slug.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q),
    )
    return { cat, items }
  }).filter((g) => g.items.length > 0)

  return (
    <div className="hsb">
      <div className="hsb__search">
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="7" cy="7" r="4.8" />
          <path d="m10.8 10.8 2.9 2.9" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQuery("")
              inputRef.current?.blur()
            }
          }}
          placeholder="Filter components…"
          aria-label="Filter components"
        />
        {query ? (
          <button
            type="button"
            className="hsb__clear"
            onClick={() => setQuery("")}
            aria-label="Clear filter"
          >
            ×
          </button>
        ) : (
          <Tooltip content="Quick search" shortcut="Ctrl+K" side="top">
            <button
              type="button"
              className="hsb__kbd"
              onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))}
              aria-label="Open quick search (Ctrl+K)"
            >
              Ctrl+K
            </button>
          </Tooltip>
        )}
      </div>

      {groups.length > 0 ? (
        groups.map(({ cat, items }) => (
          <HookSidebar
            key={`${cat}-${q ? "f" : "all"}`}
            label={cat}
            color="var(--accent)"
            items={items.map((e) => ({
              label: e.title,
              href: `/components/${e.slug}`,
            }))}
          />
        ))
      ) : (
        <p className="hsb__empty">No components match &ldquo;{query}&rdquo;</p>
      )}
    </div>
  )
}
