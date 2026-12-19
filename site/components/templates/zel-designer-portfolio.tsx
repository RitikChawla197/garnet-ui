"use client"

import * as React from "react"
import "./zel-designer-portfolio.css"
import { motion, useReducedMotion } from "motion/react"
import { PillNavbar } from "@/components/ui/pill-navbar"
import { CopyButton } from "@/components/ui/copy-button"
import { Marquee } from "@/components/ui/marquee"
import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal"
import { ProjectIndexTable, type ProjectIndexRow } from "@/components/ui/project-index-table"
import { NumberedQuoteCarousel, type QuoteSlide } from "@/components/ui/numbered-quote-carousel"

/* --------------------------------------------------------------------- data */

const EMAIL = "admin@zeldesigns.example"

const swatch = (a: string, b: string, label: string) => (
  <span className="gt-zel__swatch" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
    {label}
  </span>
)

const PROJECTS: ProjectIndexRow[] = [
  { id: "p1", project: "Astrae", meta: ["Design", "3 weeks", "2025"], href: "#astrae", preview: swatch("#1f2937", "#6b7280", "Astrae") },
  { id: "p2", project: "Meeting IQ", meta: ["Design", "2 weeks", "2025"], href: "#meetingiq", preview: swatch("#111827", "#4b5563", "Meeting IQ") },
  { id: "p3", project: "Built With Atlas", meta: ["Design, Branding", "4 weeks", "2024"], href: "#atlas", preview: swatch("#0f172a", "#64748b", "Atlas") },
  { id: "p4", project: "Stakenet", meta: ["Design, Branding", "10 weeks", "2024"], href: "#stakenet", preview: swatch("#18181b", "#52525b", "Stakenet") },
  { id: "p5", project: "Studio IX", meta: ["Design", "6 weeks", "2023"], href: "#studioix", preview: swatch("#1c1917", "#78716c", "Studio IX") },
  { id: "p6", project: "Halcyon", meta: ["Design, Webflow", "5 weeks", "2023"], href: "#halcyon", preview: swatch("#0c0a09", "#57534e", "Halcyon") },
]

const QUOTES: QuoteSlide[] = [
  {
    id: "q1",
    quote:
      "A professional designer with a real eye for where things are going, and the discipline to stop before a page gets clever at the expense of being read.",
    author: "Mattin Najafi",
    role: "Developer",
    company: "Avtalspartner",
    initials: "MN",
  },
  {
    id: "q2",
    quote:
      "Handed over a file I could build from without a single clarifying call. I have worked with a lot of designers; that has happened twice.",
    author: "Jeremiah Raine",
    role: "Engineer",
    company: "Built With Atlas",
    initials: "JR",
  },
  {
    id: "q3",
    quote:
      "He argued with me about the onboarding for an hour, then showed me the flow he meant. I stopped arguing.",
    author: "Nadia Haddad",
    role: "Founder",
    company: "Stakenet",
    initials: "NH",
  },
]

const SOCIALS = [
  { label: "LinkedIn", href: "#linkedin" },
  { label: "Instagram", href: "#instagram" },
  { label: "WhatsApp", href: "#whatsapp" },
  { label: "Twitter (X)", href: "#x" },
]

const ABOUT =
  "Being exceptional at my craft is a responsibility. I work at it every single day, combining a long obsession with games and a longer one with interfaces into products that feel inevitable rather than designed."

/* ----------------------------------------------------------------- template */

export function ZelDesignerPortfolioTemplate() {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { type: "spring" as const, stiffness: 240, damping: 30, delay },
        }

  return (
    <div className="gt-zel" data-theme="light">
      <PillNavbar
        brand={<span className="gt-zel__brand">ZEL</span>}
        links={[
          { label: "About", href: "#about" },
          { label: "Projects", href: "#projects" },
          { label: "Testimonials", href: "#testimonials" },
          { label: "Contacts", href: "#contacts" },
        ]}
        activeHref="#about"
        actions={<CopyButton value={EMAIL} label="Copy Email" copiedLabel="Copied" />}
      />

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-zel__hero">
        <motion.div className="gt-zel__hero-copy" {...rise()}>
          <h1 className="gt-zel__h1">
            UI/UX
            <br />
            Designer &amp; Gamer
          </h1>
          <p className="gt-zel__tagline">Saving the world, one pixel at a time.</p>
        </motion.div>

        {/* The name runs edge to edge as a ground line under the hero. */}
        <div className="gt-zel__name" aria-hidden>
          <Marquee speed={30}>
            <span className="gt-zel__name-text">Denzel Obeng&nbsp;&mdash;&nbsp;</span>
            <span className="gt-zel__name-text">Denzel Obeng&nbsp;&mdash;&nbsp;</span>
          </Marquee>
        </div>
      </section>

      {/* ------------------------------------------------------------ about */}
      <section className="gt-zel__section" id="about">
        <div className="gt-zel__marker">
          <span className="gt-zel__num">01</span>
          <span className="gt-zel__label">About Me</span>
        </div>
        {/* Character granularity — the slower editorial scrub the source uses. */}
        <ScrollTextReveal
          text={ABOUT}
          granularity="char"
          eyebrow=""
          useWindowScroll
          sticky
          scrubLength="200vh"
          stickyTop={140}
        />
      </section>

      {/* --------------------------------------------------------- projects */}
      <section className="gt-zel__section" id="projects">
        <motion.div className="gt-zel__marker" {...rise()}>
          <span className="gt-zel__num">02</span>
          <span className="gt-zel__label">Selected Projects</span>
        </motion.div>
        <motion.div {...rise(0.06)}>
          <ProjectIndexTable rows={PROJECTS} />
        </motion.div>
      </section>

      {/* ----------------------------------------------------- testimonials */}
      <section className="gt-zel__section" id="testimonials">
        <motion.div className="gt-zel__marker" {...rise()}>
          <span className="gt-zel__num">/03</span>
          <span className="gt-zel__label">Testimonials</span>
        </motion.div>
        <motion.div {...rise(0.06)}>
          <NumberedQuoteCarousel slides={QUOTES} intervalMs={6400} />
        </motion.div>
      </section>

      {/* --------------------------------------------------------- contacts */}
      <section className="gt-zel__section gt-zel__section--contact" id="contacts">
        <motion.div className="gt-zel__marker" {...rise()}>
          <span className="gt-zel__num">/04</span>
          <span className="gt-zel__label">Contacts</span>
        </motion.div>

        <motion.h2 className="gt-zel__h2" {...rise(0.05)}>
          Let&apos;s build
          <br />
          something unreal
        </motion.h2>

        <motion.div className="gt-zel__contact-grid" {...rise(0.1)}>
          <div className="gt-zel__socials">
            <span className="gt-zel__socials-head">Social links</span>
            <ul className="gt-zel__social-list">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a className="gt-zel__social" href={s.href}>
                    <span>{s.label}</span>
                    <span className="gt-zel__social-arrow" aria-hidden>
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="gt-zel__email">
            <span className="gt-zel__socials-head">Email</span>
            <span className="gt-zel__email-value">{EMAIL}</span>
            <CopyButton value={EMAIL} label="Copy" copiedLabel="Copied" />
          </div>
        </motion.div>

        <div className="gt-zel__colophon">
          <span>© 2026 All rights reserved</span>
          <span>A Garnet UI template</span>
        </div>
      </section>
    </div>
  )
}

export default ZelDesignerPortfolioTemplate
