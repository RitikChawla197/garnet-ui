"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import "./faq-section.css"

export interface FaqItem {
  q: string
  a: React.ReactNode
}

export interface FaqSectionProps {
  title?: string
  items?: FaqItem[]
  /** Open the first question on load. */
  defaultOpen?: number | null
  /** Allow several open at once. */
  multiple?: boolean
  className?: string
}

const ITEMS: FaqItem[] = [
  { q: "Is it really free?", a: "Yes, all of it, MIT licensed. There is no pro tier holding the good components back." },
  { q: "Do I need a dependency?", a: "No. The CLI copies files into your project and you own them. There is no package to upgrade and nothing to break on a major version." },
  { q: "Can I change the design?", a: "That is the point. Every component derives its colour from one accent variable, so the whole library follows whatever your product already uses." },
  { q: "What about accessibility?", a: "Every component is keyboard operable and the animation is never the only way to understand what happened." },
]

export function FaqSection({
  title = "Questions people actually ask",
  items = ITEMS,
  defaultOpen = 0,
  multiple = false,
  className,
}: FaqSectionProps) {
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState<number[]>(
    defaultOpen === null ? [] : [defaultOpen],
  )
  const baseId = React.useId()

  const toggle = (i: number) =>
    setOpen((cur) =>
      cur.includes(i)
        ? cur.filter((x) => x !== i)
        : multiple
          ? [...cur, i]
          : [i],
    )

  return (
    <section className={["rg-faqs", className].filter(Boolean).join(" ")}>
      <h2 className="rg-faqs__title">{title}</h2>

      <div className="rg-faqs__list">
        {items.map((item, i) => {
          const isOpen = open.includes(i)
          const btnId = `${baseId}-b${i}`
          const panelId = `${baseId}-p${i}`
          return (
            <div key={item.q} className="rg-faqs__row" data-open={isOpen || undefined}>
              {/**
               * A real button with aria-expanded and aria-controls. The
               * common version of this is a div with an onClick, which is
               * invisible to a screen reader and unreachable by keyboard -
               * and an accordion is exactly the component where that matters,
               * because the answer is hidden until you operate it.
               */}
              <h3>
                <button
                  type="button"
                  id={btnId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                >
                  <span>{item.q}</span>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="rg-faqs__chev">
                    <path d="M4 6.5 L8 10.5 L12 6.5" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </h3>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    key="panel"
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.26, ease: [0.4, 0, 0.2, 1] }}
                    style={{ overflow: "hidden" }}
                  >
                    <div className="rg-faqs__a">{item.a}</div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default FaqSection
