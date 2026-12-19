"use client"

import * as React from "react"
import "./floating-intro-bubble.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface FloatingIntroBubbleProps {
  /** Chip that pops in beside the bubble, e.g. "Hello!". */
  greeting?: string
  /** Lower-third caption over the media. */
  caption?: string
  /** Video, image or anything else. Falls back to initials when omitted. */
  media?: React.ReactNode
  /** Used for the fallback and the accessible label. */
  name?: string
  corner?: "bottom-right" | "bottom-left"
  /** Milliseconds before it appears. Defaults to 1200. */
  delayMs?: number
  dismissible?: boolean
  /** Fires when the bubble itself is activated. */
  onOpen?: () => void
  /** Hide below this viewport width. Defaults to 720. */
  hideBelow?: number
  className?: string
}

const initialsOf = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")

export function FloatingIntroBubble({
  greeting = "Hello!",
  caption,
  media,
  name = "Intro",
  corner = "bottom-right",
  delayMs = 1200,
  dismissible = true,
  onOpen,
  hideBelow = 720,
  className = "",
}: FloatingIntroBubbleProps) {
  const reduced = Boolean(useReducedMotion())
  const [shown, setShown] = React.useState(false)
  const [dismissed, setDismissed] = React.useState(false)

  // Mount-delayed rather than rendered hidden, so it costs nothing until due.
  React.useEffect(() => {
    const t = window.setTimeout(() => setShown(true), delayMs)
    return () => window.clearTimeout(t)
  }, [delayMs])

  const open = shown && !dismissed

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="bubble"
          className={`rg-fib ${className}`.trim()}
          data-corner={corner}
          style={{ ["--fib-hide" as string]: `${hideBelow}px` }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.9 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
          transition={reduced ? { duration: 0.18 } : { type: "spring", stiffness: 320, damping: 26 }}
        >
          {greeting && (
            <motion.span
              key="greeting"
              className="rg-fib__greeting"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 6 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0.18, delay: 0.1 }
                  : { type: "spring", stiffness: 420, damping: 18, delay: 0.42 }
              }
            >
              {greeting}
            </motion.span>
          )}

          <button
            type="button"
            className="rg-fib__frame"
            onClick={onOpen}
            aria-label={onOpen ? `Play intro from ${name}` : name}
          >
            <span className="rg-fib__media">
              {media ?? (
                <span className="rg-fib__fallback" aria-hidden>
                  {initialsOf(name)}
                </span>
              )}
            </span>

            {onOpen && (
              <span className="rg-fib__play" aria-hidden>
                <svg viewBox="0 0 16 16" width="12" height="12">
                  <path d="M5 3.5v9l8-4.5-8-4.5Z" fill="currentColor" />
                </svg>
              </span>
            )}

            {caption && <span className="rg-fib__caption">{caption}</span>}
          </button>

          {dismissible && (
            <button
              type="button"
              className="rg-fib__x"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss intro"
            >
              <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default FloatingIntroBubble
