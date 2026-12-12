"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { CATEGORIES, byCategory } from "@/content/catalogue"

/** Springy enough to feel alive, damped enough not to wobble on every click. */
const BOUNCE = { type: "spring", stiffness: 520, damping: 21, mass: 0.7 } as const

export function Sidebar() {
  const path = usePathname()
  const reduce = useReducedMotion()
  let index = 0

  return (
    <nav className="side" aria-label="Components">
      {CATEGORIES.map((cat) => (
        <div className="side__group" key={cat}>
          <p className="side__cat">
            {cat} <span>{byCategory(cat).length}</span>
          </p>
          <ul>
            {byCategory(cat).map((e) => {
              const href = `/components/${e.slug}`
              const on = path === href
              const i = index++
              return (
                <motion.li
                  key={e.slug}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={reduce ? { duration: 0 } : { ...BOUNCE, delay: 0.04 + i * 0.035 }}
                >
                  <motion.div
                    whileHover={reduce ? undefined : { x: 4 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={BOUNCE}
                  >
                    <Link href={href} className="side__link" aria-current={on ? "page" : undefined}>
                      {on && (
                        <motion.span
                          layoutId="side-active"
                          className="side__active"
                          transition={reduce ? { duration: 0 } : BOUNCE}
                        />
                      )}
                      <span className="side__label">{e.title}</span>
                    </Link>
                  </motion.div>
                </motion.li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
