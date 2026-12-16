"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
import { CanvasFullscreenProvider } from "@/components/PreviewContext"
import { Tooltip } from "@/components/ui/tooltip"
import { highlightCode } from "@/lib/highlight"

type TabMode = "preview" | "tsx" | "jsx" | "css"

export function PreviewCanvas({
  slug,
  command,
  tsxSource,
  jsxSource,
  cssSource,
}: {
  slug: string
  command: string
  tsxSource?: string
  jsxSource?: string
  cssSource?: string
}) {
  const [tab, setTab] = React.useState<TabMode>("preview")
  const [tabSwitched, setTabSwitched] = React.useState(false)
  const [full, setFull] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [key, setKey] = React.useState(0)
  const reduce = useReducedMotion()

  const activeCode =
    tab === "tsx" ? tsxSource : tab === "jsx" ? jsxSource : tab === "css" ? cssSource : undefined
  const highlighted = React.useMemo(
    () => (activeCode ? highlightCode(activeCode, tab) : null),
    [activeCode, tab],
  )

  const tabs: Array<{ id: TabMode; label: string }> = [
    { id: "preview", label: "Preview" },
    ...(tsxSource ? [{ id: "tsx" as const, label: "TSX" }] : []),
    ...(jsxSource ? [{ id: "jsx" as const, label: "JSX" }] : []),
    ...(cssSource ? [{ id: "css" as const, label: "CSS" }] : []),
  ]

  const copy = async () => {
    const payload = activeCode ?? command
    try {
      await navigator.clipboard.writeText(payload)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  React.useEffect(() => {
    if (!full) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false)
    }
    window.addEventListener("keydown", onKey)
    const htmlEl = document.documentElement
    const prevHtmlOverflow = htmlEl.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevBodyPadding = document.body.style.paddingRight
    const scrollbarWidth = window.innerWidth - htmlEl.clientWidth
    htmlEl.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }
    return () => {
      window.removeEventListener("keydown", onKey)
      htmlEl.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      document.body.style.paddingRight = prevBodyPadding
    }
  }, [full])

  return (
    <div className={`canvas ${full ? "canvas--full" : ""}`}>
      <div className="canvas__bar">
        <div className="canvas__tabs" role="tablist" aria-label="Component view">
          {tabs.map((t) => {
            const on = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                className="canvas__tab"
                onClick={() => {
                  setTabSwitched(true)
                  setTab(t.id)
                }}
              >
                {on && (
                  <motion.span
                    layoutId="canvas-pill"
                    className="tab__pill"
                    transition={
                      reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                    }
                  />
                )}
                <span className="tab__label">{t.label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="canvas__btn canvas__btn--primary"
          onClick={copy}
          data-done={copied}
          title={activeCode ? `Copy ${tab.toUpperCase()} source` : "Copy install command"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "done" : tab}
              className="canvas__btn-in"
              initial={reduce ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              {copied ? (
                <svg viewBox="0 0 16 16" width="12.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3.2 8.4 6.4 11.6 12.8 4.4" />
                </svg>
              ) : activeCode ? (
                <svg viewBox="0 0 16 16" width="12.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="5.2" y="5.2" width="8.3" height="8.3" rx="1.8" />
                  <path d="M3.2 10.6c-.4 0-.7-.3-.7-.7V3.4c0-.5.4-.9.9-.9h6.5c.4 0 .7.3.7.7" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="12.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3.2 5 6.4 8l-3.2 3M7.8 11h5" />
                </svg>
              )}
              <span>{copied ? "Copied" : activeCode ? `Copy ${tab.toUpperCase()}` : "Install"}</span>
            </motion.span>
          </AnimatePresence>
        </button>

        {tab === "preview" && (
          <button
            type="button"
            className="canvas__btn"
            onClick={() => setKey((k) => k + 1)}
            title="Replay preview"
          >
            <motion.svg
              key={key}
              viewBox="0 0 16 16"
              width="12.5"
              height="12.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              initial={reduce || key === 0 ? false : { rotate: -180 }}
              animate={{ rotate: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 22 }}
            >
              <path d="M13 8a5 5 0 1 1-1.35-3.42" />
              <path d="M13 2.8v2.6h-2.6" />
            </motion.svg>
            <span>Replay</span>
          </button>
        )}

        <Tooltip content={full ? "Exit full screen" : "Full screen"} shortcut={full ? "Esc" : undefined}>
          <button
            type="button"
            className="canvas__icon-btn"
            onClick={() => setFull((v) => !v)}
            aria-label={full ? "Exit full screen" : "Full screen"}
            aria-pressed={full}
          >
            <AnimatePresence mode="wait" initial={false}>
              {full ? (
                <motion.svg
                  key="min"
                  viewBox="0 0 18 18"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  initial={reduce ? false : { opacity: 0, scale: 0.78 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.14 }}
                >
                  <path d="M3 6.5h2.5a1 1 0 0 0 1-1V3" />
                  <path d="M15 6.5h-2.5a1 1 0 0 1-1-1V3" />
                  <path d="M11.5 15v-2.5a1 1 0 0 1 1-1H15" />
                  <path d="M6.5 15v-2.5a1 1 0 0 0-1-1H3" />
                </motion.svg>
              ) : (
                <motion.svg
                  key="max"
                  viewBox="0 0 18 18"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  initial={reduce ? false : { opacity: 0, scale: 0.78 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.14 }}
                >
                  <path d="M6.5 3H4a1 1 0 0 0-1 1v2.5" />
                  <path d="M11.5 3H14a1 1 0 0 1 1 1v2.5" />
                  <path d="M15 11.5V14a1 1 0 0 1-1 1h-2.5" />
                  <path d="M3 11.5V14a1 1 0 0 0 1 1h2.5" />
                </motion.svg>
              )}
            </AnimatePresence>
          </button>
        </Tooltip>
      </div>

      <AnimatePresence mode="wait">
        {tab === "preview" ? (
          <motion.div
            key="preview"
            className="canvas__stage"
            initial={reduce || !tabSwitched ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18 }}
          >
            <motion.div
              className="canvas__inner"
              key={key}
              initial={reduce || key === 0 ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <CanvasFullscreenProvider full={full}>
                <DemoSlot slug={slug} />
              </CanvasFullscreenProvider>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key={tab}
            className="canvas__source"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <pre>
              <code>{highlighted}</code>
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
