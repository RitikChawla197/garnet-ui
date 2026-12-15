"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { GarnetLogo } from "@/components/GarnetLogo"
import { CATEGORIES, ENTRIES, type Entry } from "@/content/catalogue"

export const OPEN_COMMAND_EVENT = "garnet:open-command"

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return <>{text}</>
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="cmd__mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}

export function CommandMenu() {
  const [mounted, setMounted] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [scrollTick, setScrollTick] = React.useState(0)
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const previousFocusRef = React.useRef<HTMLElement | null>(null)
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const router = useRouter()
  const reduce = useReducedMotion()

  React.useEffect(() => setMounted(true), [])

  const q = query.trim().toLowerCase()

  const flatEntries = React.useMemo<Entry[]>(() => {
    if (!q) {
      return CATEGORIES.flatMap((cat) => ENTRIES.filter((e) => e.category === cat))
    }
    return ENTRIES.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.slug.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.tagline.toLowerCase().includes(q),
    )
  }, [q])

  const groupedSections = React.useMemo(() => {
    if (q) return []
    let offset = 0
    return CATEGORIES.map((cat) => {
      const items = flatEntries.filter((e) => e.category === cat)
      const start = offset
      offset += items.length
      return { cat, items, start }
    }).filter((s) => s.items.length > 0)
  }, [q, flatEntries])

  const safeIndex = flatEntries.length > 0 ? Math.min(activeIndex, flatEntries.length - 1) : 0
  const activeEntry = flatEntries[safeIndex]

  const close = React.useCallback(() => {
    setOpen(false)
    setQuery("")
    setActiveIndex(0)
  }, [])

  const openModal = React.useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement
    }
    setQuery("")
    setActiveIndex(0)
    setOpen(true)
  }, [])

  const selectEntry = React.useCallback(
    (entry: Entry) => {
      close()
      router.push(`/components/${entry.slug}`)
    },
    [close, router],
  )

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((prev) => {
          if (prev) {
            setQuery("")
            setActiveIndex(0)
            return false
          }
          if (document.activeElement instanceof HTMLElement) {
            previousFocusRef.current = document.activeElement
          }
          setQuery("")
          setActiveIndex(0)
          return true
        })
      } else if (e.key === "Escape") {
        setOpen((prev) => {
          if (!prev) return prev
          e.preventDefault()
          setQuery("")
          setActiveIndex(0)
          return false
        })
      }
    }
    const onOpenEvent = () => openModal()
    window.addEventListener("keydown", onKey)
    window.addEventListener(OPEN_COMMAND_EVENT, onOpenEvent)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpenEvent)
    }
  }, [openModal])

  // Lock body scroll cleanly without shifting layout by scrollbar width, and manage focus cleanly.
  React.useEffect(() => {
    if (!open) {
      const prev = previousFocusRef.current
      if (prev && document.body.contains(prev)) {
        requestAnimationFrame(() => prev.focus())
      }
      previousFocusRef.current = null
      return
    }

    const htmlEl = document.documentElement
    const navEl = document.querySelector<HTMLElement>(".snav")
    const prevHtmlOverflow = htmlEl.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevBodyPad = document.body.style.paddingRight
    const prevNavPad = navEl?.style.paddingRight ?? ""
    const sbwBefore = Math.max(0, window.innerWidth - htmlEl.clientWidth)

    htmlEl.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    if (sbwBefore > 0) {
      document.body.style.paddingRight = `${sbwBefore}px`
      if (navEl) {
        const basePad = parseFloat(getComputedStyle(navEl).paddingRight) || 20
        navEl.style.paddingRight = `${basePad + sbwBefore}px`
      }
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true })
    }, 24)

    return () => {
      window.clearTimeout(focusTimer)
      htmlEl.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      document.body.style.paddingRight = prevBodyPad
      if (navEl) navEl.style.paddingRight = prevNavPad
    }
  }, [open])

  // Trim stale option refs when list length changes
  React.useEffect(() => {
    optionRefs.current.length = flatEntries.length
  }, [flatEntries.length])

  // Only scroll list item into view on explicit keyboard navigation, preventing initial open jitter
  React.useEffect(() => {
    if (!open || scrollTick === 0) return
    optionRefs.current[safeIndex]?.scrollIntoView({ block: "nearest" })
  }, [scrollTick, safeIndex, open])

  // Prefetch highlighted component route so Enter/click opens immediately
  React.useEffect(() => {
    if (!open || !activeEntry) return
    router.prefetch(`/components/${activeEntry.slug}`)
  }, [open, activeEntry, router])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (flatEntries.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % flatEntries.length)
      setScrollTick((t) => t + 1)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + flatEntries.length) % flatEntries.length)
      setScrollTick((t) => t + 1)
    } else if (e.key === "Enter" && activeEntry) {
      e.preventDefault()
      selectEntry(activeEntry)
    }
  }

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="cmd-overlay"
          className="cmd__backdrop"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
          onPointerDown={(e) => {
            if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
              close()
            }
          }}
        >
          <motion.div
            ref={dialogRef}
            key="cmd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search components"
            className="cmd"
            onKeyDown={handleKeyDown}
            initial={reduce ? false : { opacity: 0, scale: 0.965, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <label className="cmd__search">
              <svg
                className="cmd__search-ico"
                viewBox="0 0 16 16"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.8" />
                <path d="m10.8 10.8 2.9 2.9" />
              </svg>

              <input
                ref={inputRef}
                role="combobox"
                aria-expanded={open}
                aria-controls="cmd-listbox"
                aria-activedescendant={activeEntry ? `cmd-opt-${activeEntry.slug}` : undefined}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search components"
                spellCheck={false}
                autoComplete="off"
                autoFocus
              />

              <button
                type="button"
                className="cmd__esc"
                onClick={close}
                aria-label="Close"
              >
                esc
              </button>
            </label>

            {flatEntries.length > 0 ? (
              <div className="cmd__body">
                <div
                  id="cmd-listbox"
                  role="listbox"
                  aria-label="Components"
                  className="cmd__list"
                >
                  {q ? (
                    flatEntries.map((entry, idx) => {
                      const active = idx === safeIndex
                      return (
                        <button
                          key={entry.slug}
                          id={`cmd-opt-${entry.slug}`}
                          ref={(el) => {
                            optionRefs.current[idx] = el
                          }}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className="cmd__item"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => selectEntry(entry)}
                        >
                          <span className="cmd__item-title">
                            <HighlightMatch text={entry.title} query={query} />
                          </span>
                          <span className="cmd__item-cat">{entry.category}</span>
                          {active && (
                            <span className="cmd__item-arrow" aria-hidden="true">
                              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                              </svg>
                            </span>
                          )}
                        </button>
                      )
                    })
                  ) : (
                    groupedSections.map(({ cat, items, start }) => (
                      <div key={cat} className="cmd__group">
                        <div className="cmd__group-label">{cat}</div>
                        {items.map((entry, offsetIdx) => {
                          const idx = start + offsetIdx
                          const active = idx === safeIndex
                          return (
                            <button
                              key={entry.slug}
                              id={`cmd-opt-${entry.slug}`}
                              ref={(el) => {
                                optionRefs.current[idx] = el
                              }}
                              type="button"
                              role="option"
                              aria-selected={active}
                              className="cmd__item"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => selectEntry(entry)}
                            >
                              <span className="cmd__item-title">{entry.title}</span>
                              {active && (
                                <span className="cmd__item-arrow" aria-hidden="true">
                                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                                  </svg>
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    ))
                  )}
                </div>

                {activeEntry && (
                  <div className="cmd__preview" aria-live="polite">
                    <div
                      className="cmd__stage"
                      onClick={() => selectEntry(activeEntry)}
                      role="presentation"
                    >
                      <div className="cmd__fit">
                        <DemoSlot key={activeEntry.slug} slug={activeEntry.slug} />
                      </div>
                    </div>

                    <div className="cmd__meta">
                      <div className="cmd__meta-head">
                        <h4>{activeEntry.title}</h4>
                        {activeEntry.drop === "04" && (
                          <span className="cmd__new">New</span>
                        )}
                      </div>
                      <p>{activeEntry.tagline}</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="cmd__empty">
                <p className="cmd__empty-title">No components found</p>
                <p className="cmd__empty-sub">
                  No components match &ldquo;{query.trim()}&rdquo;
                </p>
              </div>
            )}

            <div className="cmd__foot">
              <div className="cmd__hints">
                <span className="cmd__hint">
                  <kbd>↑</kbd>
                  <kbd>↓</kbd>
                  <span>navigate</span>
                </span>
                <span className="cmd__hint">
                  <kbd>↵</kbd>
                  <span>open</span>
                </span>
              </div>

              <div className="cmd__count">
                <GarnetLogo size={14} variant="solid" aria-hidden />
                <span>
                  {flatEntries.length} of {ENTRIES.length}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
