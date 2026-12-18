"use client"

import * as React from "react"
import "./interactive-changelog-feed.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ChangeKind = "added" | "fixed" | "changed" | "removed" | "security"

export const CHANGE_KINDS: ChangeKind[] = ["added", "fixed", "changed", "removed", "security"]

export interface ChangelogChange {
  kind: ChangeKind
  text: string
}

export interface ChangelogRelease {
  id: string
  version: string
  /** Pre-formatted so the component never guesses a locale. */
  dateLabel: string
  title?: string
  summary?: string
  changes: ChangelogChange[]
  tag?: "major" | "minor" | "patch"
}

export interface InteractiveChangelogFeedProps {
  releases: ChangelogRelease[]
  /** Which release starts expanded. Pass null for none. Defaults to the first. */
  defaultOpenId?: string | null
  /** Hide the kind filter row. */
  hideFilters?: boolean
  className?: string
}

export function InteractiveChangelogFeed({
  releases,
  defaultOpenId,
  hideFilters = false,
  className = "",
}: InteractiveChangelogFeedProps) {
  const reduced = Boolean(useReducedMotion())
  const first = releases[0]?.id ?? null
  const [open, setOpen] = React.useState<Set<string>>(
    () => new Set(defaultOpenId === null ? [] : [defaultOpenId ?? first ?? ""].filter(Boolean)),
  )
  const [kinds, setKinds] = React.useState<Set<ChangeKind>>(new Set())

  const toggleOpen = (id: string) =>
    setOpen((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleKind = (k: ChangeKind) =>
    setKinds((s) => {
      const next = new Set(s)
      if (next.has(k)) next.delete(k)
      else next.add(k)
      return next
    })

  /** Which kinds are actually present, so the filter row never offers a dead chip. */
  const present = React.useMemo(() => {
    const set = new Set<ChangeKind>()
    for (const r of releases) for (const c of r.changes) set.add(c.kind)
    return CHANGE_KINDS.filter((k) => set.has(k))
  }, [releases])

  const visible = React.useMemo(() => {
    if (kinds.size === 0) return releases
    return releases
      .map((r) => ({ ...r, changes: r.changes.filter((c) => kinds.has(c.kind)) }))
      .filter((r) => r.changes.length > 0)
  }, [releases, kinds])

  return (
    <div className={`rg-icf ${className}`.trim()}>
      {!hideFilters && present.length > 1 && (
        <div className="rg-icf__filters">
          {present.map((k) => (
            <button
              key={k}
              type="button"
              className="rg-icf__chip"
              data-kind={k}
              data-on={kinds.has(k) ? "true" : "false"}
              aria-pressed={kinds.has(k)}
              onClick={() => toggleKind(k)}
            >
              {k}
            </button>
          ))}
          {kinds.size > 0 && (
            <button type="button" className="rg-icf__clear" onClick={() => setKinds(new Set())}>
              Clear
            </button>
          )}
        </div>
      )}

      <ol className="rg-icf__feed">
        {visible.length === 0 && <li className="rg-icf__empty">No releases match that filter.</li>}

        {visible.map((r) => {
          const isOpen = open.has(r.id)
          return (
            <li key={r.id} className="rg-icf__release" data-open={isOpen ? "true" : "false"}>
              <div className="rg-icf__rail" aria-hidden>
                <span className="rg-icf__node" data-tag={r.tag ?? "minor"} />
                <span className="rg-icf__line" />
              </div>

              <div className="rg-icf__content">
                <button
                  type="button"
                  className="rg-icf__head"
                  aria-expanded={isOpen}
                  onClick={() => toggleOpen(r.id)}
                >
                  <span className="rg-icf__version">{r.version}</span>
                  {r.tag && <span className="rg-icf__tag" data-tag={r.tag}>{r.tag}</span>}
                  <span className="rg-icf__date">{r.dateLabel}</span>
                  <span className="rg-icf__chev" aria-hidden>
                    ›
                  </span>
                </button>

                {r.title && <h3 className="rg-icf__title">{r.title}</h3>}

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="rg-icf__panel"
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={
                        reduced ? { duration: 0.1 } : { type: "spring", stiffness: 330, damping: 34, mass: 0.7 }
                      }
                    >
                      <div className="rg-icf__panel-in">
                        {r.summary && <p className="rg-icf__summary">{r.summary}</p>}
                        <ul className="rg-icf__changes">
                          {r.changes.map((c, i) => (
                            <li key={i} className="rg-icf__change">
                              <span className="rg-icf__kind" data-kind={c.kind}>
                                {c.kind}
                              </span>
                              <span className="rg-icf__text">{c.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default InteractiveChangelogFeed
