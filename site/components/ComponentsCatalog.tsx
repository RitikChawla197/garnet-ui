"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { OPEN_COMMAND_EVENT } from "@/components/CommandMenu"
import { Tooltip } from "@/components/ui/tooltip"
import { CATEGORIES, ENTRIES, type Entry } from "@/content/catalogue"

type FilterCat = "All" | (typeof CATEGORIES)[number]
type View = "gallery" | "compact"

const VIEW_KEY = "garnet-catalog-view"

/** How many cards to render before "Load more". Compact cards are far
 *  smaller, so more of them fit in the same amount of scrolling. */
const PAGE: Record<View, number> = { gallery: 24, compact: 60 }

/**
 * Mounts a card's demo only while the card is near the viewport.
 *
 * The catalogue lists 185 live components. Mounting every one of them at once
 * cost ~6s on each Home -> Components navigation and left ~38 infinite CSS
 * animations and 10 canvas rAF loops running for as long as the page was open,
 * which held it near 48fps while idle. `.card__stage` is 276px unless the
 * swapping the demo out changes no layout.
 */
function useNearViewport<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null)
  const [near, setNear] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "600px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return [ref, near] as const
}

function CatalogCard({ entry, compact }: { entry: Entry; compact?: boolean }) {
  const [stageRef, near] = useNearViewport<HTMLDivElement>()
  /* Compact cards hold a much smaller stage, so the demo is mounted on hover
     or keyboard focus rather than on approach. Once mounted it stays — a
     demo that unmounted on mouse-out would replay its entrance every pass,
     and re-mounting on each hover shows a blank frame first. */
  const [woken, setWoken] = React.useState(false)
  const live = compact ? woken : near

  const wake = React.useCallback(() => setWoken(true), [])

  return (
    <article
      className={`card${compact ? " card--compact" : ""}`}
      onPointerEnter={compact ? wake : undefined}
      onPointerDown={compact ? wake : undefined}
      onFocusCapture={compact ? wake : undefined}
    >
      <div
        ref={stageRef}
        className="card__stage dark"
        style={!compact && entry.stageHeight ? { minHeight: entry.stageHeight } : undefined}
      >
        <div className="card__fit">{live ? <DemoSlot slug={entry.slug} /> : null}</div>
        {compact && !woken ? (
          /* The title, not an instruction. The footer repeats it, but an
             empty stage reads as broken and "hover to play" is noise on a
             grid where every card says the same thing. */
          <span className="card__wake" aria-hidden="true">
            {entry.title}
          </span>
        ) : null}
      </div>

      <Link href={`/components/${entry.slug}`} className="card__foot">
        <h3>{entry.title}</h3>
        <span className="card__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
          </svg>
        </span>
      </Link>
    </article>
  )
}

export function ComponentsCatalog() {
  const [category, setCategory] = React.useState<FilterCat>("All")
  const [hovered, setHovered] = React.useState<FilterCat | null>(null)
  const [stuck, setStuck] = React.useState(false)
  /* Starts "gallery" on both server and client; the stored preference is read
     in an effect. Deriving it from localStorage during render would make the
     server and client disagree and React would report a hydration mismatch. */
  const [view, setView] = React.useState<"gallery" | "compact">("gallery")
  const [shown, setShown] = React.useState(PAGE.gallery)
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  React.useEffect(() => {
    const update = () => {
      const el = sentinelRef.current
      if (!el) return
      setStuck(el.getBoundingClientRect().top <= 16)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_KEY)
      if (stored === "compact" || stored === "gallery") {
        setView(stored)
        setShown(PAGE[stored])
      }
    } catch {
      /* storage can be unavailable; the default view is fine */
    }
  }, [])

  const chooseView = (next: View) => {
    setView(next)
    setShown(PAGE[next])
    try {
      localStorage.setItem(VIEW_KEY, next)
    } catch {
      /* not worth failing the interaction over */
    }
  }

  const selectCategory = (cat: FilterCat) => {
    setShown(PAGE[view])
    setCategory(cat)
    const el = sentinelRef.current
    if (stuck && el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 16
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" })
    }
  }

  const activeCategories = CATEGORIES.filter((cat) => category === "All" || category === cat)

  /* Paginate across the whole filtered set, then regroup. Slicing each
     section separately would show the first N of every category at once,
     which is not what "load more" means to a reader working down the page. */
  const matching = React.useMemo(
    () => activeCategories.flatMap((cat) => ENTRIES.filter((e) => e.category === cat)),
    [activeCategories],
  )
  const visible = matching.slice(0, shown)
  const remaining = matching.length - visible.length

  const sections = activeCategories
    .map((cat) => ({
      cat,
      items: visible.filter((e) => e.category === cat),
      total: ENTRIES.filter((e) => e.category === cat).length,
    }))
    .filter((s) => s.items.length > 0)

  const counts = React.useMemo(() => {
    const out = { All: ENTRIES.length } as Record<FilterCat, number>
    for (const c of CATEGORIES) out[c] = ENTRIES.filter((e) => e.category === c).length
    return out
  }, [])

  return (
    <>
      <Tooltip content="Search components" shortcut="Ctrl+K" side="bottom">
        <button
          type="button"
          className="catalog__cmd"
          onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))}
          aria-label="Search components (Ctrl+K)"
        >
          ⌘K
        </button>
      </Tooltip>
      <div ref={sentinelRef} className="catalog__sentinel" aria-hidden="true" />
      <div className="catalog__toolbar" data-stuck={stuck ? "true" : undefined}>
        <div
          className="catalog__tabs"
          role="tablist"
          aria-label="Filter by category"
          onMouseLeave={() => setHovered(null)}
        >
          {(["All", ...CATEGORIES] as const).map((cat) => {
            const on = category === cat
            const isHovered = hovered === cat && !on
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={on}
                className="catalog__tab"
                onMouseEnter={() => setHovered(cat)}
                onFocus={() => setHovered(cat)}
                onBlur={() => setHovered(null)}
                onClick={() => selectCategory(cat)}
              >
                {isHovered && (
                  <motion.span
                    layoutId="catalog-hover"
                    className="tab__hover"
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.16, bounce: 0 }}
                  />
                )}
                {on && (
                  <motion.span
                    layoutId="catalog-pill"
                    className="tab__pill"
                    transition={
                      reduce ? { duration: 0 } : { type: "spring", stiffness: 580, damping: 38, mass: 0.7 }
                    }
                  />
                )}
                <span className="tab__label">{cat}</span>
                <span className="catalog__tab-count tab__label">{counts[cat]}</span>
              </button>
            )
          })}
        </div>

        <div className="catalog__views" role="group" aria-label="Layout">
          {(["gallery", "compact"] as const).map((v) => (
            <Tooltip
              key={v}
              content={v === "gallery" ? "Gallery view" : "Compact view"}
              side="bottom"
            >
            <button
              type="button"
              className="catalog__view"
              aria-pressed={view === v}
              onClick={() => chooseView(v)}
            >
              {v === "gallery" ? (
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="1.8" y="1.8" width="5.2" height="5.2" rx="1.2" />
                  <rect x="9" y="1.8" width="5.2" height="5.2" rx="1.2" />
                  <rect x="1.8" y="9" width="5.2" height="5.2" rx="1.2" />
                  <rect x="9" y="9" width="5.2" height="5.2" rx="1.2" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="1.8" y="2" width="3.4" height="3.4" rx="0.9" />
                  <rect x="6.4" y="2" width="3.4" height="3.4" rx="0.9" />
                  <rect x="11" y="2" width="3.4" height="3.4" rx="0.9" />
                  <rect x="1.8" y="6.3" width="3.4" height="3.4" rx="0.9" />
                  <rect x="6.4" y="6.3" width="3.4" height="3.4" rx="0.9" />
                  <rect x="11" y="6.3" width="3.4" height="3.4" rx="0.9" />
                  <rect x="1.8" y="10.6" width="3.4" height="3.4" rx="0.9" />
                  <rect x="6.4" y="10.6" width="3.4" height="3.4" rx="0.9" />
                  <rect x="11" y="10.6" width="3.4" height="3.4" rx="0.9" />
                </svg>
              )}
              <span className="rg-sr">{v === "gallery" ? "Gallery view" : "Compact view"}</span>
            </button>
            </Tooltip>
          ))}
        </div>
      </div>

      {sections.map(({ cat, items, total }) => (
          <section className="catalog__sec" key={cat}>
            <div className="catalog__bar">
              <h2>
                {cat}{" "}
                <span
                  className="catalog__count"
                  aria-label={`showing ${items.length} of ${total} components`}
                >
                  <span className="catalog__bracket">[</span>
                  {items.length < total ? `${items.length}/${total}` : total}
                  <span className="catalog__bracket">]</span>
                </span>
              </h2>
            </div>

            <div className={`cards${view === "compact" ? " cards--compact" : ""}`}>
              {items.map((e, i) => (
                <motion.div
                  /* The view and the filter are part of the key on purpose.
                     Keyed by slug alone, a card that exists in both the old
                     and the new set is reused, and `initial` only runs on
                     mount — so switching category or layout changed the grid
                     without anything animating. Remounting replays the card
                     stagger and the demo's own entrance, which is the point
                     of the transition. "Load more" keeps the same key for
                     cards already on screen, so it does not disturb them. */
                  key={`${view}-${category}-${e.slug}`}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          duration: 0.2,
                          ease: [0.22, 1, 0.36, 1],
                          delay: Math.min(i * 0.015, 0.075),
                        }
                  }
                  className="cards__cell"
                >
                  <CatalogCard entry={e} compact={view === "compact"} />
                </motion.div>
              ))}
            </div>
          </section>
        ))}

      {remaining > 0 ? (
        <div className="catalog__more">
          <button
            type="button"
            className="catalog__more-btn"
            onClick={() => setShown((n) => n + PAGE[view])}
          >
            Load {Math.min(remaining, PAGE[view])} more
            <span className="catalog__more-rest">{remaining} left</span>
          </button>
        </div>
      ) : null}
    </>
  )
}
