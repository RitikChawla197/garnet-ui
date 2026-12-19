"use client"

import * as React from "react"
import "./galileo-fintech-waitlist.css"
import { motion, useReducedMotion } from "motion/react"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { ScribbleAnnotation } from "@/components/ui/scribble-annotation"
import { AvatarGroup, type AvatarMember } from "@/components/ui/avatar-group"
import { NumberTicker } from "@/components/ui/number-ticker"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { AlternatingFeatureRows, type FeatureRowItem } from "@/components/ui/alternating-feature-rows"
import { BentoFeatureShowcase, type BentoShowcaseCard } from "@/components/ui/bento-feature-showcase"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const JOINERS: AvatarMember[] = [
  { id: "a1", name: "Amara Osei", initials: "AO", color: "#ffc815", presence: "online" },
  { id: "a2", name: "Tobi Lawal", initials: "TL", color: "#5d60f7" },
  { id: "a3", name: "Mei Chen", initials: "MC", color: "#22c55e", presence: "online" },
  { id: "a4", name: "Jonas Weiss", initials: "JW", color: "#f97316" },
  { id: "a5", name: "Sara Haddad", initials: "SH", color: "#0ba5ec" },
]

const panel = (label: string, tint: string) => (
  <div className="gt-gal__panel" style={{ ["--p" as string]: tint }}>
    <span className="gt-gal__panel-label">{label}</span>
  </div>
)

const ROWS: FeatureRowItem[] = [
  {
    id: "r1",
    eyebrow: "Mobile money",
    title: "Mobile money meets global shopping",
    description:
      "Spend a mobile-money balance anywhere a card works. No conversion dance, no second app, and no explaining to a checkout page what your wallet is.",
    bullets: ["Virtual card from any wallet", "Mid-market rate at checkout", "Settles back in local currency"],
    ctaLabel: "See how it works",
    href: "#how",
    media: panel("Wallet", "#ffc815"),
  },
  {
    id: "r2",
    eyebrow: "Transfers",
    title: "Payments made easy with Galileo",
    description:
      "Send to a phone number, a handle or an account. The recipient picks how it lands, which is the part every other transfer app decides for them.",
    bullets: ["Phone, handle or account", "Recipient chooses the rail", "Fee shown before you send"],
    ctaLabel: "See the rates",
    href: "#rates",
    media: panel("Send", "#5d60f7"),
  },
]

const BENTO: BentoShowcaseCard[] = [
  { id: "b1", kind: "metrics", badge: "Spend", title: "Virtual cards in seconds", description: "Freeze, rename or bin a card without calling anyone.", colSpan: 1 },
  { id: "b2", kind: "radar", badge: "Insight", title: "Where it actually went", description: "Spend by merchant and category, including the subscriptions you forgot.", colSpan: 1 },
  { id: "b3", kind: "nodes", badge: "Transfers", title: "Send to 40 countries", description: "The fee is shown before you commit, not after.", colSpan: 2 },
  { id: "b4", kind: "checks", badge: "Safety", title: "Freeze from the lock screen", description: "One tap, no sign-in, works offline.", colSpan: 1 },
  { id: "b5", kind: "terminal", badge: "Savings", title: "Round-ups that compound", description: "Spare change into a pot that pays interest.", colSpan: 1 },
]

const FAQS: FaqItem[] = [
  { id: "q1", group: "Getting started", question: "How long is the waitlist?", answer: "We are letting in a few thousand a week by country, starting with the ones where mobile money is already the default. You will get a date rather than a vague thank-you." },
  { id: "q2", group: "Getting started", question: "What do I need to sign up?", answer: "A phone number and a government ID. Verification usually takes under three minutes and never asks you to post anything." },
  { id: "q3", group: "Money", question: "What does it cost?", answer: "No monthly fee. Transfers carry a fee shown before you send, and card spending uses the mid-market rate with no markup." },
  { id: "q4", group: "Money", question: "Which currencies are supported?", answer: "Eleven at launch, covering most of West and East Africa plus the euro, pound and dollar. More as licences land, not before." },
  { id: "q5", group: "Safety", question: "Is my money protected?", answer: "Funds are held with regulated partner banks, segregated from ours. We are not a bank and we do not pretend to be one." },
  { id: "q6", group: "Safety", question: "What happens if I lose my phone?", answer: "Freeze every card from the web, or from any other device you have signed in on. A new device needs the ID check again." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Features", href: "#features" }, { label: "Benefits", href: "#benefits" }, { label: "Rates", href: "#rates" }, { label: "Security", href: "#security" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Blog", href: "#blog" }, { label: "Careers", href: "#careers" }, { label: "Press", href: "#press" }] },
  { heading: "Legal", links: [{ label: "Terms", href: "#terms" }, { label: "Privacy", href: "#privacy" }, { label: "Licences", href: "#licences" }, { label: "Complaints", href: "#complaints" }] },
]

/* ----------------------------------------------------------------- template */

export function GalileoFintechWaitlistTemplate() {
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
    <div className="gt-gal" data-theme="light">
      {/* -------------------------------------------------------------- nav */}
      <header className="gt-gal__nav">
        <a className="gt-gal__brand" href="#top">
          <span className="gt-gal__mark" aria-hidden />
          Galileo
        </a>
        <nav className="gt-gal__links" aria-label="Primary">
          {[["Features", "#features"], ["Benefits", "#benefits"], ["Blog", "#blog"], ["FAQ", "#faq"]].map(([l, h]) => (
            <a key={l} href={h} className="gt-gal__link">
              {l}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#join" size="sm">
          Get Free Demo
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-gal__hero" id="top">
        <motion.div className="gt-gal__hero-in" {...rise()}>
          <div className="gt-gal__proof">
            <AvatarGroup members={JOINERS} maxVisible={3} />
            <span className="gt-gal__proof-text">
              <NumberTicker value={4921} /> people joined the waitlist
            </span>
          </div>

          <h1 className="gt-gal__h1">
            Get early{" "}
            <ScribbleAnnotation shape="circle" trigger="mount" delay={0.55} duration={0.8}>
              Access
            </ScribbleAnnotation>
          </h1>

          <p className="gt-gal__lede">
            Be amongst the first to spend a mobile-money balance anywhere a card works. Sign up and we will tell you the
            week your country opens.
          </p>

          <div className="gt-gal__join" id="join">
            <WaitlistEnvelope placeholder="Enter your email" queueNumber="4,922" onSubmitEmail={() => setJoined(true)} />
            <span className="gt-gal__join-note" aria-live="polite">
              {joined ? "You're in — we'll mail you a date, not a thank-you." : "No card required · Leave any time"}
            </span>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------- features */}
      <section className="gt-gal__section" id="features">
        <motion.header className="gt-gal__head" {...rise()}>
          <span className="gt-gal__eyebrow">What it does</span>
          <h2 className="gt-gal__h2">Two things nobody has quite got right</h2>
        </motion.header>
        <AlternatingFeatureRows rows={ROWS} startSide="right" />
      </section>

      {/* --------------------------------------------------------- benefits */}
      <section className="gt-gal__band" id="benefits">
        <motion.header className="gt-gal__head gt-gal__head--center" {...rise()}>
          <span className="gt-gal__eyebrow">Benefits</span>
          <h2 className="gt-gal__h2">What you can do with Galileo</h2>
        </motion.header>
        <BentoFeatureShowcase cards={BENTO} />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-gal__section gt-gal__section--faq" id="faq">
        <motion.header className="gt-gal__head" {...rise()}>
          <span className="gt-gal__eyebrow">FAQ</span>
          <h2 className="gt-gal__h2">Frequently asked questions</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="q1" />
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-gal__section">
        <CtaBanner
          eyebrow="Join the waitlist"
          title="Join the future of banking today"
          subtitle="A few thousand a week, by country. You will get a date rather than a vague thank-you."
          primaryLabel="Join Waitlist"
          secondaryLabel="Read the FAQ"
        />
      </section>

      <FooterBlocks
        brandName="Galileo"
        tagline="Mobile money that spends anywhere a card works."
        statusText="Waitlist open"
        columns={FOOTER}
        newsletter={false}
        copyright="© 2026 Galileo. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
    </div>
  )
}

export default GalileoFintechWaitlistTemplate
