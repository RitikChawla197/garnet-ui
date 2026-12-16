"use client"

import * as React from "react"
import "./faq-accordion.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface FaqItem {
  id: string
  group: string
  question: string
  answer: string
}

export interface FaqAccordionProps {
  items: FaqItem[]
  /** Optional initial expanded item id. */
  defaultOpenId?: string | null
  allowMultiple?: boolean
  searchPlaceholder?: string
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function FaqAccordion({
  items,
  defaultOpenId = null,
  allowMultiple = false,
  searchPlaceholder = "Search questions…",
  className = "",
}: FaqAccordionProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [query, setQuery] = React.useState("")
  const [activeGroup, setActiveGroup] = React.useState("All")
  const [openIds, setOpenIds] = React.useState<string[]>(
    defaultOpenId ? [defaultOpenId] : items[0] ? [items[0].id] : [],
  )

  const groups = React.useMemo(() => {
    const seen = new Set<string>()
    const list = ["All"]
    for (const item of items) {
      if (!seen.has(item.group)) {
        seen.add(item.group)
        list.push(item.group)
      }
    }
    return list
  }, [items])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (activeGroup !== "All" && item.group !== activeGroup) return false
      if (!q) return true
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      )
    })
  }, [items, activeGroup, query])

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id)
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id]
      }
      return exists ? [] : [id]
    })
  }

  return (
    <div className={`rg-faq ${className}`}>
      <div className="rg-faq__top">
        <label className="rg-faq__search">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5 L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            className="rg-faq__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Filter frequently asked questions"
          />
          {query && (
            <button
              type="button"
              className="rg-faq__clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </label>

        <div className="rg-faq__tabs" role="tablist" aria-label="FAQ categories">
          {groups.map((group) => {
            const active = activeGroup === group
            return (
              <button
                key={group}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-faq__tab"
                data-active={active ? "on" : undefined}
                onClick={() => setActiveGroup(group)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-faq-tab-${scopeId}`}
                    className="rg-faq__tab-bg"
                    transition={reduce ? INSTANT : TRACK}
                    aria-hidden="true"
                  />
                )}
                <span className="rg-faq__tab-label">{group}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rg-faq__list">
        {filtered.length === 0 ? (
          <div className="rg-faq__empty">
            <span>No matching questions for “{query}”.</span>
            <motion.button
              type="button"
              className="rg-faq__reset"
              onClick={() => {
                setQuery("")
                setActiveGroup("All")
              }}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={PRESS}
            >
              Reset filter
            </motion.button>
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openIds.includes(item.id)
            return (
              <div key={item.id} className="rg-faq__item" data-open={isOpen ? "on" : undefined}>
                <button
                  type="button"
                  className="rg-faq__trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggle(item.id)}
                >
                  <span className="rg-faq__qwrap">
                    <span className="rg-faq__badge">{item.group}</span>
                    <span className="rg-faq__q">{item.question}</span>
                  </span>
                  <motion.svg
                    viewBox="0 0 16 16"
                    width="12"
                    height="12"
                    fill="none"
                    className="rg-faq__chev"
                    aria-hidden="true"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={reduce ? INSTANT : SWAP}
                  >
                    <path
                      d="M4 6 L8 10 L12 6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="body"
                      className="rg-faq__panel"
                      initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
                      animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                      exit={reduce ? { height: 0, opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
                      transition={reduce ? INSTANT : { duration: 0.24, ease: EASE_OUT }}
                    >
                      <p className="rg-faq__a">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
