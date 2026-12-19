"use client"

import * as React from "react"
import "./studio-ix-mvp-studio.css"
import { motion, useReducedMotion } from "motion/react"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { TextHighlighter } from "@/components/ui/text-highlighter"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { MilestoneBeamTimeline, type MilestoneEntry } from "@/components/ui/milestone-beam-timeline"
import { CaseStudyResultCard } from "@/components/ui/case-study-result-card"
import { LogoWall, type LogoWallItem } from "@/components/ui/logo-wall"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { PricingTable, type PricingTier } from "@/components/ui/pricing-table"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { NumberTicker } from "@/components/ui/number-ticker"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const WEEKS: MilestoneEntry[] = [
  { id: "w1", version: "Week 1", title: "Product strategy", summary: "Scope cut to what proves the thesis. Everything else is written down and deliberately deferred." },
  { id: "w2", version: "Week 2", title: "Flows and wireframes", summary: "The whole product as grey boxes, clickable, in front of five people who match your user." },
  { id: "w3", version: "Week 3", title: "Interface design", summary: "Visual system and the screens that matter. The rest inherits it rather than being drawn." },
  { id: "w4", version: "Week 4", title: "Build, first half", summary: "Data model, auth and the core loop. Deployed from day one so there is never an integration week." },
  { id: "w5", version: "Week 5", title: "Build, second half", summary: "Everything around the loop: billing, admin, the empty states nobody scopes." },
  { id: "w6", version: "Week 6", title: "Harden and hand over", summary: "Analytics, error tracking, a runbook and a repo your own team can pick up on Monday." },
]

const FOUNDERS: LogoWallItem[] = [
  { id: "l1", name: "Halden", note: "Fintech" },
  { id: "l2", name: "Verda", note: "Commerce" },
  { id: "l3", name: "Minto", note: "Document AI" },
  { id: "l4", name: "Kettle", note: "Hospitality" },
  { id: "l5", name: "Arbor", note: "Climate" },
  { id: "l6", name: "Truckie", note: "Logistics" },
  { id: "l7", name: "Pclub", note: "Community" },
  { id: "l8", name: "Northbound", note: "Routing" },
]

const PROJECTS = [
  {
    client: "Halden",
    categories: ["Fintech", "6 weeks"],
    summary:
      "Risk scoring that underwriters would actually trust, which meant showing the model's reasoning rather than its output. Shipped to a regulated pilot on week six.",
    statValue: "6 wks",
    statLabel: "idea to regulated pilot",
    deliverables: ["Product strategy", "UX", "Full-stack build"],
    href: "#halden",
  },
  {
    client: "Verda",
    categories: ["Commerce", "5 weeks"],
    summary:
      "A marketplace MVP with payments, disputes and a seller console. We cut the recommendation engine in week one and nobody has missed it.",
    statValue: "$1.2M",
    statLabel: "seed raised post-launch",
    deliverables: ["Marketplace", "Payments", "Seller console"],
    href: "#verda",
  },
  {
    client: "Truckie",
    categories: ["Logistics", "6 weeks"],
    summary:
      "Routing for a fleet that had been run on a spreadsheet for nine years. The hard part was the migration, not the algorithm.",
    statValue: "31%",
    statLabel: "fewer empty miles",
    deliverables: ["Routing", "Migration", "Driver app"],
    href: "#truckie",
  },
]

const SERVICES = [
  { n: "01", title: "Product Strategy", blurb: "What to build, what to cut, and the one thing the MVP has to prove. Most of the value is in the cutting.", items: ["Scoping", "Thesis definition", "Roadmap", "Competitor teardown"] },
  { n: "02", title: "UX Design", blurb: "Flows before pixels. We put grey boxes in front of real users in week two so the pretty version is built on something.", items: ["User research", "Flows", "Prototypes", "Design system"] },
  { n: "03", title: "Full-Stack Development", blurb: "The build, deployed from the first commit. No integration week, because integration happens continuously.", items: ["Next.js", "Postgres", "Auth & billing", "CI/CD"] },
  { n: "04", title: "Growth & Optimisation", blurb: "After launch: the instrumentation that tells you whether the thesis held, and what to do if it did not.", items: ["Analytics", "Experiments", "Onboarding", "Retention"] },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "They cut 40% of my scope in the first week. I was furious. We launched on time and the cut features are still not missed.", author: "Dele Afolayan", role: "Founder, Halden", verified: true },
  { id: "v2", quote: "Six weeks, fixed price, and the repo was clean enough that my first hire was productive in two days.", author: "Mira Lindholm", role: "CEO, Verda" },
  { id: "v3", quote: "The weekly demo is the whole product. You always know exactly where you are.", author: "Owen Carlisle", role: "Founder, Truckie", verified: true },
  { id: "v4", quote: "I had been quoted six months by two agencies. This was six weeks and better.", author: "Sana Qureshi", role: "Founder, Minto" },
]

const TIERS: PricingTier[] = [
  { id: "sprint", name: "Validation Sprint", tagline: "Two weeks to know if it is worth building.", monthlyPrice: 9000, yearlyPrice: 9000, ctaLabel: "Book a sprint", features: ["Product strategy", "Clickable prototype", "Five user sessions", "Go or no-go recommendation"] },
  { id: "mvp", name: "Six-Week MVP", tagline: "Idea to something real users can pay for.", monthlyPrice: 42000, yearlyPrice: 42000, badge: "Most booked", highlighted: true, ctaLabel: "Build your first MVP", features: ["Everything in Validation", "Full design system", "Full-stack build", "Analytics and error tracking", "Runbook and handover"] },
  { id: "partner", name: "Embedded Partner", tagline: "A team alongside yours, month to month.", monthlyPrice: 18000, yearlyPrice: 15000, ctaLabel: "Talk to us", features: ["Dedicated senior pair", "Your sprint cadence", "Pause any month", "Direct channel access"] },
]

const FAQS: FaqItem[] = [
  { id: "q1", group: "The six weeks", question: "Is six weeks realistic?", answer: "Only because the scope is cut to fit it. We will not build your whole roadmap in six weeks; we will build the part that proves whether the roadmap is worth having." },
  { id: "q2", group: "The six weeks", question: "What if we need longer?", answer: "Some products genuinely do. We say so in week one rather than week five, and the sprint price is credited against a longer engagement." },
  { id: "q3", group: "The six weeks", question: "Who owns the code?", answer: "You do, from the first commit, in your own repository under your own organisation. We do not hold anything hostage." },
  { id: "q4", group: "Working together", question: "How much of my time does it take?", answer: "About three hours a week — one demo, one decision call, and asynchronous answers. Founders who give less get a worse product." },
  { id: "q5", group: "Working together", question: "Do you outsource?", answer: "No. The people on the call are the people building it, which is why we can only run three of these at a time." },
  { id: "q6", group: "Commercial", question: "What are the payment terms?", answer: "Half on start, half on handover, fixed price. No change-request billing — scope changes are handled by trading something out, not by adding to the invoice." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Studio", links: [{ label: "Portfolio", href: "#work" }, { label: "How it works", href: "#process" }, { label: "Services", href: "#services" }, { label: "Pricing", href: "#pricing" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Journal", href: "#journal" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }] },
  { heading: "Resources", links: [{ label: "MVP scoping guide", href: "#guide" }, { label: "FAQs", href: "#faq" }, { label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }] },
]

const STATS = [
  { value: 48, suffix: "", label: "MVPs shipped" },
  { value: 6, suffix: " wks", label: "Average build" },
  { value: 31, suffix: "M", prefix: "$", label: "Raised by clients" },
  { value: 3, suffix: "", label: "Builds at a time" },
]

/* ----------------------------------------------------------------- template */

export function StudioIxMvpStudioTemplate() {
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
    <div className="gt-six" data-theme="dark">
      {/* -------------------------------------------------------------- nav */}
      <header className="gt-six__nav">
        <a className="gt-six__brand" href="#top">
          <span className="gt-six__mark" aria-hidden />
          Studio IX
        </a>
        <nav className="gt-six__links" aria-label="Primary">
          {[["Portfolio", "#work"], ["How it works", "#process"], ["Services", "#services"], ["Pricing", "#pricing"], ["FAQs", "#faq"]].map(([l, h]) => (
            <a key={l} href={h} className="gt-six__link">
              {l}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#pricing" size="sm">
          Build Your First MVP
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-six__hero" id="top">
        <motion.div className="gt-six__hero-top" {...rise()}>
          <AnnouncementPill badge="Limited" label="Only 2 build slots left this quarter" href="#pricing" />
        </motion.div>

        <motion.div className="gt-six__hero-grid" {...rise(0.05)}>
          <h1 className="gt-six__h1">
            <span className="gt-six__h1-line">Build your MVP in just</span>
            <span className="gt-six__h1-line">six weeks</span>
            <span className="gt-six__h1-line gt-six__h1-line--hl">
              <TextHighlighter variant="marker" delay={0.5}>
                within your budget
              </TextHighlighter>
            </span>
            <span className="gt-six__h1-line">with no compromise</span>
          </h1>

          <div className="gt-six__hero-side">
            <p className="gt-six__lede">
              We build MVPs that turn an idea into something investor-ready — with the scope cut to what actually proves
              the thesis, and nothing else on the invoice.
            </p>
            <div className="gt-six__cta">
              <LetterRollButton href="#pricing" size="lg">
                Build Your First MVP
              </LetterRollButton>
              <LetterRollButton href="#work" size="lg" variant="outline">
                See the work
              </LetterRollButton>
            </div>
          </div>
        </motion.div>

        <motion.ul className="gt-six__stats" {...rise(0.1)}>
          {STATS.map((s) => (
            <li key={s.label} className="gt-six__stat">
              <span className="gt-six__stat-value">
                <NumberTicker value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </span>
              <span className="gt-six__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ---------------------------------------------------------- founders */}
      <section className="gt-six__band">
        <LogoWall heading="Trusted by founders" items={FOUNDERS} columns={4} />
      </section>

      {/* ---------------------------------------------------------- process */}
      <section className="gt-six__section" id="process">
        <motion.header className="gt-six__head" {...rise()}>
          <span className="gt-six__eyebrow">How it works</span>
          <h2 className="gt-six__h2">Six weeks, one week at a time</h2>
          <p className="gt-six__sub">
            Every week ends with something you can click. Nothing is saved up for a reveal.
          </p>
        </motion.header>
        <MilestoneBeamTimeline milestones={WEEKS} height={360} />
      </section>

      {/* ------------------------------------------------------------- work */}
      <section className="gt-six__section" id="work">
        <motion.header className="gt-six__head" {...rise()}>
          <span className="gt-six__eyebrow">Featured projects</span>
          <h2 className="gt-six__h2">Shipped, then funded</h2>
        </motion.header>
        <div className="gt-six__work">
          {PROJECTS.map((p, i) => (
            <CaseStudyResultCard key={p.client} {...p} index={i} />
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- services */}
      <section className="gt-six__band" id="services">
        <motion.header className="gt-six__head" {...rise()}>
          <span className="gt-six__eyebrow">Our services</span>
          <h2 className="gt-six__h2">From vision to execution</h2>
        </motion.header>
        <div className="gt-six__services">
          {SERVICES.map((s, i) => (
            <motion.article key={s.n} className="gt-six__service" {...rise(i * 0.06)}>
              <span className="gt-six__service-n">{s.n}.</span>
              <div className="gt-six__service-body">
                <h3 className="gt-six__service-title">{s.title}</h3>
                <p className="gt-six__service-blurb">{s.blurb}</p>
                <ul className="gt-six__service-items">
                  {s.items.map((it) => (
                    <li key={it} className="gt-six__service-item">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- testimonials */}
      <section className="gt-six__section">
        <motion.header className="gt-six__head" {...rise()}>
          <span className="gt-six__eyebrow">Founders</span>
          <h2 className="gt-six__h2">What they say afterwards</h2>
        </motion.header>
        <TestimonialWall items={VOICES} variant="grid" columns={2} />
      </section>

      {/* ---------------------------------------------------------- pricing */}
      <section className="gt-six__section" id="pricing">
        <motion.header className="gt-six__head gt-six__head--center" {...rise()}>
          <span className="gt-six__eyebrow">Pricing</span>
          <h2 className="gt-six__h2">Fixed price, fixed scope</h2>
          <p className="gt-six__sub">Half on start, half on handover. Scope changes trade something out rather than adding to the invoice.</p>
        </motion.header>
        <PricingTable tiers={TIERS} defaultBilling="monthly" yearlyDiscountLabel="Retainer rate" />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-six__section gt-six__section--faq" id="faq">
        <motion.header className="gt-six__head" {...rise()}>
          <span className="gt-six__eyebrow">FAQs</span>
          <h2 className="gt-six__h2">Before you ask</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="q1" />
      </section>

      <FooterBlocks
        brandName="Studio IX"
        tagline="We build MVPs that turn ideas into investor-ready products."
        statusText="2 slots left this quarter"
        columns={FOOTER}
        newsletter={false}
        copyright="© 2026 Studio IX. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
    </div>
  )
}

export default StudioIxMvpStudioTemplate
