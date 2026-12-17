"use client"

import * as React from "react"
import "./animated-terminal.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TerminalLine {
  text: string
  tone?: "muted" | "accent" | "success" | "info"
}

export interface AnimatedTerminalProps {
  /** Shell command to type out character by character. */
  command?: string
  /** Shell prompt prefix before command. */
  prompt?: string
  /** Terminal window header title. */
  title?: string
  /** Stepped output lines revealed sequentially after command finishes typing. */
  lines?: TerminalLine[]
  /** Milliseconds per typed character. Defaults to 32. */
  typeSpeedMs?: number
  /** Milliseconds between output lines. Defaults to 240. */
  lineDelayMs?: number
  /** Show copy and replay utility controls in titlebar. */
  showControls?: boolean
  className?: string
}

const DEFAULT_LINES: TerminalLine[] = [
  { text: "✔ Checking registry manifest...", tone: "muted" },
  { text: "✔ Fetching animated-node-beam.tsx + .css", tone: "info" },
  { text: "✔ Installing peer dependency: motion@15", tone: "muted" },
  { text: "Done. Component ready in components/ui.", tone: "success" },
]

const SWAP = { type: "spring", duration: 0.36, bounce: 0.14 } as const
const LINE_SPRING = { type: "spring", stiffness: 400, damping: 30, mass: 0.7 } as const
const INSTANT = { duration: 0 } as const

/**
 * Animated Terminal — Obsidian CLI showcase that types commands char-by-char,
 * streams stepped output lines with blur-to-focus motion, and supports copy & replay.
 */
export function AnimatedTerminal({
  command = "npx shadcn@latest add @garnet/animated-beam",
  prompt = "~",
  title = "garnet-cli — zsh",
  lines = DEFAULT_LINES,
  typeSpeedMs = 30,
  lineDelayMs = 240,
  showControls = true,
  className = "",
}: AnimatedTerminalProps) {
  const reduced = Boolean(useReducedMotion())
  const [runId, setRunId] = React.useState(0)
  const [typedCount, setTypedCount] = React.useState(reduced ? command.length : 0)
  const [visibleLines, setVisibleLines] = React.useState(reduced ? lines.length : 0)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (reduced) {
      setTypedCount(command.length)
      setVisibleLines(lines.length)
      return
    }

    setTypedCount(0)
    setVisibleLines(0)

    let cancelled = false
    const timers: number[] = []

    const stepType = (index: number) => {
      if (cancelled) return
      if (index <= command.length) {
        setTypedCount(index)
        timers.push(window.setTimeout(() => stepType(index + 1), typeSpeedMs))
      } else {
        lines.forEach((_, i) => {
          timers.push(
            window.setTimeout(() => {
              if (!cancelled) setVisibleLines(i + 1)
            }, lineDelayMs * (i + 1)),
          )
        })
      }
    }

    timers.push(window.setTimeout(() => stepType(1), 160))

    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [command, lines, lineDelayMs, reduced, runId, typeSpeedMs])

  const replay = () => setRunId((n) => n + 1)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const doneTyping = typedCount >= command.length
  const doneAll = doneTyping && visibleLines >= lines.length

  return (
    <div
      className={`rg-trm ${className}`.trim()}
      tabIndex={0}
      aria-label={`Terminal example: ${command}`}
      onKeyDown={(e) => {
        if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey) {
          e.preventDefault()
          replay()
        }
      }}
    >
      <div className="rg-trm__bar">
        <div className="rg-trm__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="rg-trm__title">{title}</span>
        {showControls ? (
          <div className="rg-trm__actions">
            <button
              type="button"
              className="rg-trm__btn"
              onClick={handleCopy}
              aria-label="Copy command"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? "ok" : "cp"}
                  initial={reduced ? undefined : { opacity: 0, filter: "blur(3px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={reduced ? undefined : { opacity: 0, filter: "blur(3px)" }}
                  transition={reduced ? INSTANT : SWAP}
                >
                  {copied ? "Copied" : "Copy"}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              type="button"
              className="rg-trm__btn"
              onClick={replay}
              aria-label="Replay terminal"
              title="Replay (R)"
            >
              Replay
            </button>
          </div>
        ) : null}
      </div>

      <div className="rg-trm__body">
        <div className="rg-trm__cmd-row">
          <span className="rg-trm__prompt" aria-hidden="true">
            {prompt} $
          </span>
          <code className="rg-trm__cmd">
            {command.slice(0, typedCount)}
            {!reduced && !doneAll ? <span className="rg-trm__cursor" aria-hidden="true" /> : null}
          </code>
        </div>

        <div className="rg-trm__lines" aria-live="polite">
          {lines.slice(0, visibleLines).map((line, i) => (
            <motion.div
              key={`${runId}-${i}`}
              className="rg-trm__line"
              data-tone={line.tone ?? "muted"}
              initial={reduced ? undefined : { opacity: 0, y: 5, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={reduced ? INSTANT : LINE_SPRING}
            >
              {line.text}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AnimatedTerminal
