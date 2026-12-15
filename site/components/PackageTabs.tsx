"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BunLogo, NpmLogo, PnpmLogo, YarnLogo } from "@/components/BrandIcons"

const MANAGERS = [
  { id: "npm", run: "npx", color: "#CB3837", Logo: NpmLogo },
  { id: "pnpm", run: "pnpm dlx", color: "#F9AD00", Logo: PnpmLogo },
  { id: "yarn", run: "yarn dlx", color: "#38BDF8", Logo: YarnLogo },
  { id: "bun", run: "bunx --bun", color: "#FF9557", Logo: BunLogo },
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
      <div className="pm__tabs" role="tablist" aria-label="Package manager">
        {MANAGERS.map((m, i) => {
          const on = i === active
          const Logo = m.Logo
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={on}
              className="pm__tab"
              onClick={() => setActive(i)}
            >
              {on && (
                <motion.span
                  layoutId="pm-pill"
                  className="pm__pill"
                  transition={
                    reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                  }
                />
              )}
              <span className="pm__tab-in">
                <span className="pm__ico" style={on ? { color: m.color } : undefined}>
                  <Logo />
                </span>
                <span>{m.id}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="pm__box">
        <pre className="pm__cmd"><code>{command}</code></pre>
        <button
          type="button"
          className="pm__copy-ico"
          data-done={copied}
          onClick={copy}
          aria-label={copied ? "Copied install command" : "Copy install command"}
          title={copied ? "Copied" : "Copy command"}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.svg
                key="done"
                viewBox="0 0 18 18"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                initial={reduce ? false : { scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.65 }}
                transition={{ duration: reduce ? 0 : 0.14 }}
              >
                <path d="M3.8 9.5 7.2 13 14.2 5" />
              </motion.svg>
            ) : (
              <motion.svg
                key="copy"
                viewBox="0 0 18 18"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                initial={reduce ? false : { scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: reduce ? 0 : 0.14 }}
              >
                <rect x="6" y="6" width="9" height="9" rx="1.8" />
                <path d="M3.8 11.5H3.4A1.4 1.4 0 0 1 2 10.1V3.4A1.4 1.4 0 0 1 3.4 2h6.7a1.4 1.4 0 0 1 1.4 1.4v.4" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>
      </div>
    </div>
  )
}
