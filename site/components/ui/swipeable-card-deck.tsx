"use client"

import * as React from "react"
import "./swipeable-card-deck.css"
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react"

export interface DeckCardItem {
  id: string
  tag?: string
  title: string
  detail: string
}

export interface SwipeableCardDeckProps {
  cards: DeckCardItem[]
  onDecision?: (card: DeckCardItem, direction: "keep" | "skip") => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const DECK_SPRING = { type: "spring", stiffness: 360, damping: 28, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Swipeable Card Deck — Spring-stacked triage cards supporting horizontal drag
 * fling, keyboard ArrowLeft/ArrowRight actions, and single-click undo.
 */
export function SwipeableCardDeck({
  cards,
  onDecision,
  className = "",
}: SwipeableCardDeckProps) {
  const reduced = Boolean(useReducedMotion())
  const [index, setIndex] = React.useState(0)
  const [exitDir, setExitDir] = React.useState<"keep" | "skip">("keep")
  const [history, setHistory] = React.useState<{ idx: number; dir: "keep" | "skip" }[]>([])

  const remaining = cards.slice(index, index + 3)
  const topCard = cards[index]

  const decide = (dir: "keep" | "skip") => {
    if (!topCard) return
    setExitDir(dir)
    onDecision?.(topCard, dir)
    setHistory((h) => [...h, { idx: index, dir }])
    setIndex((i) => Math.min(cards.length, i + 1))
  }

  const undo = () => {
    if (!history.length) return
    const last = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setIndex(last.idx)
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 70 || info.velocity.x > 360) {
      decide("keep")
    } else if (info.offset.x < -70 || info.velocity.x < -360) {
      decide("skip")
    }
  }

  return (
    <div
      className={`rg-scd ${className}`.trim()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault()
          decide("skip")
        } else if (e.key === "ArrowRight") {
          e.preventDefault()
          decide("keep")
        }
      }}
    >
      <div className="rg-scd__stage">
        <AnimatePresence mode="popLayout" initial={false}>
          {remaining.length ? (
            remaining.map((card, pos) => {
              const isTop = pos === 0
              return (
                <motion.article
                  key={card.id}
                  className="rg-scd__card"
                  data-top={isTop ? "on" : undefined}
                  style={{ zIndex: 10 - pos }}
                  drag={isTop && !reduced ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.65}
                  onDragEnd={isTop ? handleDragEnd : undefined}
                  whileDrag={reduced ? undefined : { rotate: 2, scale: 1.02 }}
                  initial={
                    reduced
                      ? false
                      : { scale: 1 - pos * 0.045, y: pos * 8, opacity: 1 - pos * 0.14 }
                  }
                  animate={{
                    scale: 1 - pos * 0.045,
                    y: pos * 8,
                    opacity: 1 - pos * 0.14,
                    x: 0,
                  }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : {
                          x: exitDir === "keep" ? 220 : -220,
                          rotate: exitDir === "keep" ? 10 : -10,
                          opacity: 0,
                        }
                  }
                  transition={reduced ? INSTANT : DECK_SPRING}
                  tabIndex={isTop ? 0 : -1}
                  aria-label={isTop ? `${card.title}. Swipe or press Left/Right arrow.` : undefined}
                >
                  <div className="rg-scd__head">
                    {card.tag ? <span className="rg-scd__tag">{card.tag}</span> : null}
                    <span className="rg-scd__count">
                      {index + pos + 1} / {cards.length}
                    </span>
                  </div>
                  <h3 className="rg-scd__title">{card.title}</h3>
                  <p className="rg-scd__detail">{card.detail}</p>
                </motion.article>
              )
            })
          ) : (
            <motion.div
              key="empty"
              className="rg-scd__empty"
              initial={reduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduced ? INSTANT : DECK_SPRING}
            >
              <span>Deck cleared</span>
              <button type="button" className="rg-scd__reset" onClick={() => { setIndex(0); setHistory([]) }}>
                Reset deck
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="rg-scd__controls">
        <motion.button
          type="button"
          className="rg-scd__btn rg-scd__btn--skip"
          disabled={!topCard}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={PRESS_SPRING}
          onClick={() => decide("skip")}
        >
          Skip
        </motion.button>
        <motion.button
          type="button"
          className="rg-scd__btn rg-scd__btn--undo"
          disabled={!history.length}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={PRESS_SPRING}
          onClick={undo}
        >
          Undo
        </motion.button>
        <motion.button
          type="button"
          className="rg-scd__btn rg-scd__btn--keep"
          disabled={!topCard}
          whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={PRESS_SPRING}
          onClick={() => decide("keep")}
        >
          Keep
        </motion.button>
      </div>
    </div>
  )
}

export default SwipeableCardDeck
