"use client"

import * as React from "react"
import "./citation.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface CitationSource {
  title: string
  url: string
  snippet?: string
}

export interface CitedTextProps {
  /** Body text. Use `[1]`, `[2]` markers where citations belong. */
  text: string
  sources: CitationSource[]
  className?: string
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function Chip({ index, source }: { index: number; source?: CitationSource }) {
  const [open, setOpen] = React.useState(false)
  const reduce = useReducedMotion()
  const closeTimer = React.useRef<number | undefined>(undefined)

  const show = () => {
    window.clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hide = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 90)
  }

  React.useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  if (!source) return <sup className="rg-cite__chip">[{index}]</sup>

  return (
    <span className="rg-cite__anchor" onMouseEnter={show} onMouseLeave={hide}>
      <motion.button
        type="button"
        className="rg-cite__chip"
        onFocus={show}
        onBlur={hide}
        whileHover={reduce ? undefined : { y: -1 }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
        aria-describedby={open ? `rg-src-${index}` : undefined}
      >
        {index}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.span
            id={`rg-src-${index}`}
            role="tooltip"
            className="rg-cite__card"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 480, damping: 32, mass: 0.6 }}
          >
            <span className="rg-cite__card-head">
              <span className="rg-cite__favicon" aria-hidden>
                {hostOf(source.url).charAt(0).toUpperCase()}
              </span>
              <span className="rg-cite__host">{hostOf(source.url)}</span>
            </span>
            <span className="rg-cite__title">{source.title}</span>
            {source.snippet && <span className="rg-cite__snippet">{source.snippet}</span>}
            <span className="rg-cite__arrow" aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

export function CitedText({ text, sources, className = "" }: CitedTextProps) {
  const parts = React.useMemo(() => text.split(/(\[\d+\])/g).filter(Boolean), [text])

  return (
    <p className={`rg-cite ${className}`}>
      {parts.map((part, i) => {
        const m = /^\[(\d+)\]$/.exec(part)
        if (!m) return <React.Fragment key={i}>{part}</React.Fragment>
        const n = Number(m[1])
        return <Chip key={i} index={n} source={sources[n - 1]} />
      })}
    </p>
  )
}

export default CitedText
