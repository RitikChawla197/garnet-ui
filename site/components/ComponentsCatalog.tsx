"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { OPEN_COMMAND_EVENT } from "@/components/CommandMenu"
import { Tooltip } from "@/components/ui/tooltip"
import { CATEGORIES, ENTRIES } from "@/content/catalogue"

type FilterCat = "All" | (typeof CATEGORIES)[number]

export function ComponentsCatalog() {
  const [category, setCategory] = React.useState<FilterCat>("All")
  const [hovered, setHovered] = React.useState<FilterCat | null>(null)
  const [stuck, setStuck] = React.useState(false)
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

  const selectCategory = (cat: FilterCat) => {
    setCategory(cat)
    const el = sentinelRef.current
    if (stuck && el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 16
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" })
    }
  }

  const activeCategories = CATEGORIES.filter((cat) => category === "All" || category === cat)

  const sections = activeCategories
    .map((cat) => ({
      cat,
      items: ENTRIES.filter((e) => e.category === cat),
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
                    style={{ borderRadius: 999 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.16, bounce: 0 }}
                  />
                )}
                {on && (
                  <motion.span
                    layoutId="catalog-pill"
                    className="tab__pill"
                    style={{ borderRadius: 999 }}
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
      </div>

      {sections.map(({ cat, items }) => (
          <section className="catalog__sec" key={cat}>
            <div className="catalog__bar">
              <h2>
                {cat}{" "}
                <span className="catalog__count" aria-label={`${items.length} components`}>
                  <span className="catalog__bracket">[</span>
                  {items.length}
                  <span className="catalog__bracket">]</span>
                </span>
              </h2>
            </div>

            <div className="cards">
              {items.map((e, i) => (
                <motion.div
                  key={e.slug}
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
                  <article className="card">
                    <div className="card__stage dark">
                      <div className="card__fit">
                        <DemoSlot slug={e.slug} />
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
        ))}
    </>
  )
}
