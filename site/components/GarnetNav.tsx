"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { GarnetLogo } from "@/components/GarnetLogo"
import { AccentPicker } from "@/components/AccentPicker"
import { CommandMenu } from "@/components/CommandMenu"
import { ThemeToggle } from "@/components/ThemeToggle"
import { GITHUB } from "@/content/catalogue"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/charts", label: "Charts" },
  { href: "/utils", label: "Utils" },
  { href: "/templates", label: "Templates" },
  { href: "/illustrations", label: "Illustrations" },
  { href: "/backgrounds", label: "Backgrounds" },
]

export function GarnetNav() {
  const path = usePathname()
  const reduce = useReducedMotion()
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href)

  return (
    <header className="gx-nav">
      <div className="gx-nav__in">
        <Link href="/" className="gx-nav__brand" aria-label="Garnet UI — home">
          <GarnetLogo size={26} shine="loop" />
          <span className="gx-nav__word">Garnet UI</span>
        </Link>

        <nav className="gx-nav__links" aria-label="Primary">
          {LINKS.map((l) => {
            const active = isActive(l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                className="gx-nav__link"
                aria-current={active ? "page" : undefined}
              >
                {l.label}
                {active ? (
                  <motion.span
                    layoutId="gx-nav-dot"
                    className="gx-nav__dot"
                    transition={
                      reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }
                    }
                  />
                ) : null}
              </Link>
            )
          })}
        </nav>

        <span className="gx-nav__sep" aria-hidden="true" />
        <CommandMenu />
        <a
          className="gx-nav__icon"
          href={`https://github.com/${GITHUB}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Garnet UI on GitHub"
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
        </a>
        <AccentPicker />
        <ThemeToggle />
      </div>
    </header>
  )
}
