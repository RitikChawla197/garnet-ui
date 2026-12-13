"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { OPEN_COMMAND_EVENT } from "@/components/CommandMenu"
import { CATEGORIES, ENTRIES } from "@/content/catalogue"

type FilterCat = "All" | (typeof CATEGORIES)[number]

export function ComponentsCatalog() {
  const [category, setCategory] = React.useState<FilterCat>("All")
  const [query, setQuery] = React.useState("")
  const [replayCount, setReplayCount] = React.useState<Record<string, number>>({})
  const lastHoverRef = React.useRef<Record<string, number>>({})
  const inputRef = React.useRef<HTMLInputElement>(null)
  const reduce = useReducedMotion()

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

  const replayCard = (slug: string) => {
    const now = Date.now()
    if (now - (lastHoverRef.current[slug] ?? 0) < 400) return
    lastHoverRef.current[slug] = now
    setReplayCount((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }))
  }

  const q = query.trim().toLowerCase()
  const activeCategories = CATEGORIES.filter((cat) => category === "All" || category === cat)

  const sections = activeCategories
    .map((cat) => {
      const items = ENTRIES.filter(
        (e) =>
          e.category === cat &&
          (!q ||
            e.title.toLowerCase().includes(q) ||
            e.slug.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)),
      )
      return { cat, items }
    })
    .filter((s) => s.items.length > 0)

  const counts = React.useMemo(() => {
    const out = { All: ENTRIES.length } as Record<FilterCat, number>
    for (const c of CATEGORIES) out[c] = ENTRIES.filter((e) => e.category === c).length
    return out
  }, [])

  return (
    <>
      <div className="catalog__toolbar">
        <div className="catalog__tabs" role="tablist" aria-label="Filter by category">
          {(["All", ...CATEGORIES] as const).map((cat) => {
            const on = category === cat
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={on}
                className="catalog__tab"
                onClick={() => setCategory(cat)}
              >
                {on && (
                  <motion.span
                    layoutId="catalog-pill"
                    className="tab__pill"
                    transition={
                      reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                    }
                  />
                )}
                <span className="tab__label">{cat}</span>
                <span className="catalog__tab-count tab__label">{counts[cat]}</span>
              </button>
            )
          })}
        </div>

        <div className="catalog__search">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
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
            placeholder="Search components…"
            aria-label="Search components"
          />
          {query ? (
            <button
              type="button"
              className="hsb__clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          ) : (
            <button
              type="button"
              className="hsb__kbd"
              onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))}
              title="Open quick search (Ctrl+K)"
            >
              ⌘K
            </button>
          )}
        </div>
      </div>

      {sections.length > 0 ? (
        sections.map(({ cat, items }) => (
          <section className="catalog__sec" key={cat}>
            <div className="catalog__bar">
              <h2>{cat}</h2>
              <span className="catalog__count">{items.length}</span>
            </div>

            <div className="cards">
              {items.map((e, i) => (
                <motion.div
                  key={e.slug}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          layout: { type: "spring", stiffness: 360, damping: 32 },
                          opacity: { duration: 0.25, delay: Math.min(i * 0.04, 0.16) },
                          y: { duration: 0.3, delay: Math.min(i * 0.04, 0.16) },
                        }
                  }
                  className="cards__cell"
                >
                  <article className="card" onMouseEnter={() => replayCard(e.slug)}>
                    <div className="card__stage">
                      <div className="card__fit">
                        <DemoSlot key={`${e.slug}-${replayCount[e.slug] ?? 0}`} slug={e.slug} />
                      </div>
                    </div>

                    <Link href={`/components/${e.slug}`} className="card__foot">
                      <h3>{e.title}</h3>
                      <span className="card__arrow" aria-hidden="true">
                        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                        </svg>
                      </span>
                    </Link>
                  </article>
                </motion.div>
              ))}
            </div>
          </section>
        ))
      ) : (
        <div className="catalog__empty">
          <p>No components match &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            className="ctl"
            onClick={() => {
              setQuery("")
              setCategory("All")
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  )
}
