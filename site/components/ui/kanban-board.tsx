"use client"

import * as React from "react"
import "./kanban-board.css"
import { motion, useReducedMotion } from "motion/react"

export interface KanbanColumnDef {
  id: string
  title: string
  wipLimit?: number
}

export interface KanbanCardItem {
  id: string
  columnId: string
  swimlane: string
  title: string
  points: number
}

export interface KanbanBoardProps {
  columns: KanbanColumnDef[]
  cards: KanbanCardItem[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const CARD_SPRING = { type: "spring" as const, duration: 0.26, bounce: 0.14 }

export function KanbanBoard({
  columns,
  cards: initialCards,
  className = "",
}: KanbanBoardProps) {
  const reduce = useReducedMotion()
  const [cards, setCards] = React.useState<KanbanCardItem[]>(initialCards)
  const [swimlane, setSwimlane] = React.useState("All")
  const [dragCardId, setDragCardId] = React.useState<string | null>(null)

  const swimlanes = React.useMemo(
    () => ["All", ...Array.from(new Set(initialCards.map((c) => c.swimlane)))],
    [initialCards],
  )

  const moveCard = (cardId: string, targetColId: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, columnId: targetColId } : c)),
    )
    setDragCardId(null)
  }

  const nudgeCard = (cardId: string, currentColId: string, dir: -1 | 1) => {
    const curIdx = columns.findIndex((c) => c.id === currentColId)
    const next = columns[curIdx + dir]
    if (next) moveCard(cardId, next.id)
  }

  return (
    <div className={`rg-knb ${className}`}>
      <div className="rg-knb__top">
        <span className="rg-knb__heading">Workflow Board</span>
        <div className="rg-knb__lanes" role="tablist" aria-label="Swimlane filter">
          {swimlanes.map((lane) => (
            <button
              key={lane}
              type="button"
              role="tab"
              aria-selected={swimlane === lane}
              className="rg-knb__lane-btn"
              data-on={swimlane === lane ? "on" : undefined}
              onClick={() => setSwimlane(lane)}
            >
              {lane}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-knb__cols" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((col, colIdx) => {
          const colCards = cards.filter(
            (c) => c.columnId === col.id && (swimlane === "All" || c.swimlane === swimlane),
          )
          const overWip = col.wipLimit !== undefined && colCards.length >= col.wipLimit
          return (
            <div
              key={col.id}
              className="rg-knb__col"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragCardId && moveCard(dragCardId, col.id)}
            >
              <div className="rg-knb__chead">
                <span className="rg-knb__ctitle">{col.title}</span>
                <span className="rg-knb__wip" data-over={overWip ? "on" : undefined}>
                  {col.wipLimit !== undefined ? `${colCards.length}/${col.wipLimit}` : colCards.length}
                </span>
              </div>

              <div className="rg-knb__cards">
                {colCards.map((card) => (
                  <motion.div
                    key={card.id}
                    layout={!reduce}
                    draggable
                    onDragStart={() => setDragCardId(card.id)}
                    className="rg-knb__card"
                    transition={reduce ? INSTANT : CARD_SPRING}
                  >
                    <span className="rg-knb__ctext">{card.title}</span>
                    <div className="rg-knb__cfoot">
                      <span className="rg-knb__meta">{card.swimlane} · {card.points}p</span>
                      <div className="rg-knb__arrows">
                        {colIdx > 0 && (
                          <button
                            type="button"
                            className="rg-knb__mv"
                            onClick={() => nudgeCard(card.id, col.id, -1)}
                            aria-label="Move card left"
                          >
                            ‹
                          </button>
                        )}
                        {colIdx < columns.length - 1 && (
                          <button
                            type="button"
                            className="rg-knb__mv"
                            onClick={() => nudgeCard(card.id, col.id, 1)}
                            aria-label="Move card right"
                          >
                            ›
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
