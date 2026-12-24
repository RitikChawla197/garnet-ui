"use client"

import * as React from "react"
import "./breadcrumbs.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface Crumb {
  label: string
  href?: string
  onSelect?: () => void
}

export interface BreadcrumbsProps {
  items: Crumb[]
  /** Crumbs at the end always kept visible, alongside the first. */
  keepLast?: number
  separator?: React.ReactNode
  "aria-label"?: string
  className?: string
}

export function Breadcrumbs({
  items,
  keepLast = 1,
  separator = "/",
  "aria-label": ariaLabel = "Breadcrumb",
  className,
}: BreadcrumbsProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLElement>(null)
  const ghostRef = React.useRef<HTMLUListElement>(null)

  const [hidden, setHidden] = React.useState(0)
  const [open, setOpen] = React.useState(false)

  /**
   * Measured rather than guessed. A hidden copy of the full trail gives
   * each crumb's natural width; from that we can work out exactly how many
   * have to fold, instead of collapsing at an arbitrary breakpoint that is
   * wrong for every label set but the one it was tuned on.
   */
  const measure = React.useCallback(() => {
    const root = rootRef.current
    const ghost = ghostRef.current
    if (!root || !ghost) return

    const available = root.clientWidth
    const widths = [...ghost.children].map((c) => (c as HTMLElement).offsetWidth)
    const total = widths.reduce((a, b) => a + b, 0)

    if (total <= available) {
      setHidden(0)
      return
    }

    // The ellipsis button costs roughly one short crumb.
    const ellipsis = 42
    const keep = Math.min(keepLast, items.length - 1)
    let used = ellipsis + (widths[0] ?? 0)
    for (let i = items.length - keep; i < items.length; i++) used += widths[i] ?? 0

    let fold = items.length - 1 - keep
    for (let i = 1; i < items.length - keep; i++) {
      if (used + widths[i] > available) break
      used += widths[i]
      fold -= 1
    }
    setHidden(Math.max(0, fold))
  }, [items.length, keepLast])

  React.useEffect(() => {
    measure()
    const root = rootRef.current
    if (!root || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [measure])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [open])

  const folded = hidden > 0 ? items.slice(1, 1 + hidden) : []
  const shown = hidden > 0 ? [items[0], ...items.slice(1 + hidden)] : items

  function crumbNode(c: Crumb, last: boolean, key: React.Key) {
    const content = last ? (
      <span className="rg-bcr__current" aria-current="page">
        {c.label}
      </span>
    ) : c.href ? (
      <a className="rg-bcr__link" href={c.href}>
        {c.label}
      </a>
    ) : (
      <button type="button" className="rg-bcr__link" onClick={c.onSelect}>
        {c.label}
      </button>
    )

    return (
      <li key={key} className="rg-bcr__item">
        {content}
        {last ? null : (
          <span className="rg-bcr__sep" aria-hidden="true">
            {separator}
          </span>
        )}
      </li>
    )
  }

  return (
    <nav ref={rootRef} className={["rg-bcr", className].filter(Boolean).join(" ")} aria-label={ariaLabel}>
      {/* Measuring copy: never shown, never read out. */}
      <ul ref={ghostRef} className="rg-bcr__ghost" aria-hidden="true">
        {items.map((c, i) => (
          <li key={`g${i}`} className="rg-bcr__item">
            <span className="rg-bcr__link">{c.label}</span>
            {i < items.length - 1 ? <span className="rg-bcr__sep">{separator}</span> : null}
          </li>
        ))}
      </ul>

      <ol className="rg-bcr__list">
        {shown.map((c, i) => {
          const isFirst = i === 0
          const last = i === shown.length - 1
          return (
            <React.Fragment key={c.label + i}>
              {crumbNode(c, last, c.label + i)}
              {isFirst && hidden > 0 ? (
                <li className="rg-bcr__item rg-bcr__folded">
                  <button
                    type="button"
                    className="rg-bcr__more"
                    aria-expanded={open}
                    aria-label={`Show ${hidden} hidden ${hidden === 1 ? "level" : "levels"}`}
                    onClick={() => setOpen((o) => !o)}
                  >
                    …
                  </button>
                  <span className="rg-bcr__sep" aria-hidden="true">
                    {separator}
                  </span>

                  <AnimatePresence>
                    {open ? (
                      <motion.ul
                        className="rg-bcr__menu"
                        initial={reduce ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.13 }}
                      >
                        {folded.map((f, fi) => (
                          <li key={f.label + fi}>
                            {f.href ? (
                              <a href={f.href} onClick={() => setOpen(false)}>
                                {f.label}
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  f.onSelect?.()
                                  setOpen(false)
                                }}
                              >
                                {f.label}
                              </button>
                            )}
                          </li>
                        ))}
                      </motion.ul>
                    ) : null}
                  </AnimatePresence>
                </li>
              ) : null}
            </React.Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

export default Breadcrumbs
