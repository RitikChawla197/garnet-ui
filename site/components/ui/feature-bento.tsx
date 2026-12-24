"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./feature-bento.css"

export interface BentoCell {
  title: string
  body: string
  /** wide spans two columns, tall spans two rows. */
  span?: "wide" | "tall" | "normal"
  media?: React.ReactNode
}

export interface FeatureBentoProps {
  title?: string
  cells?: BentoCell[]
  className?: string
}

const CELLS: BentoCell[] = [
  { title: "Own every file", body: "The CLI writes source into your project. There is no package to upgrade and no major version that can take a component away.", span: "wide" },
  { title: "One accent", body: "Every colour in the library derives from a single variable." },
  { title: "No runtime", body: "What you read in the file is what runs in the browser." },
  { title: "Keyboard throughout", body: "Every interactive component is operable without a pointer, and the animation is never the only signal that something happened.", span: "tall" },
  { title: "Both themes designed", body: "Light is not dark inverted. Each is tuned on its own." },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function FeatureBento({ title = "What you get, at a glance", cells = CELLS, className }: FeatureBentoProps) {
  const reduce = useReducedMotion()
  return (
    <section className={["rg-fbn", className].filter(Boolean).join(" ")}>
      <h2 className="rg-fbn__title">{title}</h2>
      <div className="rg-fbn__grid">
        {cells.map((c, i) => (
          <motion.article
            key={c.title}
            className="rg-fbn__cell"
            data-span={c.span ?? "normal"}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2, margin: "0px 0px 8% 0px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.42, ease: EASE, delay: Math.min(i, 4) * 0.06 }}
          >
            {c.media ? <div className="rg-fbn__media" aria-hidden="true">{c.media}</div> : null}
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

export default FeatureBento
