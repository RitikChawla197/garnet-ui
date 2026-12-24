"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./steps-section.css"

export interface Step {
  title: string
  body: string
}

export interface StepsSectionProps {
  title?: string
  steps?: Step[]
  className?: string
}

const STEPS: Step[] = [
  { title: "Run the command", body: "The CLI asks nothing and installs nothing globally. It fetches the file and writes it into your project." },
  { title: "Read the file", body: "It is ordinary TypeScript and CSS with comments explaining the decisions. Nothing is minified and nothing is hidden behind an import." },
  { title: "Change whatever you like", body: "It is your file now. There is no upstream to diverge from and no major version that will take it away." },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function StepsSection({ title = "Three steps, then it is yours", steps = STEPS, className }: StepsSectionProps) {
  const reduce = useReducedMotion()
  return (
    <section className={["rg-st", className].filter(Boolean).join(" ")}>
      <h2 className="rg-st__title">{title}</h2>
      {/**
       * An ordered list, because the order is the content. A grid of divs
       * with big decorative numerals leaves a screen reader hearing three
       * unrelated paragraphs, and "step 2 of 3" is exactly the thing a
       * list conveys for free.
       */}
      <ol className="rg-st__list">
        {steps.map((s, i) => (
          <motion.li
            key={s.title}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4, margin: "0px 0px 8% 0px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.42, ease: EASE, delay: i * 0.08 }}
          >
            <span className="rg-st__num" aria-hidden="true">{i + 1}</span>
            <div className="rg-st__body">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

export default StepsSection
