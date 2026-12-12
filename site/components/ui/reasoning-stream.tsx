"use client"

import * as React from "react"
import "./reasoning-stream.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ReasoningStreamProps {
  /** The reasoning text to stream in, word by word. */
  text: string
  /** Milliseconds between words. Default 34. */
  speed?: number
  /** Start streaming as soon as it mounts. Default true. */
  autoStart?: boolean
  /** Collapse to a summary line once streaming finishes. Default true. */
  collapseOnFinish?: boolean
  /** Optional duration in seconds shown when `autoStart` is false. */
  durationSec?: number
  label?: string
  className?: string
}

export function ReasoningStream({
  text,
  speed = 34,
  autoStart = true,
  collapseOnFinish = true,
  durationSec,
  label = "Thinking",
  className = "",
}: ReasoningStreamProps) {
  const words = React.useMemo(() => text.split(/(\s+)/).filter(Boolean), [text])
  const reduce = useReducedMotion()

  const [shown, setShown] = React.useState(autoStart ? 0 : words.length)
  const [streaming, setStreaming] = React.useState(autoStart)
  const [open, setOpen] = React.useState(true)
  const [seconds, setSeconds] = React.useState(durationSec ?? 0)

  React.useEffect(() => {
    if (!streaming) return
    if (reduce) {
      setShown(words.length)
      setStreaming(false)
      setSeconds(durationSec ?? (words.length * speed) / 1000)
      return
    }
    if (shown >= words.length) {
      setStreaming(false)
      if (collapseOnFinish) setOpen(false)
      return
    }
    const id = window.setTimeout(
      () => setShown((n) => n + 1),
      words[shown]?.trim() ? speed : speed / 3,
    )
    return () => window.clearTimeout(id)
  }, [streaming, shown, words, speed, reduce, collapseOnFinish, durationSec])

  React.useEffect(() => {
    if (!streaming || reduce) return
    const started = performance.now()
    const id = window.setInterval(() => setSeconds((performance.now() - started) / 1000), 100)
    return () => window.clearInterval(id)
  }, [streaming, reduce])

  const replay = () => {
    setShown(0)
    setOpen(true)
    setSeconds(0)
    setStreaming(true)
  }

  const finishedLabel = seconds > 0 ? `Thought for ${seconds.toFixed(1)}s` : "Thought"

  return (
    <div className={`rg-reason ${streaming ? "is-streaming" : ""} ${className}`}>
      <div className="rg-reason__head">
        <button
          type="button"
          className="rg-reason__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span className="rg-reason__spark" aria-hidden>
            <motion.svg
              viewBox="0 0 24 24"
              fill="none"
              animate={streaming && !reduce ? { rotate: 360 } : { rotate: 0 }}
              transition={
                streaming && !reduce
                  ? { duration: 2.4, repeat: Infinity, ease: "linear" }
                  : { duration: reduce ? 0 : 0.3 }
              }
            >
              <path
                d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </motion.svg>
          </span>

          <span className={`rg-reason__label ${streaming ? "rg-shimmer" : ""}`}>
            {streaming ? label : finishedLabel}
          </span>

          <motion.span
            className="rg-reason__chev"
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 30 }}
            aria-hidden
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.span>
        </button>

        {!streaming && (
          <button type="button" className="rg-reason__replay" onClick={replay}>
            Replay
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            className="rg-reason__body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { height: { duration: 0.36, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.22 } }
            }
          >
            <p className="rg-reason__text">
              {words.slice(0, shown).map((w, i) =>
                w.trim() ? (
                  <motion.span
                    key={i}
                    initial={reduce ? false : { opacity: 0, filter: "blur(5px)", y: 3 }}
                    animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {w}
                  </motion.span>
                ) : (
                  <span key={i}>{w}</span>
                ),
              )}
              {streaming && <span className="rg-reason__caret" aria-hidden />}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ReasoningStream
