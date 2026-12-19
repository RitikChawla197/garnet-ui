"use client"

import * as React from "react"
import "./prodexa-workspace-saas.css"
import { motion, useReducedMotion } from "motion/react"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { PresenceCursors, type PresenceUser } from "@/components/ui/presence-cursors"
import { BrowserWindowMockup } from "@/components/ui/browser-window-mockup"
import { FeatureOutcomeCards, type FeatureOutcomeItem } from "@/components/ui/feature-outcome-cards"
import { IntegrationTile } from "@/components/ui/integration-tile"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { PricingTable, type PricingTier } from "@/components/ui/pricing-table"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const PEOPLE: PresenceUser[] = [
  { id: "u1", name: "Abiola", color: "#0ba5ec", status: "editing the brief" },
  { id: "u2", name: "Dimitri", color: "#8b5cf6", status: "in Roadmap" },
  { id: "u3", name: "Alan", color: "#f97316", status: "reviewing" },
  { id: "u4", name: "Duke", color: "#22c55e", status: "idle" },
]

const FEATURES: FeatureOutcomeItem[] = [
  {
    id: "f1",
    badge: "Collaboration",
    title: "Seamless collaboration",
    description: "Everyone in the same doc, cursors and all, with comments that resolve into decisions rather than threads.",
    metric: "Realtime",
  },
  {
    id: "f2",
    badge: "Time",
    title: "Time management tools",
    description: "Estimates that learn from what the work actually took, so next quarter's plan is built on this quarter's truth.",
    metric: "Auto-estimates",
  },
  {
    id: "f3",
    badge: "Tracking",
    title: "Advanced task tracking",
    description: "Dependencies, blockers and the one view that shows what is actually stopping the release.",
    metric: "Dependency graph",
  },
  {
    id: "f4",
    badge: "Workspaces",
    title: "Customisable workspaces",
    description: "Each team shapes its own board, fields and automations without forking the whole workspace.",
    metric: "Per-team",
  },
]

const INTEGRATIONS = [
  { name: "Slack", description: "Threads into tasks" },
  { name: "GitHub", description: "Branches and PRs" },
  { name: "Figma", description: "Live design embeds" },
  { name: "Linear", description: "Two-way issue sync" },
  { name: "Notion", description: "Docs in context" },
  { name: "Drive", description: "Files without copies" },
  { name: "Calendar", description: "Deadlines that move" },
  { name: "Zoom", description: "Notes back to the task" },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "Replaced three tools. The one that surprised me was the calendar — deadlines move when the work does.", author: "Hana Yildiz", role: "Head of Ops, Verda", verified: true },
  { id: "v2", quote: "The dependency view found a blocker nobody had raised in standup for two weeks.", author: "Caleb Mensah", role: "Engineering Manager, Midas" },
  { id: "v3", quote: "We onboarded 40 people in a morning. Nobody asked where anything was.", author: "Ingrid Sørensen", role: "COO, Northbound", verified: true },
  { id: "v4", quote: "Estimates that learn from actuals sounds like marketing until your planning meeting halves.", author: "Rahul Desai", role: "PM, Pclub" },
  { id: "v5", quote: "Per-team workspaces without forking the whole thing is the feature I did not know I needed.", author: "Marta Nowak", role: "Design Lead, Arbor", verified: true },
  { id: "v6", quote: "Honestly we use a fifth of it. That fifth is worth the whole price.", author: "Tunde Bakare", role: "Founder, Kettle" },
]

const TIERS: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    tagline: "For a team finding its feet.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    ctaLabel: "Start free",
    features: ["Up to 10 people", "Unlimited tasks", "Two workspaces", "Community support"],
  },
  {
    id: "team",
    name: "Team",
    tagline: "For teams that ship on a cadence.",
    monthlyPrice: 12,
    yearlyPrice: 9,
    badge: "Most popular",
    highlighted: true,
    ctaLabel: "Get free demo",
    features: ["Unlimited people", "Dependency tracking", "Auto-estimates", "All integrations", "Priority support"],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "For many teams in one company.",
    monthlyPrice: 24,
    yearlyPrice: 19,
    ctaLabel: "Talk to sales",
    features: ["Everything in Team", "SSO and SCIM", "Audit log", "Custom automations", "Dedicated manager"],
  },
]

const FAQS: FaqItem[] = [
  { id: "q1", group: "Getting started", question: "How long does setup usually take?", answer: "A morning for a single team, including importing from whatever you are leaving. Larger rollouts are usually a week, mostly spent deciding on conventions rather than configuring anything." },
  { id: "q2", group: "Getting started", question: "What if we only need one workspace?", answer: "The free tier covers two, indefinitely, for up to ten people. Plenty of teams never leave it, which is fine by us." },
  { id: "q3", group: "Getting started", question: "Can we import from our current tool?", answer: "Jira, Linear, Asana, Trello and CSV. Dependencies and comment history come across; custom field types may need mapping once." },
  { id: "q4", group: "Commercial", question: "What are the payment terms?", answer: "Monthly or annual, card or invoice. Annual is 25% cheaper and can be cancelled pro rata within the first 30 days." },
  { id: "q5", group: "Commercial", question: "We have a limited budget — can you still work with us?", answer: "The free tier is genuinely usable, and we discount for non-profits and teams under five people. Ask rather than assume." },
  { id: "q6", group: "Commercial", question: "Why not just use a spreadsheet?", answer: "For a handful of tasks, do. The cost of a spreadsheet shows up at the point where two people edit the same row and one of them is wrong for a week." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Features", href: "#features" }, { label: "Integrations", href: "#integrations" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Blog", href: "#blog" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }] },
  { heading: "Resources", links: [{ label: "Docs", href: "#docs" }, { label: "Templates", href: "#templates" }, { label: "Community", href: "#community" }, { label: "Status", href: "#status" }] },
]

const STATS = [
  { value: 48000, suffix: "+", label: "Teams" },
  { value: 2.1, suffix: "M", decimals: 1, label: "Tasks shipped weekly" },
  { value: 99.98, suffix: "%", decimals: 2, label: "Uptime" },
]

/* ------------------------------------------------------------ board screen */

const COLUMNS = [
  { id: "c1", name: "Today", cards: [{ t: "Ship onboarding copy", tag: "Design", tone: "a" }, { t: "Fix sync retry", tag: "Eng", tone: "b" }] },
  { id: "c2", name: "In progress", cards: [{ t: "Dependency view", tag: "Eng", tone: "b" }, { t: "Q1 roadmap", tag: "Plan", tone: "c" }] },
  { id: "c3", name: "Review", cards: [{ t: "Pricing page", tag: "Design", tone: "a" }] },
]

function BoardScreen() {
  return (
    <div className="gt-prd__board">
      {COLUMNS.map((col) => (
        <div key={col.id} className="gt-prd__col">
          <span className="gt-prd__col-name">{col.name}</span>
          {col.cards.map((c) => (
            <span key={c.t} className="gt-prd__card" data-tone={c.tone}>
              <span className="gt-prd__card-tag">{c.tag}</span>
              {c.t}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- template */

export function ProdexaWorkspaceSaasTemplate() {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { type: "spring" as const, stiffness: 230, damping: 30, delay },
        }

  return (
    <div className="gt-prd" data-theme="light">
      {/* -------------------------------------------------------------- nav */}
      <header className="gt-prd__nav">
        <a className="gt-prd__brand" href="#top">
          <span className="gt-prd__mark" aria-hidden />
          Prodexa
        </a>
        <nav className="gt-prd__links" aria-label="Primary">
          {[["Features", "#features"], ["Integrations", "#integrations"], ["Pricing", "#pricing"], ["FAQ", "#faq"]].map(([l, h]) => (
            <a key={l} href={h} className="gt-prd__link">
              {l}
            </a>
          ))}
        </nav>
        <div className="gt-prd__nav-actions">
          <a className="gt-prd__signin" href="#signin">
            Sign in
          </a>
          <LetterRollButton href="#demo" size="sm">
            Get free demo
          </LetterRollButton>
        </div>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-prd__hero" id="top">
        {/* The cursors are the whole idea of the product, so they run behind
            the copy rather than in a card below it. */}
        <div className="gt-prd__cursors" aria-hidden>
          <PresenceCursors users={PEOPLE} />
        </div>

        <motion.div className="gt-prd__hero-in" {...rise()}>
          <h1 className="gt-prd__h1">
            Think, plan, and track
            <br />
            <span className="gt-prd__h1-dim">all in one place</span>
          </h1>
          <p className="gt-prd__lede">Manage the work and the people doing it, without a third tool to reconcile them.</p>
          <div className="gt-prd__cta">
            <LetterRollButton href="#demo" size="lg">
              Get free demo
            </LetterRollButton>
            <LetterRollButton href="#features" size="lg" variant="outline">
              See features
            </LetterRollButton>
          </div>
        </motion.div>
      </section>

      {/* ---------------------------------------------------------- product */}
      <section className="gt-prd__product">
        <motion.div className="gt-prd__product-in" {...rise()}>
          {/* A browser frame, not a tablet: a kanban board is a desktop view,
              and a portrait tablet makes three columns unreadable. */}
          <BrowserWindowMockup url="app.prodexa.com/board" tabs={["Board", "Roadmap", "Docs"]}>
            <BoardScreen />
          </BrowserWindowMockup>
        </motion.div>
        <motion.ul className="gt-prd__stats" {...rise(0.08)}>
          {STATS.map((s) => (
            <li key={s.label} className="gt-prd__stat">
              <span className="gt-prd__stat-value">
                <NumberTicker value={s.value} suffix={s.suffix} decimals={s.decimals} />
              </span>
              <span className="gt-prd__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* --------------------------------------------------------- features */}
      <section className="gt-prd__section" id="features">
        <motion.header className="gt-prd__head gt-prd__head--center" {...rise()}>
          <span className="gt-prd__eyebrow">Features</span>
          <h2 className="gt-prd__h2">Solve your team&rsquo;s biggest challenges</h2>
          <p className="gt-prd__sub">Four things that keep a plan honest once more than five people touch it.</p>
        </motion.header>
        <FeatureOutcomeCards items={FEATURES} columns={2} revealOnScroll />
      </section>

      {/* ----------------------------------------------------- integrations */}
      <section className="gt-prd__band" id="integrations">
        <motion.header className="gt-prd__head gt-prd__head--center" {...rise()}>
          <span className="gt-prd__eyebrow">Integrations</span>
          <h2 className="gt-prd__h2">Connect the tools you already use</h2>
        </motion.header>
        <motion.div className="gt-prd__integrations" {...rise(0.06)}>
          {INTEGRATIONS.map((i) => (
            <IntegrationTile key={i.name} name={i.name} description={i.description} layout="row" href="#integrations" />
          ))}
        </motion.div>
      </section>

      {/* ----------------------------------------------------- testimonials */}
      <section className="gt-prd__section">
        <motion.header className="gt-prd__head gt-prd__head--center" {...rise()}>
          <span className="gt-prd__eyebrow">Customers</span>
          <h2 className="gt-prd__h2">People just like you are already using Prodexa</h2>
        </motion.header>
        <TestimonialWall items={VOICES} variant="marquee" rows={2} />
      </section>

      {/* ---------------------------------------------------------- pricing */}
      <section className="gt-prd__band" id="pricing">
        <motion.header className="gt-prd__head gt-prd__head--center" {...rise()}>
          <span className="gt-prd__eyebrow">Pricing</span>
          <h2 className="gt-prd__h2">Simple pricing plans</h2>
          <p className="gt-prd__sub">Annual is 25% cheaper and cancellable pro rata in the first 30 days.</p>
        </motion.header>
        <PricingTable tiers={TIERS} defaultBilling="monthly" yearlyDiscountLabel="Save 25%" />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-prd__section gt-prd__section--faq" id="faq">
        <motion.header className="gt-prd__head" {...rise()}>
          <span className="gt-prd__eyebrow">FAQ</span>
          <h2 className="gt-prd__h2">Got a question?</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="q1" />
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-prd__section" id="demo">
        <CtaBanner
          eyebrow="Get started"
          title="Boost productivity and streamline your workflow"
          subtitle="Free for up to ten people, with no card and no trial clock."
          primaryLabel="Get free demo"
          secondaryLabel="Start free"
        />
      </section>

      <FooterBlocks
        brandName="Prodexa"
        tagline="Think, plan and track all in one place."
        statusText="All systems operational"
        columns={FOOTER}
        newsletter
        newsletterPlaceholder="Product notes, monthly"
        copyright="© 2026 Prodexa. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
    </div>
  )
}

export default ProdexaWorkspaceSaasTemplate
