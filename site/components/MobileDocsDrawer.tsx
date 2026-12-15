"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CatalogueSidebar } from "@/components/CatalogueSidebar"
import { OPEN_COMMAND_EVENT } from "@/components/CommandMenu"
import { bySlug } from "@/content/catalogue"

const DRAWER_SPRING = { type: "spring" as const, stiffness: 360, damping: 34 }

export function MobileDocsDrawer() {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(false)

  const slug = pathname.split("/").filter(Boolean)[1] ?? ""
  const entry = bySlug(slug)

  React.useEffect(() => {
    setOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
      <div className="mbar">
        <button
          type="button"
          className="mbar__btn"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-label="Open components menu"
        >
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <rect x="2" y="2.5" width="12" height="11" rx="2" />
            <path d="M6 2.5v11" />
          </svg>
          <span className="mbar__label">{entry ? entry.title : "Components"}</span>
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m3 4.5 3 3 3-3" />
          </svg>
        </button>

        <button
          type="button"
          className="mbar__kbd"
          onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))}
          aria-label="Search components (Ctrl+K)"
        >
          ⌘K
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="mdrawer__backdrop"
              initial={reduce ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="mdrawer__panel"
              aria-label="Components navigation"
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "-100%" }}
              transition={reduce ? { duration: 0 } : DRAWER_SPRING}
            >
              <div className="mdrawer__head">
                <span className="mdrawer__title">Components</span>
                <button
                  type="button"
                  className="mdrawer__close"
                  onClick={() => setOpen(false)}
                  aria-label="Close components menu"
                >
                  ×
                </button>
              </div>
              <div className="mdrawer__body">
                <CatalogueSidebar />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
