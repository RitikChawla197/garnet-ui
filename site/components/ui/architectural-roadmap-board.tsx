"use client"

import * as React from "react"
import "./architectural-roadmap-board.css"
import { motion, useReducedMotion } from "motion/react"

export interface RoadmapColumn {
  id: string
  title: string
  hint?: string
}

export interface RoadmapItem {
  id: string
  columnId: string
  title: string
  detail?: string
  category?: string
  votes: number
  /** Whether the viewer has already voted. */
  voted?: boolean
  etaLabel?: string
}

export interface ArchitecturalRoadmapBoardProps {
  columns: RoadmapColumn[]
  items: RoadmapItem[]
  /** Supply to own vote state. Omit and the board tracks votes itself. */
  onVote?: (id: string, nextVoted: boolean) => void
  /** Sort each column by vote count, highest first. Defaults to true. */
  sortByVotes?: boolean
  className?: string
}

export function ArchitecturalRoadmapBoard({
  columns,
  items,
  onVote,
  sortByVotes = true,
  className = "",
}: ArchitecturalRoadmapBoardProps) {
  const reduced = Boolean(useReducedMotion())
  const [localVotes, setLocalVotes] = React.useState<Record<string, boolean>>({})

  const votedFor = (it: RoadmapItem) =>
    onVote ? Boolean(it.voted) : (localVotes[it.id] ?? Boolean(it.voted))

  const countFor = (it: RoadmapItem) => {
    if (onVote) return it.votes
    const local = localVotes[it.id]
    if (local === undefined) return it.votes
    const base = it.voted ? it.votes - 1 : it.votes
    return local ? base + 1 : base
  }

  const vote = (it: RoadmapItem) => {
    const next = !votedFor(it)
    if (onVote) onVote(it.id, next)
    else setLocalVotes((v) => ({ ...v, [it.id]: next }))
  }

  const byColumn = React.useMemo(() => {
    const map = new Map<string, RoadmapItem[]>()
    for (const c of columns) map.set(c.id, [])
    for (const it of items) {
      const list = map.get(it.columnId)
      if (list) list.push(it)
    }
    if (sortByVotes) {
      for (const [, list] of map) list.sort((a, b) => countFor(b) - countFor(a))
    }
    return map
    // countFor depends on localVotes, which is intentionally in the deps
  }, [columns, items, sortByVotes, localVotes, onVote])

  const total = items.reduce((n, it) => n + countFor(it), 0)

  return (
    <div className={`rg-arb ${className}`.trim()}>
      <div className="rg-arb__bar">
        <span className="rg-arb__title">Roadmap</span>
        <span className="rg-arb__total">{total.toLocaleString("en-US")} votes</span>
      </div>

      <div className="rg-arb__cols" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((col) => {
          const list = byColumn.get(col.id) ?? []
          return (
            <section key={col.id} className="rg-arb__col" aria-label={col.title}>
              <header className="rg-arb__col-head">
                <span className="rg-arb__col-title">{col.title}</span>
                <span className="rg-arb__col-count">{list.length}</span>
              </header>
              {col.hint && <p className="rg-arb__col-hint">{col.hint}</p>}

              <ul className="rg-arb__list">
                {list.map((it) => {
                  const on = votedFor(it)
                  const n = countFor(it)
                  return (
                    <li key={it.id}>
                      <motion.article
                        layout={!reduced}
                        className="rg-arb__card"
                        transition={
                          reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }
                        }
                      >
                        <button
                          type="button"
                          className="rg-arb__vote"
                          data-on={on ? "true" : "false"}
                          aria-pressed={on}
                          aria-label={`${on ? "Remove vote from" : "Vote for"} ${it.title}`}
                          onClick={() => vote(it)}
                        >
                          <span className="rg-arb__caret" aria-hidden>
                            ▲
                          </span>
                          <motion.span
                            key={n}
                            className="rg-arb__count"
                            initial={reduced ? false : { y: on ? 6 : -6, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: reduced ? 0 : 0.18 }}
                          >
                            {n}
                          </motion.span>
                        </button>

                        <div className="rg-arb__body">
                          <h3 className="rg-arb__card-title">{it.title}</h3>
                          {it.detail && <p className="rg-arb__detail">{it.detail}</p>}
                          <div className="rg-arb__meta">
                            {it.category && <span className="rg-arb__cat">{it.category}</span>}
                            {it.etaLabel && <span className="rg-arb__eta">{it.etaLabel}</span>}
                          </div>
                        </div>
                      </motion.article>
                    </li>
                  )
                })}
                {list.length === 0 && <li className="rg-arb__empty">Nothing here yet.</li>}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default ArchitecturalRoadmapBoard
