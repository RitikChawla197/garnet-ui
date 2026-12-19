"use client"

import * as React from "react"
import "./arete-creative-developer.css"
import { motion, useReducedMotion } from "motion/react"
import { Marquee } from "@/components/ui/marquee"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { FloatingIntroBubble } from "@/components/ui/floating-intro-bubble"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CaseStudyResultCard } from "@/components/ui/case-study-result-card"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { LogoWall, type LogoWallItem } from "@/components/ui/logo-wall"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const NOW = [
  "Web development for Midas",
  "SEO for Acme Design",
  "App design for AAA Software",
  "Brand system for Northbound",
]

const CLIENTS: LogoWallItem[] = [
  { id: "c1", name: "Midas" },
  { id: "c2", name: "Acme Design" },
  { id: "c3", name: "AAA Software" },
  { id: "c4", name: "Northbound" },
  { id: "c5", name: "Pclub" },
  { id: "c6", name: "Verda" },
  { id: "c7", name: "Kettle" },
  { id: "c8", name: "Arbor" },
]

const EXPERIENCE = [
  { value: 7, suffix: "+", label: "Years of experience" },
  { value: 3, suffix: "", label: "Full-time roles" },
  { value: 42, suffix: "", label: "Products launched" },
  { value: 98, suffix: "%", label: "Quality work" },
]

const IMPACT = [
  { value: 3.4, suffix: "x", decimals: 1, label: "Higher conversion" },
  { value: 820, prefix: "$", suffix: "K+", label: "Revenue growth" },
]

const SERVICES = [
  {
    n: "01",
    title: "App Design",
    blurb:
      "Interfaces for products that live on a phone — the flows, the states nobody designs, and the system that keeps the twentieth screen consistent with the first.",
    items: ["UX design", "iOS & Android", "Cross-platform", "Design systems"],
  },
  {
    n: "02",
    title: "Web Design",
    blurb:
      "Sites that argue for the product instead of describing it. Built around one decision per page, then tested until the numbers agree.",
    items: ["Landing pages", "Marketing sites", "Art direction", "Copy support"],
  },
  {
    n: "03",
    title: "Development",
    blurb:
      "The build, not a handoff. Front end that matches the file, back end that holds up, and the maintenance after launch when it actually matters.",
    items: ["Next.js", "Webflow", "API integration", "Performance"],
  },
]

const PROJECTS = [
  {
    client: "Pclub",
    categories: ["Design", "Dev", "2025"],
    summary:
      "A community platform that had outgrown its own navigation. Rebuilt the information architecture first and the interface second, which is the order most redesigns get backwards.",
    statValue: "3.4x",
    statLabel: "session depth",
    deliverables: ["IA", "Design System", "Next.js Build"],
    href: "#pclub",
  },
  {
    client: "Midas",
    categories: ["Dev", "2025"],
    summary:
      "Took a marketing site that took eleven seconds to become interactive and got it under two, without dropping a single thing the brand team cared about.",
    statValue: "-82%",
    statLabel: "time to interactive",
    deliverables: ["Performance", "Rebuild", "CMS"],
    href: "#midas",
  },
  {
    client: "Acme Design",
    categories: ["Design", "SEO", "2024"],
    summary:
      "Programmatic pages for 1,400 service-and-city combinations that read like someone wrote them, because the templates were designed before the content was generated.",
    statValue: "11x",
    statLabel: "organic entries",
    deliverables: ["Programmatic SEO", "Templates", "Content model"],
    href: "#acme",
  },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "Delivered the thing we asked for, then told us why the second half of it was a bad idea. We cut it. He was right.", author: "Ama Serwaa", role: "Head of Product, Midas", verified: true },
  { id: "v2", quote: "The only developer I have worked with who sends a performance budget before sending an invoice.", author: "Rob Keighley", role: "Founder, Pclub" },
  { id: "v3", quote: "Three weeks from first call to launch, and the handover doc was better than our internal ones.", author: "Nkechi Umeh", role: "CMO, Acme Design", verified: true },
  { id: "v4", quote: "He treats the brief as a hypothesis rather than a spec, which took some getting used to and then paid for itself.", author: "Tomás Rivera", role: "Director, Northbound" },
]

const FOOTER: FooterColumn[] = [
  { heading: "Navigate", links: [{ label: "Home", href: "#top" }, { label: "Services", href: "#services" }, { label: "Portfolio", href: "#work" }, { label: "About", href: "#about" }] },
  { heading: "Resources", links: [{ label: "Download CV", href: "#cv" }, { label: "Website templates", href: "#templates" }, { label: "Journal", href: "#journal" }, { label: "Uses", href: "#uses" }] },
  { heading: "Elsewhere", links: [{ label: "LinkedIn", href: "#li" }, { label: "X", href: "#x" }, { label: "GitHub", href: "#gh" }, { label: "Email", href: "#email" }] },
]

/* ----------------------------------------------------------------- template */

export function AreteCreativeDeveloperTemplate() {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { type: "spring" as const, stiffness: 230, damping: 30, delay },
        }

  return (
    <div className="gt-art" data-theme="dark">
      {/* ----------------------------------------------------- now ticker */}
      <div className="gt-art__ticker">
        <span className="gt-art__ticker-label">Now creating</span>
        <div className="gt-art__ticker-track">
          <Marquee speed={26}>
            {NOW.concat(NOW).map((n, i) => (
              <span key={i} className="gt-art__ticker-item">
                {n}
                <span className="gt-art__ticker-dot" aria-hidden />
              </span>
            ))}
          </Marquee>
        </div>
      </div>

      {/* -------------------------------------------------------------- nav */}
      <header className="gt-art__nav">
        <a className="gt-art__brand" href="#top">
          ARETE
        </a>
        <nav className="gt-art__links" aria-label="Primary">
          {[["Services", "#services"], ["Portfolio", "#work"], ["About", "#about"], ["Contact", "#contact"]].map(([l, h]) => (
            <a key={l} href={h} className="gt-art__link">
              {l}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#cv" size="sm" variant="outline">
          Download CV
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-art__hero" id="top">
        <motion.div className="gt-art__hero-in" {...rise()}>
          <h1 className="gt-art__h1">
            <span className="gt-art__h1-line">Creative</span>
            <span className="gt-art__h1-line gt-art__h1-line--alt">
              Developer
              <span className="gt-art__star" aria-hidden>
                ✳
              </span>
            </span>
          </h1>
          <div className="gt-art__hero-foot">
            <p className="gt-art__lede">
              I help brands build unique, results-driven experiences on the modern web and mobile. Currently in Accra,
              Ghana.
            </p>
            <span className="gt-art__avail">
              <span className="gt-art__avail-dot" aria-hidden />
              Available for work — Jan &rsquo;27
            </span>
          </div>
        </motion.div>
        <span className="gt-art__scroll" aria-hidden>
          Scroll
        </span>
      </section>

      {/* ----------------------------------------------------------- clients */}
      <section className="gt-art__band">
        <LogoWall heading="My esteemed clients" items={CLIENTS} columns={4} />
      </section>

      {/* -------------------------------------------------------------- stats */}
      <section className="gt-art__section" id="about">
        <motion.div className="gt-art__eyebrow-row" {...rise()}>
          <span className="gt-art__eyebrow">(Experience)</span>
          <span className="gt-art__eyebrow gt-art__eyebrow--dim">As for now</span>
        </motion.div>

        <motion.ul className="gt-art__stats" {...rise(0.05)}>
          {EXPERIENCE.map((s) => (
            <li key={s.label} className="gt-art__stat">
              <span className="gt-art__stat-value">
                <NumberTicker value={s.value} suffix={s.suffix} />
              </span>
              <span className="gt-art__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>

        <motion.div className="gt-art__eyebrow-row gt-art__eyebrow-row--pad" {...rise()}>
          <span className="gt-art__eyebrow">(Impact created)</span>
        </motion.div>

        <motion.ul className="gt-art__stats gt-art__stats--wide" {...rise(0.05)}>
          {IMPACT.map((s) => (
            <li key={s.label} className="gt-art__stat">
              <span className="gt-art__stat-value">
                <NumberTicker value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
              </span>
              <span className="gt-art__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ----------------------------------------------------------- services */}
      <section className="gt-art__section" id="services">
        <motion.header className="gt-art__head" {...rise()}>
          <h2 className="gt-art__h2">How can I help you /</h2>
          <span className="gt-art__eyebrow">(Services)</span>
          <p className="gt-art__sub">
            Frustrated with a site that does not reflect the brand or move the numbers? Three practices, usually two at
            a time.
          </p>
        </motion.header>

        <div className="gt-art__services">
          {SERVICES.map((s, i) => (
            <motion.article key={s.n} className="gt-art__service" {...rise(i * 0.07)}>
              <span className="gt-art__service-n">({s.n})</span>
              <div className="gt-art__service-body">
                <h3 className="gt-art__service-title">{s.title}</h3>
                <p className="gt-art__service-blurb">{s.blurb}</p>
                <ul className="gt-art__service-items">
                  {s.items.map((it, j) => (
                    <li key={it} className="gt-art__service-item">
                      <span className="gt-art__service-item-n">{String(j + 1).padStart(2, "0")}.</span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- work */}
      <section className="gt-art__section" id="work">
        <motion.header className="gt-art__head" {...rise()}>
          <h2 className="gt-art__h2">Featured projects</h2>
          <span className="gt-art__eyebrow">(Selected)</span>
        </motion.header>
        <div className="gt-art__work">
          {PROJECTS.map((p, i) => (
            <CaseStudyResultCard key={p.client} {...p} index={i} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- cta band */}
      <section className="gt-art__cta-band" id="contact">
        <p className="gt-art__cta-note">( Let&rsquo;s see if we are a good fit with a 30 minute call )</p>
        <div className="gt-art__cta-marquee">
          <Marquee speed={18}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="gt-art__cta-word">
                Book a call
                <span className="gt-art__cta-star" aria-hidden>
                  ✳
                </span>
              </span>
            ))}
          </Marquee>
        </div>
        <div className="gt-art__cta-foot">
          <span>Working globally</span>
          <LetterRollButton href="#book" size="lg">
            Book A Call
          </LetterRollButton>
          <span>hello@arete.example</span>
        </div>
      </section>

      {/* ------------------------------------------------------- testimonials */}
      <section className="gt-art__section">
        <motion.header className="gt-art__head" {...rise()}>
          <h2 className="gt-art__h2">Don&rsquo;t take my word for it /</h2>
          <span className="gt-art__eyebrow">(Testimonials)</span>
        </motion.header>
        <TestimonialWall items={VOICES} variant="marquee" rows={1} />
      </section>

      <FooterBlocks
        brandName="Arete"
        tagline="Your next idea, beautifully designed and flawlessly built."
        statusText="Available Jan '27"
        columns={FOOTER}
        newsletter={false}
        copyright="© 2026 Arete. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }]}
      />

      <FloatingIntroBubble
        name="Arete Studio"
        greeting="Hello!"
        caption="Design and product"
        delayMs={1600}
        onOpen={() => {}}
      />
    </div>
  )
}

export default AreteCreativeDeveloperTemplate
