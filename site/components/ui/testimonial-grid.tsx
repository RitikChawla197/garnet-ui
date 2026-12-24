"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./testimonial-grid.css"

export interface Testimonial {
  quote: string
  /** Who said it, by role. See the note below on names. */
  role: string
  org?: string
}

export interface TestimonialGridProps {
  title?: string
  items?: Testimonial[]
  className?: string
}

/**
 * Sample content attributes by role rather than by name, and ships no
 * photographs. That is partly a design position - the role is what lends a
 * quote its weight, and a headshot is usually decoration - and partly a
 * practical one: placeholder people with faces have a habit of reaching
 * production, and an invented person vouching for a product is a different
 * thing from lorem ipsum. Swap in real names when you have real quotes.
 */
const ITEMS: Testimonial[] = [
  { quote: "We replaced four paid dependencies with files we can actually read. The diff review was the first time the team understood what was in our own UI layer.", role: "Staff engineer", org: "Infrastructure team" },
  { quote: "The accent variable did more for consistency than our design system docs ever did. One value and the whole product matched.", role: "Design lead", org: "Series B fintech" },
  { quote: "Everything is keyboard operable out of the box, which turned an accessibility audit from six weeks into an afternoon.", role: "Frontend lead", org: "Public sector" },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function TestimonialGrid({
  title = "What changed for people who switched",
  items = ITEMS,
  className,
}: TestimonialGridProps) {
  const reduce = useReducedMotion()
  return (
    <section className={["rg-tmg", className].filter(Boolean).join(" ")}>
      <h2 className="rg-tmg__title">{title}</h2>
      <div className="rg-tmg__grid">
        {items.map((t, i) => (
          <motion.figure
            key={t.quote}
            className="rg-tmg__card"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25, margin: "0px 0px 8% 0px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.44, ease: EASE, delay: i * 0.07 }}
          >
            {/* blockquote and figcaption, not divs: the quote and its
                attribution are related markup, and a screen reader can say
                so only if the elements admit it. */}
            <blockquote>{t.quote}</blockquote>
            <figcaption>
              <span className="rg-tmg__role">{t.role}</span>
              {t.org ? <span className="rg-tmg__org">{t.org}</span> : null}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}

export default TestimonialGrid
