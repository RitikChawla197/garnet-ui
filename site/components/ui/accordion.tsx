"use client"

import * as React from "react"
import "./accordion.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface AccordionItemData {
  id: string
  title: string
  subtitle?: string
  content: string
}

export interface AccordionProps {
  items: AccordionItemData[]
  defaultOpenIds?: string[]
  multiple?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

export function Accordion({
  items,
  defaultOpenIds,
  multiple = false,
  className = "",
}: AccordionProps) {
  const reduce = useReducedMotion()
  const [openIds, setOpenIds] = React.useState<string[]>(
    defaultOpenIds ?? (items[0] ? [items[0].id] : []),
  )

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id)
      if (multiple) {
        return exists ? prev.filter((k) => k !== id) : [...prev, id]
      }
      return exists ? [] : [id]
    })
  }

  return (
    <div className={`rg-acc ${className}`}>
      {items.map((item) => {
        const open = openIds.includes(item.id)
        return (
          <div key={item.id} className="rg-acc__item" data-open={open ? "on" : undefined}>
            <button
              type="button"
              className="rg-acc__trigger"
              aria-expanded={open}
              onClick={() => toggle(item.id)}
            >
              <span className="rg-acc__bar" aria-hidden="true" />
              <span className="rg-acc__titles">
                <span className="rg-acc__title">{item.title}</span>
                {item.subtitle && <span className="rg-acc__sub">{item.subtitle}</span>}
              </span>
              <motion.svg
                viewBox="0 0 16 16"
                width="12"
                height="12"
                fill="none"
                className="rg-acc__chev"
                aria-hidden="true"
                animate={{ rotate: open ? 180 : 0 }}
                transition={reduce ? INSTANT : SWAP}
              >
                <path
                  d="M4 6 L8 10 L12 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.svg>
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="content"
                  className="rg-acc__panel"
                  initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
                  animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                  exit={reduce ? { height: 0, opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
                  transition={reduce ? INSTANT : { duration: 0.24, ease: EASE_OUT }}
                >
                  <p className="rg-acc__body">{item.content}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
