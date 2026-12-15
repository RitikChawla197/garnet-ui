"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BounceSidebar } from "@/components/ui/bounce-sidebar"
import { MotionIcon } from "@/components/BrandIcons"
import { smoothScrollToId } from "@/lib/scroll"

export interface TocSection {
  id: string
  label: string
}

const MANAGERS = [
  { id: "npm", run: "npx" },
  { id: "pnpm", run: "pnpm dlx" },
  { id: "yarn", run: "yarn dlx" },
  { id: "bun", run: "bunx --bun" },
] as const

export interface DocInspectorProps {
  slug: string
  title: string
  category: string
  dependencies: string[]
  item: string
  githubUrl: string
  markdownDoc: string
  sections: TocSection[]
}

/**
 * Sticky right-hand inspector rail for component docs:
 * Rare UI BounceSidebar scroll-spy TOC, pinned quick-install CLI, and Copy-for-AI spec card.
 */
export function DocInspector({
  title,
  category,
  dependencies,
  item,
  githubUrl,
  markdownDoc,
  sections,
}: DocInspectorProps) {
  const [activeId, setActiveId] = React.useState(sections[0]?.id ?? "preview")
  const [pmIdx, setPmIdx] = React.useState(0)
  const [copiedCmd, setCopiedCmd] = React.useState(false)
  const [copiedMd, setCopiedMd] = React.useState(false)
  const clickLockUntilRef = React.useRef(0)
  const reduce = useReducedMotion()

  const command = `${MANAGERS[pmIdx].run} shadcn@latest add ${item}`
  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  )

  React.useEffect(() => {
    if (sections.length === 0) return

    let raf = 0

    const updateActive = () => {
      raf = 0
      if (performance.now() < clickLockUntilRef.current) return

      const els = sections
        .map((s) => ({ id: s.id, el: document.getElementById(s.id) }))
        .filter((x): x is { id: string; el: HTMLElement } => Boolean(x.el))

      if (els.length === 0) return

      // If scrolled to the bottom of the page, highlight the final section.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24
      if (atBottom) {
        setActiveId(els[els.length - 1].id)
        return
      }

      // Reading line just below the sticky top navbar (--nav-h: 76px + breathing room).
      const threshold = 148
      let current = els[0].id
      for (const { id, el } of els) {
        if (el.getBoundingClientRect().top <= threshold) {
          current = id
        } else {
          break
        }
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateActive)
    }

    updateActive()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [sections])

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text)
      setter(true)
      window.setTimeout(() => setter(false), 1600)
    } catch {}
  }

  return (
    <aside className="doc__rail" aria-label="Page inspector">
      <div
        className="rail__block bsb"
        onClickCapture={(e) => {
          const anchor = (e.target as HTMLElement).closest('a[href^="#"]')
          if (!anchor) return
          const id = anchor.getAttribute("href")?.slice(1)
          if (!id) return
          e.preventDefault()
          window.history.replaceState(null, "", `#${id}`)
          clickLockUntilRef.current = performance.now() + 650
          setActiveId(id)
          smoothScrollToId(id, 96)
        }}
      >
        <p className="rail__heading">On this page</p>
        <BounceSidebar
          aria-label="Table of contents"
          dotColor="var(--accent)"
          value={activeIndex}
          onChange={(idx) => {
            const target = sections[idx]
            if (target) {
              clickLockUntilRef.current = performance.now() + 650
              setActiveId(target.id)
              smoothScrollToId(target.id, 96)
            }
          }}
          items={sections.map((s) => ({
            label: s.label,
            href: `#${s.id}`,
          }))}
        />
      </div>

      <div className="rail__card">
        <div className="rail__card-head">
          <span className="rail__heading">Quick install</span>
          <div className="rail__pms" role="tablist" aria-label="Package manager">
            {MANAGERS.map((m, i) => {
              const on = pmIdx === i
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className="rail__pm"
                  onClick={() => setPmIdx(i)}
                >
                  {on && (
                    <motion.span
                      layoutId="rail-pm-pill"
                      className="tab__pill"
                      transition={
                        reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                      }
                    />
                  )}
                  <span className="tab__label">{m.id}</span>
                </button>
              )
            })}
          </div>
        </div>
        <button
          type="button"
          className="rail__cmd"
          onClick={() => copyText(command, setCopiedCmd)}
          data-done={copiedCmd}
          aria-label={copiedCmd ? "Copied install command" : "Copy install command"}
        >
          <code>{command}</code>
          <span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copiedCmd ? "done" : "copy"}
                initial={reduce ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
                transition={reduce ? { duration: 0 } : { duration: 0.14 }}
              >
                {copiedCmd ? "Copied" : "Copy"}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>

      <div className="rail__card">
        <p className="rail__heading">{title} spec</p>
        <dl className="rail__spec">
          <div>
            <dt>Category</dt>
            <dd>{category}</dd>
          </div>
          <div>
            <dt>Deps</dt>
            <dd>
              {dependencies.length > 0 ? (
                <span className="rail__dep-pills">
                  {dependencies.map((d) => (
                    <span key={d} className="rail__dep-pill">
                      {d === "motion" ? <MotionIcon className="rail__dep-ico" /> : null}
                      <span>{d}</span>
                    </span>
                  ))}
                </span>
              ) : (
                <span className="rail__dep-pill rail__dep-pill--zero">Zero</span>
              )}
            </dd>
          </div>
          <div>
            <dt>License</dt>
            <dd>MIT</dd>
          </div>
        </dl>

        <div className="rail__actions">
          <button
            type="button"
            className="rail__btn"
            onClick={() => copyText(markdownDoc, setCopiedMd)}
            data-done={copiedMd}
          >
            {copiedMd ? "Copied Markdown" : "Copy for AI"}
          </button>
          <a href={githubUrl} target="_blank" rel="noreferrer" className="rail__ext">
            GitHub source ↗
          </a>
        </div>
      </div>
    </aside>
  )
}
