"use client"

import * as React from "react"
import "./rag-source-inspector.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface RagDocument {
  id: string
  title: string
  sourceLabel: string
  href: string
  score: number
  chunkId: string
  excerpt: string
}

export interface RagSourceInspectorProps {
  documents: RagDocument[]
  defaultActiveId?: string
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }

export function RagSourceInspector({
  documents,
  defaultActiveId,
  className = "",
}: RagSourceInspectorProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [activeId, setActiveId] = React.useState(defaultActiveId ?? documents[0]?.id ?? "")

  const activeDoc = React.useMemo(
    () => documents.find((d) => d.id === activeId) ?? documents[0],
    [documents, activeId],
  )

  if (!activeDoc) return null

  return (
    <div className={`rg-rsi ${className}`}>
      <div className="rg-rsi__rail" role="tablist" aria-label="Retrieved sources">
        <div className="rg-rsi__rail-head">
          <span>Retrieved ({documents.length})</span>
          <span>Score</span>
        </div>
        {documents.map((doc) => {
          const active = doc.id === activeDoc.id
          const high = doc.score >= 0.85
          return (
            <button
              key={doc.id}
              type="button"
              role="tab"
              aria-selected={active}
              className="rg-rsi__doc"
              data-active={active ? "on" : undefined}
              onClick={() => setActiveId(doc.id)}
            >
              {active && (
                <motion.span
                  layoutId={`rg-rsi-hi-${scopeId}`}
                  className="rg-rsi__doc-bg"
                  transition={reduce ? INSTANT : TRACK}
                  aria-hidden="true"
                />
              )}
              <span className="rg-rsi__doc-info">
                <span className="rg-rsi__doc-title">{doc.title}</span>
                <span className="rg-rsi__doc-src">{doc.sourceLabel}</span>
              </span>
              <span className="rg-rsi__score" data-high={high ? "on" : undefined}>
                {doc.score.toFixed(2)}
              </span>
            </button>
          )
        })}
      </div>

      <div className="rg-rsi__preview" role="tabpanel">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={activeDoc.id}
            className="rg-rsi__pane"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            <div className="rg-rsi__phead">
              <span className="rg-rsi__chunk">{activeDoc.chunkId}</span>
              <span className="rg-rsi__match">
                {Math.round(activeDoc.score * 100)}% relevance
              </span>
            </div>

            <blockquote className="rg-rsi__excerpt">“{activeDoc.excerpt}”</blockquote>

            <a
              className="rg-rsi__link"
              href={activeDoc.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open source</span>
              <span className="rg-rsi__arrow" aria-hidden="true">↗</span>
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default RagSourceInspector
