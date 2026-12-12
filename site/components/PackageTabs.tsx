"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const MANAGERS = [
  { id: "npm", run: "npx" },
  { id: "pnpm", run: "pnpm dlx" },
  { id: "yarn", run: "yarn dlx" },
  { id: "bun", run: "bunx --bun" },
] as const

export function PackageTabs({ item }: { item: string }) {
  const [active, setActive] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  const reduce = useReducedMotion()
  const command = `${MANAGERS[active].run} shadcn@latest add ${item}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="pm">
      <div className="pm__tabs" role="tablist">
        {MANAGERS.map((m, i) => {
          const on = i === active
          return (
            <button
              key={m.id}
              role="tab"
              aria-selected={on}
              className="pm__tab"
              onClick={() => setActive(i)}
            >
              {on && (
                <motion.span
                  layoutId="pm-pill"
                  className="tab__pill"
                  transition={
                    reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                  }
                />
              )}
              <span className="tab__label">{m.id}</span>
            </button>
          )
        })}
        <button className="pm__copy" data-done={copied} onClick={copy}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "done" : "copy"}
              initial={reduce ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -2 }}
              transition={reduce ? { duration: 0 } : { duration: 0.14 }}
            >
              {copied ? "Copied" : "Copy"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <pre className="pm__cmd"><code>{command}</code></pre>
    </div>
  )
}
