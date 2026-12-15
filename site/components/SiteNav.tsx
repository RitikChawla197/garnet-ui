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

const NAV_LAYOUT_SPRING = { type: "spring" as const, stiffness: 300, damping: 30 }
const MORPH_SPRING = { type: "spring" as const, stiffness: 250, damping: 24 }
const POP_SPRING = { type: "spring" as const, stiffness: 320, damping: 15 }
const FADE_TWEEN = { duration: 0.25, ease: "easeOut" as const }

export function SiteNav() {
  const path = usePathname()
  const reduce = useReducedMotion()
  const [stars, setStars] = React.useState<number | null>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [starHovered, setStarHovered] = React.useState(false)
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
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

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
      data-scrolled={scrolled ? "true" : undefined}
      initial={{ y: -22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="snav__in"
        animate={{ gap: scrolled ? 6 : 10 }}
        transition={reduce ? { duration: 0 } : NAV_LAYOUT_SPRING}
      >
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
              onMouseEnter={() => setStarHovered(true)}
              onMouseLeave={() => setStarHovered(false)}
              onFocus={() => setStarHovered(true)}
              onBlur={() => setStarHovered(false)}
            >
              <span
                style={{
                  position: "relative",
                  display: "inline-grid",
                  placeItems: "center",
                  width: 16,
                  height: 16,
                  flexShrink: 0,
                }}
              >
                <motion.svg
                  viewBox="0 0 16 16"
                  width="15"
                  height="15"
                  fill="currentColor"
                  aria-hidden
                  initial={false}
                  animate={{
                    scale: starHovered ? 0.25 : 1,
                    opacity: starHovered ? 0 : 1,
                    rotate: reduce ? 0 : starHovered ? -60 : 0,
                    filter: reduce ? "none" : starHovered ? "blur(3px)" : "blur(0px)",
                  }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { scale: MORPH_SPRING, rotate: MORPH_SPRING, opacity: FADE_TWEEN, filter: FADE_TWEEN }
                  }
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </motion.svg>
                <motion.svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="#FFC83D"
                  aria-hidden
                  style={{ position: "absolute", inset: 0, margin: "auto" }}
                  initial={false}
                  animate={{
                    scale: starHovered ? 1 : 0.25,
                    opacity: starHovered ? 1 : 0,
                    rotate: reduce ? 0 : starHovered ? 0 : -150,
                    filter: reduce ? "none" : starHovered ? "blur(0px)" : "blur(3px)",
                  }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          scale: starHovered ? POP_SPRING : MORPH_SPRING,
                          rotate: starHovered ? POP_SPRING : MORPH_SPRING,
                          opacity: FADE_TWEEN,
                          filter: FADE_TWEEN,
                        }
                  }
                >
                  <path d="M12 2.2l2.9 6.2 6.8.9-5 4.8 1.2 6.8-5.9-3.2-5.9 3.2 1.2-6.8-5-4.8 6.8-.9z" />
                </motion.svg>
              </span>
              <span>{stars !== null ? stars.toLocaleString() : "GitHub"}</span>
            </motion.a>
          </Tooltip>
        </div>

        <div className="snav__controls">
          <AccentPicker />
          <span className="snav__sep" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </motion.div>
      <CommandMenu />
    </motion.header>
  )
}
