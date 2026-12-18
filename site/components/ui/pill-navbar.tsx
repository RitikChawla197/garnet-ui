"use client"

import * as React from "react"
import "./pill-navbar.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface PillNavLink {
  label: string
  href: string
}

export interface PillNavbarProps {
  /** Brand lockup — a logo, a wordmark, any node. */
  brand: React.ReactNode
  links: PillNavLink[]
  /** Buttons on the right. */
  actions?: React.ReactNode
  /** Href of the current page, for the active pill. */
  activeHref?: string
  /** Pin to the top of the viewport. Defaults to true. */
  fixed?: boolean
  /** Max width of the pill in pixels. Defaults to 1024. */
  maxWidth?: number
  /** Label for the nav landmark. */
  ariaLabel?: string
  className?: string
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 36, mass: 0.7 }

/**
 * Pill Navbar — the floating rounded header a marketing page wants.
 *
 * Every template ends up rebuilding this in its own stylesheet, so here it is
 * once: a centred capsule that floats over the page, frosted so content
 * reads through it rather than colliding with it, with a shared-layout pill
 * that slides between the active link.
 *
 * The frosted background declares `backdrop-filter` only — adding a
 * hand-written `-webkit-` twin makes some CSS minifiers drop the standard
 * property and the blur silently disappears.
 */
export function PillNavbar({
  brand,
  links,
  actions,
  activeHref,
  fixed = true,
  maxWidth = 1024,
  ariaLabel = "Primary",
  className = "",
}: PillNavbarProps) {
  const reduce = Boolean(useReducedMotion())
  const id = React.useId()
  const [open, setOpen] = React.useState(false)

  // Close the sheet when the viewport grows past the breakpoint.
  React.useEffect(() => {
    if (!open) return
    const mq = window.matchMedia("(min-width: 721px)")
    const close = () => setOpen(false)
    mq.addEventListener("change", close)
    return () => mq.removeEventListener("change", close)
  }, [open])

  return (
    <header
      className={`rg-pnav ${className}`.trim()}
      data-fixed={fixed ? "on" : undefined}
      style={{ ["--pnav-max" as string]: `${maxWidth}px` }}
    >
      <div className="rg-pnav__bar">
        <span className="rg-pnav__brand">{brand}</span>

        <nav className="rg-pnav__links" aria-label={ariaLabel}>
          {links.map((l) => {
            const on = activeHref === l.href
            return (
              <a key={l.href} href={l.href} className="rg-pnav__link" data-active={on ? "on" : undefined}>
                {on && (
                  <motion.span
                    layoutId={`${id}-pnav-pill`}
                    className="rg-pnav__pill"
                    transition={reduce ? { duration: 0 } : SPRING}
                    aria-hidden="true"
                  />
                )}
                <span className="rg-pnav__label">{l.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="rg-pnav__actions">
          {actions}
          <button
            type="button"
            className="rg-pnav__burger"
            aria-expanded={open}
            aria-controls={`${id}-pnav-sheet`}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="rg-pnav__burger-glyph" data-open={open ? "on" : undefined} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-pnav-sheet`}
            className="rg-pnav__sheet"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rg-pnav__sheet-link"
                data-active={activeHref === l.href ? "on" : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default PillNavbar
