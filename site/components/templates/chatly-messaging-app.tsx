"use client"

import * as React from "react"
import "./chatly-messaging-app.css"
import { motion, useReducedMotion } from "motion/react"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { StoreBadgeRow } from "@/components/ui/store-badge-row"
import { DeviceFrameMockup } from "@/components/ui/device-frame-mockup"
import { FeatureOutcomeCards, type FeatureOutcomeItem } from "@/components/ui/feature-outcome-cards"
import { TestimonialWall, type TestimonialItem } from "@/components/ui/testimonial-wall"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn } from "@/components/ui/footer-blocks"

/* ----------------------------------------------------------- phone screens */

type Bubble = { id: string; side: "in" | "out"; text: string; ai?: boolean }

const THREAD: Bubble[] = [
  { id: "b1", side: "in", text: "are we still on for thursday?" },
  { id: "b2", side: "out", text: "yes — 7pm, the usual place" },
  { id: "b3", side: "in", text: "can you send the address" },
  { id: "b4", side: "out", text: "Shared a location", ai: true },
]

const SUGGESTIONS = ["On my way", "Running late", "Send address"]

function ChatScreen({ title }: { title: string }) {
  return (
    <div className="gt-cht__screen">
      <div className="gt-cht__screen-head">
        <span className="gt-cht__avatar" aria-hidden />
        <span className="gt-cht__screen-meta">
          <span className="gt-cht__screen-name">{title}</span>
          <span className="gt-cht__screen-status">online</span>
        </span>
      </div>

      <div className="gt-cht__thread">
        {THREAD.map((b) => (
          <span key={b.id} className="gt-cht__bubble" data-side={b.side} data-ai={b.ai ? "true" : undefined}>
            {b.text}
          </span>
        ))}
      </div>

      <div className="gt-cht__suggestions">
        {SUGGESTIONS.map((s) => (
          <span key={s} className="gt-cht__suggestion">
            {s}
          </span>
        ))}
      </div>

      <div className="gt-cht__composer">
        <span className="gt-cht__composer-field">Message</span>
        <span className="gt-cht__composer-send" aria-hidden>
          ↑
        </span>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------- data */

const FEATURES: FeatureOutcomeItem[] = [
  {
    id: "f1",
    badge: "Smart replies",
    title: "Answers drafted before you start typing",
    description: "Three suggestions that read like you wrote them, drawn from the thread rather than a generic list.",
    metric: "On device",
  },
  {
    id: "f2",
    badge: "Private by default",
    title: "End-to-end, including the AI",
    description: "Suggestions are generated on your phone. Nothing in a thread leaves it to be processed elsewhere.",
    metric: "E2E",
  },
  {
    id: "f3",
    badge: "Everywhere",
    title: "Every device, one thread",
    description: "Start on the phone, finish on the laptop. History syncs encrypted and arrives in order.",
    metric: "5 devices",
  },
  {
    id: "f4",
    badge: "Yours",
    title: "Chats that look like you",
    description: "Per-thread themes, bubble shapes and typography that survive an app update.",
    metric: "40 themes",
  },
]

const VOICES: TestimonialItem[] = [
  { id: "v1", quote: "The smart replies are the first ones I have actually used. They sound like me on a good day.", author: "Imani Boateng", role: "@imaniwrites", verified: true },
  { id: "v2", quote: "Switched the whole family over in an evening. My mother has not asked me a single question since.", author: "Peter Lindgren", role: "@plindgren" },
  { id: "v3", quote: "On-device generation was the thing that sold me. I can see why it took them longer to ship.", author: "Rhea Kapoor", role: "@rheak", verified: true },
  { id: "v4", quote: "It is just fast. Every other app I have tried has a half-second of thinking before the keyboard opens.", author: "Marc Dubois", role: "@marcd" },
  { id: "v5", quote: "The per-thread themes sound silly until you have forty threads and can find the right one instantly.", author: "Sofia Almeida", role: "@sofalmeida", verified: true },
  { id: "v6", quote: "Offline drafts that actually send when you reconnect. Nobody else gets this right.", author: "Yusuf Demir", role: "@yusufd" },
]

const FAQS: FaqItem[] = [
  { id: "q1", group: "Basics", question: "Is Chatly free to use?", answer: "Yes, for personal use, with no message limits and no ads. The paid tier adds larger file transfers, longer history search and priority support." },
  { id: "q2", group: "Basics", question: "Can I use Chatly on multiple devices?", answer: "Up to five, with history synced end-to-end encrypted. Each device holds its own key and can be revoked from any other." },
  { id: "q3", group: "Basics", question: "Does Chatly work offline?", answer: "You can read everything already synced and write replies that queue. They send in order the moment you reconnect." },
  { id: "q4", group: "Privacy", question: "How secure is Chatly?", answer: "Every message is end-to-end encrypted, and so is the history sync between your devices. We hold no key that can read a thread." },
  { id: "q5", group: "Privacy", question: "What makes the AI different?", answer: "Suggestions are generated on your device. The model never sees a thread it did not run inside, which is also why they are shorter than a server-side assistant's." },
  { id: "q6", group: "Personalising", question: "Can I customise my chats?", answer: "Per-thread themes, bubble shapes, typography and notification sounds, all of which survive an app update rather than resetting." },
]

const FOOTER: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Features", href: "#features" }, { label: "Download", href: "#download" }, { label: "Changelog", href: "#changelog" }, { label: "Status", href: "#status" }] },
  { heading: "Company", links: [{ label: "About", href: "#about" }, { label: "Blog", href: "#blog" }, { label: "Careers", href: "#careers" }, { label: "Press", href: "#press" }] },
  { heading: "Support", links: [{ label: "Help centre", href: "#help" }, { label: "Privacy", href: "#privacy" }, { label: "Security", href: "#security" }, { label: "Contact us", href: "#contact" }] },
]

const BADGES = [
  { id: "ios", caption: "Download on the", name: "App Store", href: "#ios" },
  { id: "play", caption: "Get it on", name: "Google Play", href: "#play" },
]

/* ----------------------------------------------------------------- template */

export function ChatlyMessagingAppTemplate() {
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
    <div className="gt-cht" data-theme="dark">
      {/* -------------------------------------------------------------- nav */}
      <header className="gt-cht__nav">
        <a className="gt-cht__brand" href="#top">
          chatly
        </a>
        <nav className="gt-cht__links" aria-label="Primary">
          {[["Features", "#features"], ["Testimonials", "#voices"], ["FAQ", "#faq"], ["Contact", "#contact"]].map(([l, h]) => (
            <a key={l} href={h} className="gt-cht__link">
              {l}
            </a>
          ))}
        </nav>
        <LetterRollButton href="#download" size="sm">
          Download
        </LetterRollButton>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="gt-cht__hero" id="top">
        <motion.div className="gt-cht__hero-in" {...rise()}>
          <span className="gt-cht__mark" aria-hidden>
            <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
              <path
                d="M32 7c13.8 0 25 9.6 25 21.4 0 11.9-11.2 21.5-25 21.5-2.6 0-5.1-.3-7.4-1L12 54.5l2.3-9.6C9.7 41 7 35.2 7 28.4 7 16.6 18.2 7 32 7Z"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <ellipse cx="25" cy="27" rx="2.8" ry="4.4" fill="currentColor" />
              <ellipse cx="39" cy="27" rx="2.8" ry="4.4" fill="currentColor" />
            </svg>
          </span>

          <h1 className="gt-cht__h1">
            Chat smarter. <span className="gt-cht__h1-grad">Connect better.</span>
          </h1>
          <p className="gt-cht__lede">
            All your conversations in one place — fast threads, replies drafted on your own device, and private sharing
            in an interface that stays out of the way.
          </p>

          <StoreBadgeRow badges={BADGES} align="center" note="Free on iOS and Android · No ads, ever" />
        </motion.div>

        {/* Three frames, the centre one upright and taller. */}
        <motion.div className="gt-cht__devices" {...rise(0.12)}>
          <div className="gt-cht__device gt-cht__device--side">
            <DeviceFrameMockup width={196} tilt={-7} label="Chatly thread on a phone">
              <ChatScreen title="Mum" />
            </DeviceFrameMockup>
          </div>
          <div className="gt-cht__device gt-cht__device--lead">
            <DeviceFrameMockup width={232} float label="Chatly thread with smart replies">
              <ChatScreen title="Jo" />
            </DeviceFrameMockup>
          </div>
          <div className="gt-cht__device gt-cht__device--side">
            <DeviceFrameMockup width={196} tilt={7} label="Chatly thread on a third phone">
              <ChatScreen title="Design team" />
            </DeviceFrameMockup>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------- features */}
      <section className="gt-cht__section" id="features">
        <motion.header className="gt-cht__head gt-cht__head--center" {...rise()}>
          <span className="gt-cht__eyebrow">Features</span>
          <h2 className="gt-cht__h2">Everything you need for smarter conversations</h2>
        </motion.header>
        <FeatureOutcomeCards items={FEATURES} columns={2} revealOnScroll />
      </section>

      {/* ----------------------------------------------------- testimonials */}
      <section className="gt-cht__band" id="voices">
        <motion.header className="gt-cht__head gt-cht__head--center" {...rise()}>
          <span className="gt-cht__eyebrow">Testimonials</span>
          <h2 className="gt-cht__h2">Hear it from our users</h2>
        </motion.header>
        <TestimonialWall items={VOICES} variant="marquee" rows={2} />
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="gt-cht__section gt-cht__section--faq" id="faq">
        <motion.header className="gt-cht__head" {...rise()}>
          <span className="gt-cht__eyebrow">FAQ</span>
          <h2 className="gt-cht__h2">Frequently asked questions</h2>
        </motion.header>
        <FaqAccordion items={FAQS} defaultOpenId="q1" />
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="gt-cht__section" id="download">
        <CtaBanner
          eyebrow="Get Chatly"
          title="Experience the future of conversations"
          subtitle="Free on iOS and Android. Your threads come with you."
          primaryLabel="Download"
          secondaryLabel="See features"
        />
        <motion.div className="gt-cht__cta-badges" {...rise(0.06)}>
          <StoreBadgeRow badges={BADGES} align="center" size="sm" />
        </motion.div>
      </section>

      <FooterBlocks
        brandName="chatly"
        tagline="Fast threads, private sharing, and replies drafted on your own device."
        statusText="All systems operational"
        columns={FOOTER}
        newsletter={false}
        copyright="© 2026 Chatly. A Garnet UI template."
        legalLinks={[{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }]}
      />
    </div>
  )
}

export default ChatlyMessagingAppTemplate
