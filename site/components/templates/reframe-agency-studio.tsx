"use client"

import * as React from "react"
import "./reframe-agency-studio.css"
import { motion, useReducedMotion } from "motion/react"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { LogoWall, type LogoWallItem } from "@/components/ui/logo-wall"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { FeatureOutcomeCards, type FeatureOutcomeItem } from "@/components/ui/feature-outcome-cards"
import { CaseStudyResultCard } from "@/components/ui/case-study-result-card"
import { CtaBanner } from "@/components/ui/cta-banner"
import { PricingTable, type PricingTier } from "@/components/ui/pricing-table"
import { NumberedInquiryForm, type InquiryField } from "@/components/ui/numbered-inquiry-form"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const CLIENTS: LogoWallItem[] = [
  { id: "l1", name: "Lexos", note: "Developer tools" },
  { id: "l2", name: "Oddsmith", note: "Sports AI" },
  { id: "l3", name: "Verda", note: "Commerce" },
  { id: "l4", name: "Northbound", note: "Logistics" },
  { id: "l5", name: "Palisade", note: "Fintech" },
  { id: "l6", name: "Kettle", note: "Hospitality" },
  { id: "l7", name: "Arbor", note: "Climate" },
  { id: "l8", name: "Mast", note: "Marine data" },
]

const QUOTES: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "They shipped high-performing, beautifully designed pages at a pace our in-house team could not match — and left us a system we could keep building on.",
    author: "Dara Mensah",
    role: "Head of Growth, Lexos",
    verified: true,
  },
  {
    id: "t2",
    quote:
      "The rebuild paid for itself in the first quarter. What surprised me was how much of the win came from decisions we would never have thought to question.",
    author: "Ines Okafor",
    role: "Founder, Verda",
    verified: true,
  },
  {
    id: "t3",
    quote:
      "Two weeks from kickoff we had something in front of real users. Every agency before this one spent two weeks on a deck.",
    author: "Tom Brandt",
    role: "CPO, Northbound",
  },
  {
    id: "t4",
    quote: "They argued with us about the pricing page for a day and a half. They were right, and conversion went up 60%.",
    author: "Priya Raman",
    role: "CEO, Palisade",
    verified: true,
  },
  {
    id: "t5",
    quote: "Clear communication, no retainer theatre, and the work landed when they said it would.",
    author: "Samuel Addo",
    role: "COO, Kettle",
  },
  {
    id: "t6",
    quote: "We came for a landing page and stayed for the product team. Three years now.",
    author: "Lena Fischer",
    role: "VP Product, Arbor",
    verified: true,
  },
]

const SERVICES: FeatureOutcomeItem[] = [
  {
    id: "s1",
    badge: "01",
    title: "Product Design",
    description: "Interface and experience design for products people return to — research, flows, prototypes, the system behind them.",
    metric: "4 disciplines",
  },
  {
    id: "s2",
    badge: "02",
    title: "Web Development",
    description: "Custom applications built to your constraints, not a template's. Frontend, backend, integrations and the maintenance after.",
    metric: "Full stack",
  },
  {
    id: "s3",
    badge: "03",
    title: "Conversion Rate Optimization",
    description: "Landing pages designed around a single decision, then tested until the numbers agree with the hypothesis.",
    metric: "A/B tested",
  },
  {
    id: "s4",
    badge: "04",
    title: "Technical SEO",
    description: "Structure, speed and content that search engines can actually read — including the programmatic pages nobody wants to hand-write.",
    metric: "Programmatic",
  },
]

const SKILLS: Record<string, string[]> = {
  s1: ["App Design", "Web Design", "UX Research", "Prototyping"],
  s2: ["Frontend", "Backend", "API Integration", "Maintenance"],
  s3: ["Heatmaps", "A/B Testing", "Landing Pages", "Funnel Audit"],
  s4: ["Technical SEO", "Content", "Link Building", "Programmatic"],
}

const WORK = [
  {
    client: "Lexos",
    categories: ["Developer Tool", "Design"],
    summary:
      "Rebuilt the landing page around a single activation decision and shipped a dashboard that holds up under real data volume, with the affiliate programme wired in.",
    statValue: "40%",
    statLabel: "faster page loads",
    deliverables: ["Landing Page Redesign", "Dashboard Development", "Affiliate System"],
    href: "#lexos",
  },
  {
    client: "Oddsmith",
    categories: ["AI Insights", "Betting"],
    summary:
      "Designed and built a prediction model that forecasts match outcomes, then wrapped it in an application that makes the reasoning legible rather than magic.",
    statValue: "85%",
    statLabel: "prediction accuracy",
    deliverables: ["Algorithm Design", "Prediction Model", "Web App"],
    href: "#oddsmith",
  },
  {
    client: "Verda",
    categories: ["Commerce", "CRO"],
    summary:
      "Collapsed a four-step checkout into one and removed every field that was not load-bearing. The drop-off between cart and payment more than halved.",
    statValue: "2.4x",
    statLabel: "checkout completion",
    deliverables: ["Checkout Rebuild", "A/B Testing", "Design System"],
    href: "#verda",
  },
  {
    client: "Palisade",
    categories: ["Fintech"],
    summary:
      "Took a pricing page that explained the product and replaced it with one that sold it — three tiers, one recommendation, and the maths shown rather than claimed.",
    statValue: "+60%",
    statLabel: "trial starts",
    deliverables: ["Pricing Strategy", "Page Design", "Copywriting"],
    href: "#palisade",
  },
]

const TIERS: PricingTier[] = [
  {
    id: "sprint",
    name: "Design Sprint",
    tagline: "One problem, one week, one answer.",
    monthlyPrice: 4800,
    yearlyPrice: 4800,
    ctaLabel: "Book a sprint",
    features: [
      "One week, fixed scope",
      "Research, concepts and a tested prototype",
      "Daily async updates",
      "Everything handed over in Figma",
    ],
  },
  {
    id: "team",
    name: "On-Demand Product Team",
    tagline: "A senior design and build team without the overhead.",
    monthlyPrice: 1999,
    yearlyPrice: 1599,
    badge: "Most picked",
    highlighted: true,
    ctaLabel: "Subscribe Now",
    features: [
      "2–3 tasks in flight each week",
      "Every service in one package",
      "Pause or cancel any month",
      "Shared channel, optional biweekly calls",
      "As many stakeholders or brands as you need",
    ],
  },
  {
    id: "build",
    name: "Full Build",
    tagline: "Scoped engagement for a product going to market.",
    monthlyPrice: 9500,
    yearlyPrice: 7900,
    ctaLabel: "Start a scope",
    features: [
      "Discovery, design and development",
      "Dedicated team for the engagement",
      "Staged delivery against milestones",
      "Thirty days of post-launch support",
    ],
  },
]

const QUESTIONS: InquiryField[] = [
  { id: "name", label: "What's your name?", required: true, placeholder: "Ada Lovelace" },
  { id: "email", label: "What's your email?", type: "email", required: true, placeholder: "you@company.com" },
  {
    id: "services",
    label: "What services are you looking for?",
    type: "choice",
    required: true,
    options: ["Product Design", "Web Development", "Conversion Rate Optimization", "Technical SEO", "Not sure yet"],
  },
  { id: "message", label: "Your message", type: "textarea", required: true, placeholder: "A line or two about what you're building" },
]

const FOOTER: FooterColumn[] = [
  {
    heading: "Services",
    links: [
      { label: "Product Design", href: "#s1" },
      { label: "Web Development", href: "#s2" },
      { label: "Conversion Rate Optimization", href: "#s3" },
      { label: "Technical SEO", href: "#s4" },
    ],
  },
  {
    heading: "Studio",
    links: [
      { label: "About", href: "#about" },
      { label: "Selected Work", href: "#work" },
      { label: "Pricing", href: "#pricing" },
      { label: "Journal", href: "#journal" },
    ],
  },
  {
    heading: "Contact",
    links: [
      { label: "hello@reframe.example", href: "#contact" },
      { label: "Book an intro call", href: "#contact" },
      { label: "Accra, Ghana", href: "#contact" },
    ],
  },
]

const NAV = [
  ["About", "#about"],
  ["Services", "#services"],
  ["Work", "#work"],
  ["Pricing", "#pricing"],
  ["Journal", "#journal"],
] as const

/* ----------------------------------------------------------------- template */

export function ReframeAgencyStudioTemplate() {
  const reduced = Boolean(useReducedMotion())
  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.25 } }
      : {
          initial: { opacity: 0, y: 26 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { type: "spring" as const, stiffness: 240, damping: 30, delay },
        }

  return (
    <div className="gt-rfm" data-theme="light">
      {/* -------------------------------------------------------------- nav */}
      <header className="gt-rfm__nav">
        <a className="gt-rfm__brand" href="#top">
          <span className="gt-rfm__mark" aria-hidden />
          Reframe
        </a>
        <nav className="gt-rfm__links" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <a key={label} href={href} className="gt-rfm__link">
              {label}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#contact" size="sm">
          Book A Call
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-rfm__hero" id="top">
        <motion.div className="gt-rfm__hero-in" {...rise()}>
          <AnnouncementPill badge="New" label="Revamped site helps Lexos grow by ~23%" href="#lexos" />
          <h1 className="gt-rfm__h1">
            Stunning products
            <br />
            built from the ground up
          </h1>
          <p className="gt-rfm__lede">
            Reframe is a design-led product studio shaping the next wave of software for founders who would rather ship than
            deliberate.
          </p>
          <div className="gt-rfm__cta">
            <LetterRollButton href="#contact" size="lg">
              Book Intro Call
            </LetterRollButton>
            <LetterRollButton href="#work" size="lg" variant="outline">
              Our Work
            </LetterRollButton>
          </div>
        </motion.div>
      </section>

      {/* ------------------------------------------------------------ logos */}
      <section className="gt-rfm__band">
        <LogoWall heading="Trusted by 24+ startups and businesses for design and development" items={CLIENTS} columns={4} />
      </section>

      {/* ------------------------------------------------------ testimonials */}
      <section className="gt-rfm__section" id="about">
        <motion.header className="gt-rfm__head" {...rise()}>
          <span className="gt-rfm__eyebrow">Clients</span>
          <h2 className="gt-rfm__h2">Powering ambitious teams worldwide</h2>
        </motion.header>
        <TestimonialWall items={QUOTES} variant="marquee" rows={2} />
      </section>

      {/* --------------------------------------------------------- services */}
      <section className="gt-rfm__section" id="services">
        <motion.header className="gt-rfm__head" {...rise()}>
          <span className="gt-rfm__eyebrow">All services</span>
          <h2 className="gt-rfm__h2">Our solutions for your digital growth</h2>
          <p className="gt-rfm__sub">
            Four practices, one team. Most engagements use two or three of them at once.
          </p>
        </motion.header>

        <FeatureOutcomeCards items={SERVICES} columns={2} revealOnScroll />

        <motion.ul className="gt-rfm__skills" {...rise(0.08)}>
          {SERVICES.map((s) => (
            <li key={s.id} className="gt-rfm__skill-group">
              <span className="gt-rfm__skill-head">{s.title}</span>
              <span className="gt-rfm__skill-chips">
                {SKILLS[s.id].map((k) => (
                  <span key={k} className="gt-rfm__chip">
                    {k}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ------------------------------------------------------------- work */}
      <section className="gt-rfm__section" id="work">
        <motion.header className="gt-rfm__head" {...rise()}>
          <span className="gt-rfm__eyebrow">Work</span>
          <h2 className="gt-rfm__h2">Selected works</h2>
          <p className="gt-rfm__sub">
            Every engagement below is listed by the number it moved, not by the screenshot it produced.
          </p>
        </motion.header>

        <div className="gt-rfm__work">
          {WORK.map((w, i) => (
            <CaseStudyResultCard key={w.client} {...w} index={i} />
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-rfm__band gt-rfm__band--cta">
        <CtaBanner
          eyebrow="Explore all projects"
          title="Join 20+ startups already growing with us"
          subtitle="Premium design and development, on a subscription you can pause."
          primaryLabel="Book A Call"
          secondaryLabel="See pricing"
        />
      </section>

      {/* ---------------------------------------------------------- pricing */}
      <section className="gt-rfm__section" id="pricing">
        <motion.header className="gt-rfm__head" {...rise()}>
          <span className="gt-rfm__eyebrow">Simple pricing</span>
          <h2 className="gt-rfm__h2">Cheaper than churned users</h2>
          <p className="gt-rfm__sub">
            From a one-week sprint to a full product team. Unlimited requests, fast delivery, no long-term commitment.
          </p>
        </motion.header>
        <PricingTable tiers={TIERS} defaultBilling="monthly" yearlyDiscountLabel="Save 20%" />
      </section>

      {/* ---------------------------------------------------------- contact */}
      <section className="gt-rfm__section gt-rfm__section--contact" id="contact">
        <motion.div className="gt-rfm__contact" {...rise()}>
          <div className="gt-rfm__contact-copy">
            <span className="gt-rfm__eyebrow">Get in touch</span>
            <h2 className="gt-rfm__h2">Get your project estimate for free</h2>
            <p className="gt-rfm__sub">
              Four questions. No discovery call required to get a number back.
            </p>
          </div>
          <NumberedInquiryForm
            fields={QUESTIONS}
            note="We usually respond within a few days."
            submitLabel="Submit & Book A Call"
          />
        </motion.div>
      </section>

      {/* ----------------------------------------------------------- footer */}
      <FooterBlocks
        brandName="Reframe"
        tagline="A design-led product studio. We build, scale and grow your startup."
        statusText="Taking projects for Q1"
        columns={FOOTER}
        newsletter
        newsletterPlaceholder="Get the monthly note"
        copyright="© 2026 Reframe Labs. A Garnet UI template."
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
      />
    </div>
  )
}

export default ReframeAgencyStudioTemplate
