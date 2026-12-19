"use client"

import * as React from "react"
import "./lightbox-ai-studio.css"
import { motion, useReducedMotion } from "motion/react"
import { AuroraBeams } from "@/components/ui/aurora-beams"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { AlternatingFeatureRows, type FeatureRowItem } from "@/components/ui/alternating-feature-rows"
import { AngledMediaWall, type MediaWallTile } from "@/components/ui/angled-media-wall"
import { LogoWall, type LogoWallItem } from "@/components/ui/logo-wall"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const WORK: MediaWallTile[] = [
  { id: "w1", title: "Analytica", tag: "Forecasting" },
  { id: "w2", title: "Minto", tag: "Document AI" },
  { id: "w3", title: "Concured", tag: "Content" },
  { id: "w4", title: "SmartyPal", tag: "Education" },
  { id: "w5", title: "GeniusFusion", tag: "Search" },
  { id: "w6", title: "Truckie", tag: "Logistics" },
  { id: "w7", title: "Halden", tag: "Risk" },
  { id: "w8", title: "Verda", tag: "Commerce" },
  { id: "w9", title: "Northbound", tag: "Routing" },
]

const panel = (label: string, tint: string) => (
  <div className="gt-lbx__panel" style={{ ["--p" as string]: tint }}>
    <span className="gt-lbx__panel-label">{label}</span>
  </div>
)

const SERVICES: FeatureRowItem[] = [
  {
    id: "s1",
    eyebrow: "Artificial intelligence",
    title: "Models trained on what your business knows",
    description:
      "Fine-tuned on your own corpus rather than a plausible average of the open web, evaluated against cases your team already has opinions about.",
    bullets: ["Private training data", "Evaluated on your own cases", "Deployed in your cloud"],
    ctaLabel: "See the approach",
    href: "#ai",
    media: panel("Model", "#b1d134"),
  },
  {
    id: "s2",
    eyebrow: "Custom chatbots",
    title: "Assistants that know when to stop guessing",
    description:
      "Grounded retrieval, inline citations and a refusal path. An assistant that says it does not know is worth more than one that is confidently wrong.",
    bullets: ["Grounded retrieval", "Inline citations", "Escalation to a human"],
    ctaLabel: "See an example",
    href: "#chat",
    media: panel("Chat", "#7c5cff"),
  },
  {
    id: "s3",
    eyebrow: "AI-driven analytics",
    title: "The number, and what actually moved it",
    description:
      "Dashboards tell you what happened. These hold the model against the data it was asked about, so you get the why alongside the what.",
    bullets: ["Attribution by segment", "Anomaly alerts", "Exportable findings"],
    ctaLabel: "See the output",
    href: "#analytics",
    media: panel("Analytics", "#2ec5ff"),
  },
  {
    id: "s4",
    eyebrow: "Custom AI solutions",
    title: "The thing that does not fit the other three",
    description:
      "Most of our work starts as a problem nobody has productised yet. We scope it, build it, and hand over something your team can keep running.",
    bullets: ["Discovery and scoping", "Build and integration", "Handover and training"],
    ctaLabel: "Start a scope",
    href: "#custom",
    media: panel("Custom", "#ff6b6b"),
  },
]

const CLIENTS: LogoWallItem[] = [
  { id: "c1", name: "Analytica", note: "Forecasting" },
  { id: "c2", name: "Minto", note: "Document AI" },
  { id: "c3", name: "Concured", note: "Content" },
  { id: "c4", name: "SmartyPal", note: "Education" },
  { id: "c5", name: "GeniusFusion", note: "Search" },
  { id: "c6", name: "Truckie", note: "Logistics" },
  { id: "c7", name: "Halden", note: "Risk" },
  { id: "c8", name: "Verda", note: "Commerce" },
]

const FAQS: FaqItem[] = [
  { id: "f1", group: "Working together", question: "Why Lightbox?", answer: "Because we build the thing rather than specify it. Every engagement ends with code your team owns, running in your infrastructure, with the evaluation suite that proves it works." },
  { id: "f2", group: "Working together", question: "How does it work?", answer: "A scoping week, then two-week build cycles against a running evaluation. You see output every Friday from the first one." },
  { id: "f3", group: "Working together", question: "Are the requests really unlimited?", answer: "Unlimited to submit, two or three in flight at a time. Anything else would be a queue we could not honour, and a queue nobody tells you about is worse than a limit." },
  { id: "f4", group: "Practicalities", question: "What is the turnaround time?", answer: "Most individual requests land within a week. Anything that needs new training data is scoped separately before it enters the cycle." },
  { id: "f5", group: "Practicalities", question: "What do you build with?", answer: "Python and TypeScript, your cloud, your model provider. We do not resell inference and we do not lock the work to a platform you cannot leave." },
  { id: "f6", group: "Practicalities", question: "Are refunds available?", answer: "Within the first two weeks, in full, if we have not shipped something you can use. After that the monthly cycle can be paused at any point." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Pages", links: [{ label: "Home", href: "#top" }, { label: "About", href: "#about" }, { label: "Services", href: "#services" }, { label: "Contact", href: "#contact" }] },
  { heading: "Services", links: [{ label: "Software development", href: "#ai" }, { label: "Custom chatbots", href: "#chat" }, { label: "AI analytics", href: "#analytics" }, { label: "Custom solutions", href: "#custom" }] },
  { heading: "Company", links: [{ label: "Our work", href: "#work" }, { label: "Careers", href: "#careers" }, { label: "Journal", href: "#journal" }, { label: "Privacy", href: "#privacy" }] },
]

const STATS = [
  { value: 2013, label: "Established", plain: true },
  { value: 140, suffix: "+", label: "Projects delivered" },
  { value: 38, label: "Engineers" },
  { value: 96, suffix: "%", label: "Clients who return" },
]

/* ----------------------------------------------------------------- template */

export function LightboxAiStudioTemplate() {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y: 26 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { type: "spring" as const, stiffness: 230, damping: 30, delay },
        }

  return (
    <div className="gt-lbx">
      {/* ---------------------------------------------------- dark hero zone */}
      <div className="gt-lbx__dark">
        <header className="gt-lbx__nav">
          <a className="gt-lbx__brand" href="#top">
            <span className="gt-lbx__mark" aria-hidden />
            Lightbox
          </a>
          <nav className="gt-lbx__links" aria-label="Primary">
            {[["Services", "#services"], ["Projects", "#work"], ["About", "#about"], ["Contact", "#contact"]].map(([l, h]) => (
              <a key={l} href={h} className="gt-lbx__link">
                {l}
              </a>
            ))}
          </nav>
          <LetterRollButton href="#contact" size="sm">
            Start Today
          </LetterRollButton>
        </header>

        <section className="gt-lbx__hero" id="top">
          <AuroraBeams intensity="vivid">
            <div className="gt-lbx__hero-in">
              <h1 className="gt-lbx__h1">Crafting tailored AI solutions across diverse sectors.</h1>
              <p className="gt-lbx__lede">Revolutionising industries, one custom build at a time.</p>
              <LetterRollButton href="#contact" size="lg">
                Start Today
              </LetterRollButton>
            </div>
          </AuroraBeams>
          <span className="gt-lbx__scroll" aria-hidden>
            Scroll to discover
          </span>
        </section>
      </div>

      {/* ------------------------------------------------------------ about */}
      <section className="gt-lbx__section" id="about" data-theme="light">
        <motion.header className="gt-lbx__head" {...rise()}>
          <span className="gt-lbx__eyebrow">About Lightbox</span>
          <h2 className="gt-lbx__h2">
            Top engineering talent for every AI development whim. Committed. Precise.
          </h2>
          <p className="gt-lbx__sub">
            Your AI needs are as particular as the business behind them, so we do not sell a product and call it a fit.
            Every engagement starts from the problem you actually have.
          </p>
        </motion.header>

        <motion.ul className="gt-lbx__stats" {...rise(0.06)}>
          {STATS.map((s) => (
            <li key={s.label} className="gt-lbx__stat">
              <span className="gt-lbx__stat-value">
                {s.plain ? s.value : <NumberTicker value={s.value} suffix={s.suffix} />}
              </span>
              <span className="gt-lbx__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ------------------------------------------------------------- work */}
      <section className="gt-lbx__work-band" id="work" data-theme="light">
        <motion.header className="gt-lbx__head gt-lbx__head--center" {...rise()}>
          <span className="gt-lbx__eyebrow">Our work</span>
          <h2 className="gt-lbx__h2">Case studies</h2>
        </motion.header>
        <AngledMediaWall tiles={WORK} angle={-9} rows={3} durationSec={34} />
      </section>

      {/* --------------------------------------------------------- services */}
      <section className="gt-lbx__section" id="services" data-theme="light">
        <motion.header className="gt-lbx__head" {...rise()}>
          <span className="gt-lbx__eyebrow">Services</span>
          <h2 className="gt-lbx__h2">Four ways we tend to help</h2>
        </motion.header>
        <AlternatingFeatureRows rows={SERVICES} startSide="right" />
      </section>

      {/* ---------------------------------------------------------- clients */}
      <section className="gt-lbx__band" data-theme="light">
        <LogoWall heading="Companies who trust Lightbox" items={CLIENTS} columns={4} />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-lbx__section gt-lbx__section--faq" data-theme="light">
        <motion.header className="gt-lbx__head" {...rise()}>
          <span className="gt-lbx__eyebrow">FAQs</span>
          <h2 className="gt-lbx__h2">The questions that come up</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="f1" />
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-lbx__section" id="contact" data-theme="light">
        <CtaBanner
          eyebrow="Let's start a project"
          title="Send us the problem. We will solve it."
          subtitle="Most engagements begin with a single scoping call and a fixed first cycle."
          primaryLabel="Start Today"
          secondaryLabel="See our work"
        />
      </section>

      <div data-theme="light">
      <FooterBlocks
        brandName="Lightbox"
        tagline="Custom AI software for companies that strive for excellence."
        statusText="Est. 2013"
        columns={FOOTER}
        newsletter
        newsletterPlaceholder="Occasional notes on applied AI"
        copyright="© 2026 Lightbox. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
      </div>
    </div>
  )
}

export default LightboxAiStudioTemplate
