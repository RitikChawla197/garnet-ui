"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./feature-grid.css"

export interface Feature {
  title: string
  body: string
  /** Optional artwork. Decorative, so it is hidden from assistive tech. */
  media?: React.ReactNode
}

export interface FeatureGridProps {
  eyebrow?: string
  title?: string
  features?: Feature[]
  columns?: 2 | 3
  className?: string
}

const FEATURES: Feature[] = [
  { title: "Install what you need", body: "The CLI copies files into your project. No package to upgrade, nothing to break on a major version." },
  { title: "Takes your accent", body: "Every colour derives from one variable, so the library looks like your product rather than like ours." },
  { title: "Keyboard first", body: "Everything is operable without a pointer, and the animation is never the only way to tell what happened." },
  { title: "Reads in both themes", body: "Light and dark are both designed, not one inverted and shipped." },
  { title: "No runtime", body: "Components ship as source. What you read in the file is what runs in the browser." },
  { title: "MIT, all of it", body: "Including the parts other libraries hold back for a pro tier." },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function FeatureGrid({
  eyebrow,
  title = "Built the way you would have built it",
  features = FEATURES,
  columns = 3,
  className,
}: FeatureGridProps) {
  const reduce = useReducedMotion()

  return (
    <section className={["rg-fg", className].filter(Boolean).join(" ")} data-cols={columns}>
      <div className="rg-fg__head">
        {eyebrow ? <p className="rg-fg__eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
      </div>

      <div className="rg-fg__grid">
        {features.map((f, i) => (
          <motion.article
            key={f.title}
            className="rg-fg__card"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            /* once, so scrolling back up does not replay the whole grid -
               a reveal that fires twice reads as a glitch, not a flourish. */
            viewport={{ once: true, amount: 0.25, margin: "0px 0px 8% 0px" }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.44, ease: EASE, delay: (i % columns) * 0.07 }
            }
          >
            {f.media ? (
              <div className="rg-fg__media" aria-hidden="true">
                {f.media}
              </div>
            ) : (
              <span className="rg-fg__mark" aria-hidden="true" />
            )}
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

export default FeatureGrid
