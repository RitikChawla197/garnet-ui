"use client"

import * as React from "react"
import "./meetingiq-sales-ai.css"
import { motion, useReducedMotion } from "motion/react"
import { PillNavbar } from "@/components/ui/pill-navbar"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { StepStoryPlayer, type StoryStep } from "@/components/ui/step-story-player"
import { FeatureOutcomeCards, type FeatureOutcomeItem } from "@/components/ui/feature-outcome-cards"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const STEPS: StoryStep[] = [
  {
    id: "s1",
    tag: "Step one",
    title: "Sync your calendar",
    detail: "Connect the calendar you already live in. Nothing else to configure, and no new place to check.",
  },
  {
    id: "s2",
    tag: "Step two",
    title: "Gather prospect insights",
    detail: "Funding, headcount moves, recent posts and anything your CRM already knows, pulled together per attendee.",
  },
  {
    id: "s3",
    tag: "Step three",
    title: "Get your briefing",
    detail: "A page you can read in ninety seconds, delivered fifteen minutes before the call rather than the night before.",
  },
]

const WHY: FeatureOutcomeItem[] = [
  {
    id: "w1",
    badge: "Timing",
    title: "Fifteen minutes before, not the night before",
    description: "A briefing you read the night before is a briefing you have forgotten. This one arrives while you are opening the link.",
    metric: "15 min",
  },
  {
    id: "w2",
    badge: "Sources",
    title: "Everything already known, in one place",
    description: "Your CRM, the last three emails, their funding round and the post they published this morning — not a generic company profile.",
    metric: "9 sources",
  },
  {
    id: "w3",
    badge: "Length",
    title: "Ninety seconds, then it stops",
    description: "Briefings are capped. If it cannot be said in a page it goes in the appendix, which most people correctly never open.",
    metric: "1 page",
  },
  {
    id: "w4",
    badge: "Privacy",
    title: "Reads your calendar, not your inbox",
    description: "Attendees, titles and public signal. We never index message bodies, and the permission scope says so.",
    metric: "Scoped",
  },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "I used to spend the first four minutes of every call catching up. Now I open knowing who raised what and when.", author: "Dana Whitfield", role: "AE, Verda", verified: true },
  { id: "v2", quote: "The ninety-second cap is the feature. Every other tool gave me six pages I did not read.", author: "Olu Adeyemi", role: "Sales Lead, Midas" },
  { id: "v3", quote: "My rep ramp time went from six weeks to about three. New people walk into calls sounding informed.", author: "Beatriz Alves", role: "VP Sales, Northbound", verified: true },
  { id: "v4", quote: "It caught that a prospect had just hired a VP of Eng. We changed the whole pitch on the way in.", author: "Sam Kirby", role: "AE, Pclub" },
  { id: "v5", quote: "Calendar-only permissions is why legal signed it off in a week instead of a quarter.", author: "Noor Hashimi", role: "RevOps, Halden", verified: true },
]

const FAQS: FaqItem[] = [
  { id: "q1", group: "How it works", question: "How does it gather prospect information?", answer: "Public signal — funding, headcount, posts, news — plus whatever your CRM already holds about the account. Nothing is scraped from private channels and nothing is bought from a data broker." },
  { id: "q2", group: "How it works", question: "How is the briefing delivered?", answer: "Email, Slack or both, fifteen minutes before the meeting starts. There is a web view if you would rather read it there." },
  { id: "q3", group: "How it works", question: "Is there any setup required?", answer: "Connect a calendar. That is the whole of it. CRM connection is optional and makes the briefings better rather than making them work." },
  { id: "q4", group: "Compatibility", question: "Which platforms does it integrate with?", answer: "Google and Microsoft calendars, Salesforce, HubSpot and Pipedrive, with Slack and email for delivery." },
  { id: "q5", group: "Compatibility", question: "What if I have a custom CRM?", answer: "There is an API for pushing account context in. If your CRM can fire a webhook, it can feed a briefing." },
  { id: "q6", group: "Commercial", question: "Is it free to try?", answer: "The beta is free while it is a beta, with no card. When it prices, existing beta accounts keep a founder rate." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Product", links: [{ label: "How it works", href: "#process" }, { label: "Benefits", href: "#benefits" }, { label: "Integrations", href: "#faq" }, { label: "Changelog", href: "#changelog" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }, { label: "Blog", href: "#blog" }] },
  { heading: "Legal", links: [{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }, { label: "Security", href: "#security" }, { label: "DPA", href: "#dpa" }] },
]

const STATS = [
  { value: 4, suffix: " min", label: "Saved per call" },
  { value: 3, suffix: " wks", label: "Faster rep ramp" },
  { value: 92, suffix: "%", label: "Briefings read" },
]

/* ----------------------------------------------------------------- template */

export function MeetingIqSalesAiTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [joined, setJoined] = React.useState(false)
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
    <div className="gt-miq" data-theme="light">
      <PillNavbar
        brand={
          <span className="gt-miq__brand">
            <span className="gt-miq__mark" aria-hidden>
              <svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor">
                <path d="M9 1 3 9h4l-1 6 6-8H8l1-6Z" />
              </svg>
            </span>
            MeetingIQ
          </span>
        }
        links={[
          { label: "Process", href: "#process" },
          { label: "Benefits", href: "#benefits" },
          { label: "Testimonials", href: "#voices" },
          { label: "FAQ", href: "#faq" },
        ]}
        activeHref="#process"
        actions={
          <LetterRollButton href="#join" size="sm">
            Start Now
          </LetterRollButton>
        }
      />

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-miq__hero" id="top">
        <motion.div className="gt-miq__hero-in" {...rise()}>
          <h1 className="gt-miq__h1">
            Stay prepared, close
            <br />
            more deals. Effortlessly.
          </h1>
          <p className="gt-miq__lede">
            An assistant that prepares your sales team for every meeting — with the insight that matters, delivered
            exactly when they need it.
          </p>

          <div className="gt-miq__join" id="join">
            <WaitlistEnvelope
              placeholder="Email address"
              queueNumber="1,204"
              onSubmitEmail={() => setJoined(true)}
            />
            <span className="gt-miq__join-note" aria-live="polite">
              {joined ? "You're on the list — briefing you shortly." : "Free while in beta · No card required"}
            </span>
          </div>
        </motion.div>

        <motion.ul className="gt-miq__stats" {...rise(0.1)}>
          {STATS.map((s) => (
            <li key={s.label} className="gt-miq__stat">
              <span className="gt-miq__stat-value">
                <NumberTicker value={s.value} suffix={s.suffix} />
              </span>
              <span className="gt-miq__stat-label">{s.label}</span>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ---------------------------------------------------------- process */}
      <section className="gt-miq__section" id="process">
        <motion.header className="gt-miq__head gt-miq__head--center" {...rise()}>
          <span className="gt-miq__eyebrow">Process</span>
          <h2 className="gt-miq__h2">How MeetingIQ works</h2>
          <p className="gt-miq__sub">Three steps, and only the first one needs you.</p>
        </motion.header>
        <motion.div className="gt-miq__player" {...rise(0.06)}>
          <StepStoryPlayer steps={STEPS} stepDurationMs={4200} />
        </motion.div>
      </section>

      {/* --------------------------------------------------------- benefits */}
      <section className="gt-miq__band" id="benefits">
        <motion.header className="gt-miq__head gt-miq__head--center" {...rise()}>
          <span className="gt-miq__eyebrow">Benefits</span>
          <h2 className="gt-miq__h2">Why choose us?</h2>
        </motion.header>
        <FeatureOutcomeCards items={WHY} columns={2} revealOnScroll />
      </section>

      {/* ----------------------------------------------------- testimonials */}
      <section className="gt-miq__section" id="voices">
        <motion.header className="gt-miq__head gt-miq__head--center" {...rise()}>
          <span className="gt-miq__eyebrow">Testimonials</span>
          <h2 className="gt-miq__h2">What sales teams are saying</h2>
        </motion.header>
        <TestimonialWall items={VOICES} variant="marquee" rows={2} />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-miq__section gt-miq__section--faq" id="faq">
        <motion.header className="gt-miq__head" {...rise()}>
          <span className="gt-miq__eyebrow">FAQ</span>
          <h2 className="gt-miq__h2">Got a question?</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="q1" />
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-miq__section">
        <CtaBanner
          eyebrow="Get started"
          title="Stay prepared. Close more deals."
          subtitle="Free while in beta. Connect a calendar and the first briefing arrives today."
          primaryLabel="Get Beta Access"
          secondaryLabel="See how it works"
        />
      </section>

      <FooterBlocks
        brandName="MeetingIQ"
        tagline="Briefings for every meeting, fifteen minutes before it starts."
        statusText="In open beta"
        columns={FOOTER}
        newsletter={false}
        copyright="© 2026 MeetingIQ. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
    </div>
  )
}

export default MeetingIqSalesAiTemplate
