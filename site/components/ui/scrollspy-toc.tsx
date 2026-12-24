"use client"

import * as React from "react"
import "./scrollspy-toc.css"
import { motion, useReducedMotion } from "motion/react"

export interface TocHeading {
  id: string
  text: string
  level: number
}

export interface ScrollspyTocProps {
  /** Selector for the headings to track, inside `root`. */
  selector?: string
  /** Element to search within. Defaults to the whole document. */
  rootId?: string
  /** Pixels from the top that count as "here" — clears a sticky header. */
  offset?: number
  title?: string
  "aria-label"?: string
  className?: string
}

/** Nearest ancestor that actually scrolls, or null when the page does. */
function nearestScroller(from: HTMLElement | null): HTMLElement | null {
  let el = from?.parentElement ?? null
  while (el && el !== document.body) {
    const oy = getComputedStyle(el).overflowY
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight) return el
    el = el.parentElement
  }
  return null
}

export function ScrollspyToc({
  selector = "h2, h3",
  rootId,
  offset = 90,
  title = "On this page",
  "aria-label": ariaLabel = "Table of contents",
  className,
}: ScrollspyTocProps) {
  const reduce = useReducedMotion()
  const [headings, setHeadings] = React.useState<TocHeading[]>([])
  const [active, setActive] = React.useState<string | null>(null)

  // Collected after mount: the headings live in the page, not in props, and
  // querying during render would not match the server pass.
  React.useEffect(() => {
    const root = rootId ? document.getElementById(rootId) : document
    if (!root) return
    const found = [...root.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => el.id)
      .map((el) => ({ id: el.id, text: el.textContent?.trim() ?? "", level: Number(el.tagName[1]) || 2 }))
    setHeadings(found)
    setActive((a) => a ?? found[0]?.id ?? null)
  }, [rootId, selector])

  React.useEffect(() => {
    if (headings.length === 0) return

    const first = document.getElementById(headings[0].id)
    // Headings often live in a scrolling pane rather than the page itself.
    // Listening only to window means the markers never move in a docs
    // layout, so find whatever actually scrolls them.
    const scroller = nearestScroller(first)
    const isWindow = scroller === null

    const pick = () => {
      if (isWindow) {
        const doc = document.documentElement
        // At the very bottom the last heading can never reach the offset
        // line, so it would never light up. Everyone hits this.
        if (doc.scrollHeight - (window.scrollY + window.innerHeight) < 2) {
          setActive(headings[headings.length - 1].id)
          return
        }
      } else if (scroller.scrollHeight - (scroller.scrollTop + scroller.clientHeight) < 2) {
        setActive(headings[headings.length - 1].id)
        return
      }

      const line = isWindow ? offset : scroller.getBoundingClientRect().top + offset

      let current = headings[0].id
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (!el) continue
        // The last heading whose top has passed the line is the one we are in.
        if (el.getBoundingClientRect().top - line <= 0) current = h.id
        else break
      }
      setActive(current)
    }

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      // Coalesced to one read per frame; scroll fires far more often.
      window.requestAnimationFrame(() => {
        pick()
        ticking = false
      })
    }

    const target: Window | HTMLElement = isWindow ? window : scroller
    pick()
    target.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      target.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [headings, offset])

  function go(e: React.MouseEvent, id: string) {
    e.preventDefault()
    const el = document.getElementById(id)
    if (!el) return
    const scroller = nearestScroller(el)
    if (scroller) {
      const top =
        el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - offset
      scroller.scrollTo({ top, behavior: reduce ? "auto" : "smooth" })
    } else {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - offset,
        behavior: reduce ? "auto" : "smooth",
      })
    }
    // Update the hash without a jump, so the link is shareable and Back works.
    history.replaceState(null, "", `#${id}`)
    setActive(id)
  }

  if (headings.length === 0) return null

  const minLevel = Math.min(...headings.map((h) => h.level))

  return (
    <nav className={["rg-toc", className].filter(Boolean).join(" ")} aria-label={ariaLabel}>
      {title ? <p className="rg-toc__title">{title}</p> : null}
      <ul className="rg-toc__list">
        {headings.map((h) => {
          const on = h.id === active
          return (
            <li key={h.id} style={{ ["--rg-toc-indent" as string]: h.level - minLevel }}>
              <a
                href={`#${h.id}`}
                className="rg-toc__link"
                data-on={on || undefined}
                aria-current={on ? "location" : undefined}
                onClick={(e) => go(e, h.id)}
              >
                {on ? (
                  <motion.span
                    className="rg-toc__marker"
                    layoutId="rg-toc-marker"
                    aria-hidden="true"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38 }}
                  />
                ) : null}
                <span className="rg-toc__text">{h.text}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default ScrollspyToc
