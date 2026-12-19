"use client"

import * as React from "react"
import "./scroll-text-reveal.css"
import { motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

export interface ScrollTextRevealProps {
  /** Narrative sentence whose words scrub from muted 20% to crisp 100% opacity. */
  text?: string
  /** Optional eyebrow label pinned inside the sticky frame. */
  eyebrow?: string
  /** Viewport height in pixels inside the container. Defaults to 190. */
  height?: number
  /** Scrub against page scroll instead of inner container scroll. Defaults to false. */
  useWindowScroll?: boolean
  /**
   * Pin the paragraph to the viewport while the page scrolls through it.
   * Needs useWindowScroll — there is nothing to pin against otherwise.
   */
  sticky?: boolean
  /** How much page scroll the pinned scrub takes. Defaults to "180vh". */
  scrubLength?: number | string
  /** Distance from the top of the viewport while pinned, in px. Defaults to 96. */
  stickyTop?: number
  /**
   * What scrubs in one at a time. "word" is the default and the right choice
   * for prose; "char" gives the slower, more deliberate editorial reveal, at
   * the cost of one element per character — keep the text short for it.
   */
  granularity?: "word" | "char"
  className?: string
}

interface RevealWordProps {
  word: string
  index: number
  total: number
  progress: MotionValue<number>
  reduced: boolean
  /** Characters are laid out without a trailing space; words keep theirs. */
  spaced?: boolean
}

function RevealWord({ word, index, total, progress, reduced, spaced = true }: RevealWordProps) {
  const start = (index / total) * 0.85
  const end = Math.min(1, start + 1 / Math.max(4, total * 0.55))
  const opacity = useTransform(progress, [start, end], [0.2, 1])

  if (reduced) {
    return (
      <span className="rg-str__word rg-str__word--reduced">{spaced ? `${word} ` : word}</span>
    )
  }

  return (
    <motion.span className="rg-str__word" style={{ opacity }}>
      {spaced ? <>{word}{" "}</> : word}
    </motion.span>
  )
}

/**
 * Scroll Text Reveal — Sequentially scrubs a paragraph from muted 20%
 * opacity to crisp 100% --fg as scroll progresses, one word at a time or,
 * with granularity="char", one character at a time.
 */
export function ScrollTextReveal({
  text = "Garnet primitives distill interface motion into pure CSS variables and tactile springs, so every interaction feels deliberate from first mount.",
  eyebrow = "Scroll to reveal",
  height = 190,
  useWindowScroll = false,
  sticky = false,
  scrubLength = "180vh",
  stickyTop = 96,
  granularity = "word",
  className = "",
}: ScrollTextRevealProps) {
  const reduced = Boolean(useReducedMotion())
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const progress = useMotionValue(0.18)
  const [pct, setPct] = React.useState(18)

  // A space is kept as its own token in char mode so the line still wraps.
  const words = React.useMemo(
    () => (granularity === "char" ? Array.from(text.trim()) : text.trim().split(/\s+/)),
    [text, granularity],
  )
  const barScale = useTransform(progress, [0, 1], [0.06, 1])

  const syncScroll = React.useCallback(() => {
    if (useWindowScroll) {
      const el = scrollRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const raw = (vh * 0.8 - rect.top) / (vh * 0.65 + rect.height)
      const clamped = Math.max(0, Math.min(1, raw))
      progress.set(clamped)
      setPct(Math.round(clamped * 100))
      return
    }

    const el = scrollRef.current
    if (!el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    const raw = el.scrollTop / max
    const clamped = Math.max(0.12, Math.min(1, 0.12 + raw * 0.88))
    progress.set(clamped)
    setPct(Math.round(raw * 100))
  }, [progress, useWindowScroll])

  React.useEffect(() => {
    if (!useWindowScroll) return
    syncScroll()
    window.addEventListener("scroll", syncScroll, { passive: true })
    return () => window.removeEventListener("scroll", syncScroll)
  }, [syncScroll, useWindowScroll])

  const scrubToEnd = () => {
    const el = scrollRef.current
    if (!el) return
    const atEnd = el.scrollTop >= el.scrollHeight - el.clientHeight - 8
    el.scrollTo({ top: atEnd ? 0 : el.scrollHeight, behavior: reduced ? "auto" : "smooth" })
  }

  // Pinning only means anything when the scrub is driven by the page.
  const pinned = sticky && useWindowScroll

  return (
    <div
      className={`rg-str ${className}`.trim()}
      data-sticky={pinned ? "on" : undefined}
      data-granularity={granularity === "char" ? "char" : undefined}
      style={
        pinned
          ? ({
              ["--str-scrub" as string]:
                typeof scrubLength === "number" ? `${scrubLength}px` : scrubLength,
              ["--str-top" as string]: `${stickyTop}px`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="rg-str__head">
        <span className="rg-str__eyebrow">{eyebrow}</span>
        <div className="rg-str__right">
          <span className="rg-str__pct">{pct}%</span>
          {!useWindowScroll ? (
            <button type="button" className="rg-str__jump" onClick={scrubToEnd}>
              {pct >= 90 ? "Top ↑" : "Scrub ↓"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="rg-str__track" aria-hidden="true">
        <motion.div className="rg-str__fill" style={{ scaleX: reduced ? 1 : barScale }} />
      </div>

      <div
        ref={scrollRef}
        className="rg-str__viewport"
        style={useWindowScroll ? undefined : { height }}
        onScroll={useWindowScroll ? undefined : syncScroll}
      >
        <div className={useWindowScroll ? "rg-str__flow" : "rg-str__spacer"}>
          <p className="rg-str__prose">
            {words.map((word, idx) => (
              <RevealWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={words.length}
                progress={progress}
                reduced={reduced}
                spaced={granularity !== "char"}
              />
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

export default ScrollTextReveal
