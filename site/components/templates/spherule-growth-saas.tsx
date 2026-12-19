"use client"

import * as React from "react"
import "./spherule-growth-saas.css"
import { motion, useReducedMotion } from "motion/react"
import { PromoBar } from "@/components/ui/promo-bar"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { FloatingProofBadges, type ProofBadge } from "@/components/ui/floating-proof-badges"
import { FeatureOutcomeCards, type FeatureOutcomeItem } from "@/components/ui/feature-outcome-cards"
import { CaseStudyResultCard } from "@/components/ui/case-study-result-card"
import { PricingTable, type PricingTier } from "@/components/ui/pricing-table"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { NumberTicker } from "@/components/ui/number-ticker"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const BADGES: ProofBadge[] = [
  { id: "p1", value: "33", icon: "heart", x: -2, y: 16, scale: 1.05 },
  { id: "p2", value: "9", icon: "person", x: 80, y: 5 },
  { id: "p3", value: "99", icon: "comment", x: 88, y: 42, scale: 0.95 },
  { id: "p4", value: "91K", icon: "heart", x: -4, y: 64, scale: 1.12 },
  { id: "p5", value: "4.9", icon: "star", x: 70, y: 82, scale: 0.9 },
]

const WHY: FeatureOutcomeItem[] = [
  {
    id: "w1",
    badge: "No bots",
    title: "Real people, not inflated numbers",
    description:
      "Every follower is a genuine account. Nothing is purchased, nothing is generated, and nothing disappears in the next platform sweep.",
    metric: "100% real",
  },
  {
    id: "w2",
    badge: "Targeting",
    title: "Precise audience matching",
    description:
      "Pick the interests, locations and account types you want to reach, and the engine works that segment rather than the whole platform.",
    metric: "28 filters",
  },
  {
    id: "w3",
    badge: "Safety",
    title: "Inside the platform's limits",
    description:
      "Activity is paced beneath documented rate limits, so the account grows without collecting the restrictions that usually follow.",
    metric: "0 flags",
  },
  {
    id: "w4",
    badge: "Insight",
    title: "Reporting you can act on",
    description:
      "Daily movement broken down by segment and content type, so you can see which posts actually brought the audience in.",
    metric: "Daily",
  },
]

const STEPS = [
  { n: "1", title: "Sign up and connect your account", detail: "Link the account from a secure dashboard. No password is stored and access can be revoked at any time." },
  { n: "2", title: "Select the audience you want", detail: "Add the interests, competitors and locations that describe the people you are trying to reach." },
  { n: "3", title: "Watch the account grow", detail: "Engagement runs on your behalf at a safe pace. You keep posting; the reach compounds." },
]

const STORIES = [
  {
    client: "Jane D.",
    categories: ["Creator", "Lifestyle"],
    summary:
      "Posted three times a week to an audience that had stopped growing. Targeting was narrowed to four interest clusters and the account compounded from there.",
    statValue: "100K",
    statLabel: "followers in 6 months",
    deliverables: ["Audience research", "Interest targeting", "Weekly reporting"],
    href: "#jane",
  },
  {
    client: "John D.",
    categories: ["Coach", "Fitness"],
    summary:
      "Already had the content but none of the distribution. Switching from broad reach to competitor-adjacent audiences changed the curve within a fortnight.",
    statValue: "100K",
    statLabel: "followers in 46 days",
    deliverables: ["Competitor mapping", "Engagement pacing", "Content review"],
    href: "#john",
  },
]

const TIERS: PricingTier[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "For individuals getting started.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    ctaLabel: "Start free",
    features: ["One connected account", "Basic interest targeting", "Weekly summary", "Community support"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For creators growing on purpose.",
    monthlyPrice: 49,
    yearlyPrice: 39,
    badge: "Most popular",
    highlighted: true,
    ctaLabel: "Start 7-day trial",
    features: [
      "Three connected accounts",
      "All 28 targeting filters",
      "Daily reporting by segment",
      "Competitor audience mapping",
      "Priority support",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "For agencies running many accounts.",
    monthlyPrice: 149,
    yearlyPrice: 119,
    ctaLabel: "Talk to us",
    features: ["Fifteen connected accounts", "Client reporting and exports", "Shared workspace", "Dedicated manager"],
  },
]

const FAQS: FaqItem[] = [
  { id: "f1", group: "Getting started", question: "Does it actually work?", answer: "It works for accounts that are already posting. The engine finds the right people and puts your existing content in front of them; it cannot make thin content perform." },
  { id: "f2", group: "Getting started", question: "How long until I see movement?", answer: "Most accounts see the first measurable change inside two weeks. Compounding takes longer and depends on how often you post." },
  { id: "f3", group: "Safety", question: "Is my account at risk?", answer: "Activity is paced beneath the platform's documented rate limits and spread across the day. We have not had an account restricted for activity run through the dashboard." },
  { id: "f4", group: "Safety", question: "Do you store my password?", answer: "No. Access is granted through the platform's own authorisation flow and can be revoked from your settings at any time without contacting us." },
  { id: "f5", group: "Billing", question: "Can I cancel?", answer: "Any time, from the dashboard. There is a seven-day money-back guarantee on first subscriptions, no questions asked." },
  { id: "f6", group: "Billing", question: "What happens to my followers if I stop?", answer: "They stay. Everything gained is a real account that chose to follow you; nothing is withdrawn when the subscription ends." },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "I can't take any credit for the last 40,000 — I just kept posting and the right people kept showing up.", author: "Maren Baptista", role: "@marenbaptista", verified: true },
  { id: "v2", quote: "The targeting filters are the whole product. Everything else is a dashboard around them.", author: "Devon Ray", role: "@devonray" },
  { id: "v3", quote: "Six weeks in and my engagement rate went up, not down. That is the part I did not expect.", author: "Aisha Kone", role: "@aishakone", verified: true },
  { id: "v4", quote: "I run eleven client accounts through this. The reporting alone saves me a day a week.", author: "Luca Moretti", role: "@lucamoretti" },
  { id: "v5", quote: "No bots, no weird spikes, no follower count that drops overnight. It just grows.", author: "Hana Petrova", role: "@hanapetrova", verified: true },
  { id: "v6", quote: "Cancelled after three months because I'd hit my goal. Kept every follower.", author: "Theo Lindqvist", role: "@theolindqvist" },
]

const FOOTER: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Results", href: "#results" }, { label: "Changelog", href: "#changelog" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Reviews", href: "#reviews" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }] },
  { heading: "Resources", links: [{ label: "Help centre", href: "#help" }, { label: "Safety", href: "#safety" }, { label: "API", href: "#api" }, { label: "Status", href: "#status" }] },
]

const NAV = [["About", "#about"], ["Features", "#features"], ["Results", "#results"], ["Reviews", "#reviews"], ["Pricing", "#pricing"], ["FAQ", "#faq"]] as const

/* ----------------------------------------------------------------- template */

export function SpheruleGrowthSaasTemplate() {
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
    <div className="gt-sph" data-theme="light">
      <PromoBar
        message="Try Spherule 14 days for free, no credit card required"
        ctaLabel="Start trial"
        ctaHref="#pricing"
      />

      {/* -------------------------------------------------------------- nav */}
      <header className="gt-sph__nav">
        <a className="gt-sph__brand" href="#top">
          <span className="gt-sph__mark" aria-hidden />
          Spherule
        </a>
        <nav className="gt-sph__links" aria-label="Primary">
          {NAV.map(([l, h]) => (
            <a key={l} href={h} className="gt-sph__link">
              {l}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#pricing" size="sm">
          Start 7-Day Free Trial
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-sph__hero" id="top">
        <motion.div className="gt-sph__hero-copy" {...rise()}>
          <AnnouncementPill badge="v2.1.1" label="AI Copilot now available" href="#features" />
          <h1 className="gt-sph__h1">
            The #1 SaaS tool
            <br />
            for Instagram growth
          </h1>
          <p className="gt-sph__lede">
            Gain real, targeted followers with a platform that works your audience instead of inflating a number.
          </p>
          <div className="gt-sph__cta">
            <LetterRollButton href="#pricing" size="lg">
              Start 7-Day Free Trial
            </LetterRollButton>
            <LetterRollButton href="#results" size="lg" variant="outline">
              See Results
            </LetterRollButton>
          </div>
          <p className="gt-sph__microcopy">No credit card required · Cancel any time</p>
        </motion.div>

        <motion.div className="gt-sph__hero-art" {...rise(0.1)}>
          <FloatingProofBadges badges={BADGES} driftSeconds={6} driftPx={11}>
            <div className="gt-sph__subject" role="img" aria-label="Creator account growing">
              <span className="gt-sph__subject-ring" aria-hidden />
              <span className="gt-sph__subject-inner">
                <span className="gt-sph__subject-count">
                  <NumberTicker value={91400} />
                </span>
                <span className="gt-sph__subject-label">followers</span>
              </span>
            </div>
          </FloatingProofBadges>
        </motion.div>
      </section>

      {/* ---------------------------------------------------------- reasons */}
      <section className="gt-sph__section" id="features">
        <motion.header className="gt-sph__head" {...rise()}>
          <span className="gt-sph__eyebrow">Why use Spherule?</span>
          <h2 className="gt-sph__h2">Growth you can keep</h2>
          <p className="gt-sph__sub">Four things that separate an audience from a follower count.</p>
        </motion.header>
        <FeatureOutcomeCards items={WHY} columns={2} revealOnScroll />
      </section>

      {/* ------------------------------------------------------------ steps */}
      <section className="gt-sph__band">
        <motion.header className="gt-sph__head gt-sph__head--center" {...rise()}>
          <span className="gt-sph__eyebrow">How does it work?</span>
          <h2 className="gt-sph__h2">Three steps, then it runs</h2>
        </motion.header>
        <ol className="gt-sph__steps">
          {STEPS.map((s, i) => (
            <motion.li key={s.n} className="gt-sph__step" {...rise(i * 0.08)}>
              <span className="gt-sph__step-n">{s.n}</span>
              <span className="gt-sph__step-title">{s.title}</span>
              <span className="gt-sph__step-detail">{s.detail}</span>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------- results */}
      <section className="gt-sph__section" id="results">
        <motion.header className="gt-sph__head" {...rise()}>
          <span className="gt-sph__eyebrow">Success stories</span>
          <h2 className="gt-sph__h2">What the curve looks like</h2>
        </motion.header>
        <div className="gt-sph__stories">
          {STORIES.map((s, i) => (
            <CaseStudyResultCard key={s.client} {...s} index={i} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- pricing */}
      <section className="gt-sph__section" id="pricing">
        <motion.header className="gt-sph__head gt-sph__head--center" {...rise()}>
          <span className="gt-sph__eyebrow">Pricing plans</span>
          <h2 className="gt-sph__h2">Grow risk free</h2>
          <p className="gt-sph__sub">Seven-day money-back guarantee on every first subscription.</p>
        </motion.header>
        <PricingTable tiers={TIERS} defaultBilling="monthly" yearlyDiscountLabel="Save 20%" />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-sph__section gt-sph__section--faq" id="faq">
        <motion.header className="gt-sph__head" {...rise()}>
          <span className="gt-sph__eyebrow">Let us answer some questions</span>
          <h2 className="gt-sph__h2">Frequently asked questions</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="f1" />
      </section>

      {/* ---------------------------------------------------------- reviews */}
      <section className="gt-sph__band" id="reviews">
        <motion.header className="gt-sph__head gt-sph__head--center" {...rise()}>
          <span className="gt-sph__stat">
            <NumberTicker value={2000} suffix="+" />
          </span>
          <h2 className="gt-sph__h2">Creators growing faster on social</h2>
          <p className="gt-sph__sub">Don&apos;t take our word for it.</p>
        </motion.header>
        <TestimonialWall items={VOICES} variant="marquee" rows={2} />
      </section>

      {/* ----------------------------------------------------------- footer */}
      <section className="gt-sph__final">
        <motion.div className="gt-sph__final-in" {...rise()}>
          <h2 className="gt-sph__h2">Experience rapid follower growth</h2>
          <p className="gt-sph__sub">Fourteen days free. Keep every follower you gain.</p>
          <LetterRollButton href="#pricing" size="lg">
            Start My Growth
          </LetterRollButton>
        </motion.div>
      </section>

      <FooterBlocks
        brandName="Spherule"
        tagline="Real, targeted audience growth for people who already make the work."
        statusText="All systems operational"
        columns={FOOTER}
        newsletter
        newsletterPlaceholder="Growth tips, monthly"
        copyright="© 2026 Spherule. A Garnet UI template."
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
      />
    </div>
  )
}

export default SpheruleGrowthSaasTemplate
