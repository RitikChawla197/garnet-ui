"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { DemoSlot } from "@/components/DemoSlot"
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false)
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [full])

  return (
    <motion.div
      layout
      className={`canvas ${full ? "canvas--full" : ""}`}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
    >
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
                onClick={() => setTab(t.id)}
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

        <button className="canvas__btn canvas__btn--primary" onClick={copy} data-done={copied}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "done" : tab}
              initial={reduce ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              {copied ? "Copied" : activeCode ? `Copy ${tab.toUpperCase()}` : "Install"}
            </motion.span>
          </AnimatePresence>
        </button>

        {tab === "preview" && (
          <button className="canvas__btn" onClick={() => setKey((k) => k + 1)} title="Replay">
            Replay
          </button>
        )}

        <button
          className="canvas__btn"
          onClick={() => setFull((v) => !v)}
          title={full ? "Exit full screen (Esc)" : "Full screen"}
        >
          {full ? "Close" : "Full screen"}
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {tab === "preview" ? (
          <motion.div
            key="preview"
            className="canvas__stage"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18 }}
          >
            <motion.div
              className="canvas__inner"
              key={key}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <DemoSlot slug={slug} />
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
    </motion.div>
  )
}
