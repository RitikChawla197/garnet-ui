"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { GarnetLogo } from "@/components/GarnetLogo"
import { AccentPicker } from "@/components/AccentPicker"
import { CommandMenu } from "@/components/CommandMenu"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Tooltip } from "@/components/ui/tooltip"
import { GITHUB } from "@/content/catalogue"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/components", label: "Components" },
  { href: "/templates", label: "Templates" },
]

const NAV_LAYOUT_SPRING = { type: "spring" as const, stiffness: 300, damping: 30 }
const MENU_MORPH_SPRING = { type: "spring" as const, stiffness: 260, damping: 24 }
const MENU_POP_SPRING = { type: "spring" as const, stiffness: 320, damping: 18 }

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

export function SiteNav() {
  const path = usePathname()
  const reduce = useReducedMotion()
  const [stars, setStars] = React.useState<number | null>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const linksRef = React.useRef<HTMLElement>(null)
  const linkRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({})
  const [pill, setPill] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const hasMeasuredRef = React.useRef(false)
  const isCatalog = path === "/components"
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
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  React.useEffect(() => {
    setMenuOpen(false)
  }, [path])

  React.useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    const htmlEl = document.documentElement
    const prevHtmlOverflow = htmlEl.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    htmlEl.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      htmlEl.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [menuOpen])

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

  if (path?.startsWith("/templates/")) return null

  return (
    <motion.header
      className="snav"
      data-scrolled={scrolled ? "true" : undefined}
      data-unpin={isCatalog ? "true" : undefined}
      initial={{ y: -22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="snav__in"
        animate={{ gap: scrolled ? 6 : 10 }}
        transition={reduce ? { duration: 0 } : NAV_LAYOUT_SPRING}
      >
        <Link href="/" className="snav__brand" onClick={() => setMenuOpen(false)}>
          <GarnetLogo size={22} shine="loop" shineInterval={10} />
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
            <a
              className="snav__gh"
              href={`https://github.com/${GITHUB}`}
              target="_blank"
              rel="noreferrer"
            >
              <GithubIcon />
              <span>{stars !== null ? stars.toLocaleString() : "GitHub"}</span>
            </a>
          </Tooltip>
        </div>

        <div className="snav__controls">
          <AccentPicker />
          <span className="snav__sep" aria-hidden="true" />
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="snav__burger"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span className="snav__burger-box" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="snav__burger-line"
                initial={false}
                animate={{
                  rotate: menuOpen ? (i === 0 ? 45 : i === 2 ? -45 : 0) : 0,
                  y: menuOpen ? (i === 0 ? 6 : i === 2 ? -6 : 0) : 0,
                  opacity: menuOpen && i === 1 ? 0 : 1,
                }}
                transition={reduce ? { duration: 0 } : MENU_MORPH_SPRING}
              />
            ))}
          </span>
        </button>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="snav__mob"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}
          >
            <div className="snav__mob-in">
              {LINKS.map((l, i) => {
                const on = isActive(l.href)
                return (
                  <motion.div
                    key={l.href}
                    initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(4px)" }}
                    transition={
                      reduce ? { duration: 0 } : { ...MENU_POP_SPRING, delay: 0.04 + i * 0.05 }
                    }
                  >
                    <Link
                      href={l.href}
                      className="snav__mob-link"
                      aria-current={on ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      {l.label}
                    </Link>
                  </motion.div>
                )
              })}

              <motion.div
                className="snav__mob-actions"
                initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(4px)" }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { ...MENU_POP_SPRING, delay: 0.04 + LINKS.length * 0.05 }
                }
              >
                <a
                  className="snav__mob-gh"
                  href={`https://github.com/${GITHUB}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                >
                  <GithubIcon />
                </a>
                <div className="snav__mob-controls">
                  <AccentPicker />
                  <span className="snav__sep" aria-hidden="true" />
                  <ThemeToggle />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CommandMenu />
    </motion.header>
  )
}
