"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import "./hero-section.css"

export interface HeroSectionProps {
  eyebrow?: string
  headline?: React.ReactNode
  sub?: string
  primary?: { label: string; href?: string; onClick?: () => void }
  secondary?: { label: string; href?: string; onClick?: () => void }
  /** Dropped in behind the content. A Backdrop or LiveBackdrop fits here. */
  backdrop?: React.ReactNode
  proof?: string[]
  className?: string
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function HeroSection({
  eyebrow = "Open source",
  headline = (
    <>
      Every pro component, <em>without the pro tier.</em>
    </>
  ),
  sub = "The parts other libraries put behind a paywall, built properly and given away. Install what you need, own every file.",
  primary = { label: "Browse components", href: "#" },
  secondary = { label: "Read the docs", href: "#" },
  backdrop,
  proof = ["266 components", "25 templates", "MIT licensed"],
  className,
}: HeroSectionProps) {
  const reduce = useReducedMotion()
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, ease: EASE, delay: i * 0.07 },
        }

  return (
    <section className={["rg-hero", className].filter(Boolean).join(" ")}>
      {backdrop ? <div className="rg-hero__bg">{backdrop}</div> : null}

      <div className="rg-hero__in">
        {eyebrow ? (
          <motion.p className="rg-hero__eyebrow" {...rise(0)}>
            {eyebrow}
          </motion.p>
        ) : null}

        {/* text-wrap: balance in the stylesheet, because a headline that
            breaks one word onto its own line is the most common way a hero
            looks broken at a width nobody tested. */}
        <motion.h1 className="rg-hero__h1" {...rise(1)}>
          {headline}
        </motion.h1>

        <motion.p className="rg-hero__sub" {...rise(2)}>
          {sub}
        </motion.p>

        <motion.div className="rg-hero__cta" {...rise(3)}>
          <Action {...primary} kind="primary" />
          {secondary ? <Action {...secondary} kind="secondary" /> : null}
        </motion.div>

        {proof?.length ? (
          <motion.ul className="rg-hero__proof" {...rise(4)}>
            {proof.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </motion.ul>
        ) : null}
      </div>
    </section>
  )
}

/**
 * A link and a button are not interchangeable here: one navigates and one
 * acts, and the difference decides whether middle-click, open-in-new-tab and
 * the browser's own affordances work. The prop given picks the element.
 */
function Action({
  label,
  href,
  onClick,
  kind,
}: {
  label: string
  href?: string
  onClick?: () => void
  kind: "primary" | "secondary"
}) {
  if (href) {
    return (
      <a className="rg-hero__btn" data-kind={kind} href={href}>
        {label}
      </a>
    )
  }
  return (
    <button type="button" className="rg-hero__btn" data-kind={kind} onClick={onClick}>
      {label}
    </button>
  )
}

export default HeroSection
