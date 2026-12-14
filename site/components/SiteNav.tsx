"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { GarnetLogo } from "@/components/GarnetLogo"
import { AccentPicker } from "@/components/AccentPicker"
import { CommandMenu } from "@/components/CommandMenu"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Tooltip } from "@/components/ui/tooltip"
import { GITHUB } from "@/content/catalogue"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/components", label: "Components" },
]

export function SiteNav() {
  const path = usePathname()
  const reduce = useReducedMotion()
  const [stars, setStars] = React.useState<number | null>(null)
  const linksRef = React.useRef<HTMLElement>(null)
  const linkRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({})
  const [pill, setPill] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const hasMeasuredRef = React.useRef(false)
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href))
  const activeHref = LINKS.find((l) => isActive(l.href))?.href ?? null

  const measurePill = React.useCallback(() => {
    if (!activeHref) {
      setPill(null)
      return
    }
    const el = linkRefs.current[activeHref]
    if (!el) return
    setPill({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
    })
  }, [activeHref])

  React.useLayoutEffect(() => {
    measurePill()
    hasMeasuredRef.current = true
  }, [measurePill])

  React.useEffect(() => {
    const nav = linksRef.current
    if (!nav || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => measurePill())
    ro.observe(nav)
    return () => ro.disconnect()
  }, [measurePill])

  React.useEffect(() => {
    let active = true
    fetch(`https://api.github.com/repos/${GITHUB}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.stargazers_count === "number" && data.stargazers_count > 0) {
          setStars(data.stargazers_count)
        }
      })
      .catch(() => {
        /* ignore offline or rate-limited GitHub checks */
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <motion.header
      className="snav"
      initial={{ y: -22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="snav__in">
        <Link href="/" className="snav__brand">
          <GarnetLogo size={22} shine="hover" />
          <span>Garnet UI</span>
        </Link>

        <nav
          ref={linksRef}
          className="snav__links"
          aria-label="Main"
          data-pill-ready={pill ? "true" : undefined}
        >
          {pill && (
            <motion.span
              aria-hidden="true"
              className="snav__pill"
              initial={false}
              animate={{ x: pill.x, width: pill.w }}
              style={{ top: pill.y, height: pill.h }}
              transition={
                reduce || !hasMeasuredRef.current
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 34 }
              }
            />
          )}
          {LINKS.map((l) => {
            const on = isActive(l.href)
            return (
              <Link
                key={l.href}
                ref={(node) => {
                  linkRefs.current[l.href] = node
                }}
                href={l.href}
                className="snav__link"
                aria-current={on ? "page" : undefined}
              >
                <span className="snav__label">{l.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="snav__actions">
          <Tooltip content="View on GitHub" side="bottom">
            <motion.a
              className="snav__gh"
              href={`https://github.com/${GITHUB}`}
              target="_blank"
              rel="noreferrer"
              whileHover={reduce ? undefined : "hover"}
            >
              <motion.svg
                viewBox="0 0 16 16"
                width="15"
                height="15"
                fill="currentColor"
                aria-hidden
                variants={{ hover: { scale: 1.12, rotate: -8 } }}
                transition={{ type: "spring", stiffness: 450, damping: 22 }}
              >
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </motion.svg>
              <span>{stars !== null ? stars.toLocaleString() : "GitHub"}</span>
            </motion.a>
          </Tooltip>
        </div>

        <div className="snav__controls">
          <AccentPicker />
          <span className="snav__sep" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </div>
      <CommandMenu />
    </motion.header>
  )
}
