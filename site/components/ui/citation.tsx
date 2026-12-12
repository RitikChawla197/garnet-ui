"use client"

import * as React from "react"
import { createPortal } from "react-dom"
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

const CARD_WIDTH = 288
const VIEWPORT_PAD = 12

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

interface PopoverPos {
  left: number
  top: number
  below: boolean
  arrowOffset: number
}

function Chip({ index, source }: { index: number; source?: CitationSource }) {
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [pos, setPos] = React.useState<PopoverPos>({
    left: 0,
    top: 0,
    below: false,
    arrowOffset: 0,
  })
  const reduce = useReducedMotion()
  const anchorRef = React.useRef<HTMLButtonElement>(null)
  const closeTimer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => {
    setMounted(true)
    return () => window.clearTimeout(closeTimer.current)
  }, [])

  const measure = React.useCallback(() => {
    const el = anchorRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const halfW = CARD_WIDTH / 2
    const chipCenter = rect.left + rect.width / 2
    const minCenter = VIEWPORT_PAD + halfW
    const maxCenter = window.innerWidth - VIEWPORT_PAD - halfW
    const clampedCenter = Math.max(minCenter, Math.min(maxCenter, chipCenter))
    const below = rect.top < 170

    setPos({
      left: clampedCenter,
      top: below ? rect.bottom + 11 : rect.top - 11,
      below,
      arrowOffset: chipCenter - clampedCenter,
    })
  }, [])

  const show = () => {
    window.clearTimeout(closeTimer.current)
    measure()
    setOpen(true)
  }

  const hide = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }

  React.useEffect(() => {
    if (!open) return
    const update = () => measure()
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
    }
  }, [open, measure])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") setOpen(false)
  }

  if (!source) return <sup className="rg-cite__chip">[{index}]</sup>

  return (
    <span
      className="rg-cite__anchor"
      onMouseEnter={show}
      onMouseLeave={hide}
      onKeyDown={handleKeyDown}
    >
      <motion.button
        ref={anchorRef}
        type="button"
        className="rg-cite__chip"
        onFocus={show}
        onBlur={hide}
        initial={reduce ? false : { opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={reduce ? undefined : { y: -1 }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 500, damping: 28, delay: index * 0.06 }
        }
        aria-describedby={open ? `rg-src-${index}` : undefined}
        aria-expanded={open}
      >
        {index}
      </motion.button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div
                className="rg-cite__portal"
                style={{
                  left: pos.left,
                  top: pos.top,
                  transform: pos.below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
                }}
                onMouseEnter={show}
                onMouseLeave={hide}
                onKeyDown={handleKeyDown}
              >
                <motion.span
                  id={`rg-src-${index}`}
                  role="tooltip"
                  className={`rg-cite__card ${pos.below ? "rg-cite__card--below" : ""}`}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: pos.below ? -6 : 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: pos.below ? -4 : 4, scale: 0.96 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 480, damping: 32, mass: 0.6 }
                  }
                >
                  <span className="rg-cite__card-head">
                    <span className="rg-cite__favicon" aria-hidden>
                      {hostOf(source.url).charAt(0).toUpperCase()}
                    </span>
                    <span className="rg-cite__host">{hostOf(source.url)}</span>
                  </span>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-cite__title rg-cite__link"
                    onFocus={show}
                    onBlur={hide}
                  >
                    <span>{source.title}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                    </svg>
                  </a>
                  {source.snippet && <span className="rg-cite__snippet">{source.snippet}</span>}
                  <span
                    className={`rg-cite__arrow ${pos.below ? "rg-cite__arrow--below" : ""}`}
                    style={{ left: `calc(50% + ${pos.arrowOffset}px)` }}
                    aria-hidden
                  />
                </motion.span>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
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
