"use client"

import * as React from "react"
import "./pulse-changelog-hub.css"
import { motion, useReducedMotion } from "motion/react"
import { PillNavbar } from "@/components/ui/pill-navbar"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { NumberTicker } from "@/components/ui/number-ticker"
import { MilestoneBeamTimeline, type MilestoneEntry } from "@/components/ui/milestone-beam-timeline"
import { BranchTracker, type BranchTrackerItem } from "@/components/ui/branch-tracker"
import { InteractiveChangelogFeed, type ChangelogRelease } from "@/components/ui/interactive-changelog-feed"
import { ArchitecturalRoadmapBoard, type RoadmapColumn, type RoadmapItem } from "@/components/ui/architectural-roadmap-board"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { FooterBlocks, type FooterColumn, type FooterSocialItem } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

const NAV_LINKS = [
  { label: "Releases", href: "#releases" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "Milestones", href: "#milestones" },
  { label: "FAQ", href: "#faq" },
]

const TRACKED: BranchTrackerItem[] = [
  { id: "releases", label: "Releases" },
  { id: "r-420", label: "4.2.0", depth: 1 },
  { id: "r-413", label: "4.1.3", depth: 1 },
  { id: "r-400", label: "4.0.0", depth: 1 },
  { id: "roadmap", label: "Roadmap" },
  { id: "milestones", label: "Milestones" },
  { id: "faq", label: "FAQ" },
]

const RELEASES: ChangelogRelease[] = [
  {
    id: "r1",
    version: "4.2.0",
    dateLabel: "18 Dec 2026",
    tag: "minor",
    title: "Ordered waitlists and a real diff",
    summary:
      "Enrolment opens in join order rather than all at once, and request bodies now diff with proper line alignment.",
    changes: [
      { kind: "added", text: "Waitlist position is shown at signup and does not move unless someone ahead leaves." },
      { kind: "added", text: "Split and unified request diffs, aligned with a longest-common-subsequence pass." },
      { kind: "added", text: "Scoped API keys with a one-time secret reveal." },
      { kind: "fixed", text: "Pinned panels no longer stick to their own container instead of the page." },
      { kind: "fixed", text: "Countdown digits resolve after mount, so there is no first-paint flash." },
      { kind: "changed", text: "Role inheritance is drawn faintly rather than repeated per role." },
    ],
  },
  {
    id: "r2",
    version: "4.1.3",
    dateLabel: "2 Dec 2026",
    tag: "patch",
    title: "Signature verification",
    summary: "Two issues found during an external review of the webhook path.",
    changes: [
      { kind: "security", text: "HMAC comparison is now constant-time." },
      { kind: "security", text: "Replay windows are enforced server-side rather than trusted from the payload." },
      { kind: "fixed", text: "Retries respect the Retry-After header instead of the fixed backoff." },
    ],
  },
  {
    id: "r3",
    version: "4.1.0",
    dateLabel: "19 Nov 2026",
    tag: "minor",
    title: "Timers behind every webhook",
    changes: [
      { kind: "added", text: "Cron schedules with the next four run times computed from the expression." },
      { kind: "added", text: "Delivery log with per-attempt backoff and manual replay." },
      { kind: "changed", text: "Failed deliveries surface on the canvas rather than only in the log." },
    ],
  },
  {
    id: "r4",
    version: "4.0.0",
    dateLabel: "14 Nov 2026",
    tag: "major",
    title: "Cohorts replace drip courses",
    summary:
      "The largest change we have shipped. Read the migration note before upgrading — the /v0 endpoints are gone.",
    changes: [
      { kind: "added", text: "Cohort scheduling with enrolment windows and a shared finish date." },
      { kind: "changed", text: "Lessons are long-form first; video is a block rather than the frame." },
      { kind: "removed", text: "Drip sequences and every /v0/drip endpoint." },
      { kind: "removed", text: "The legacy per-seat billing model." },
    ],
  },
]

const MILESTONES: MilestoneEntry[] = [
  { id: "m1", version: "5.0", title: "Offline first", summary: "Writes queue locally and replay on reconnect, with conflict resolution the user can read." },
  { id: "m2", version: "4.5", title: "Review at scale", summary: "An exercise queue that routes submissions to reviewers without losing anyone." },
  { id: "m3", version: "4.3", title: "Lesson analytics", summary: "Completion by lesson rather than by course, so the drop-off paragraph is visible." },
  { id: "m4", version: "4.2", title: "Ordered waitlists", summary: "Shipped. Enrolment opens in join order with a 48-hour member window." },
]

const COLUMNS: RoadmapColumn[] = [
  { id: "explore", title: "Exploring", hint: "No commitment yet" },
  { id: "planned", title: "Planned", hint: "Scoped, not started" },
  { id: "building", title: "Building" },
  { id: "shipped", title: "Shipped" },
]

const ITEMS: RoadmapItem[] = [
  { id: "i1", columnId: "explore", title: "Offline editing", detail: "Queue writes and replay on reconnect.", category: "sync", votes: 184 },
  { id: "i2", columnId: "explore", title: "Custom domains per course", category: "platform", votes: 97 },
  { id: "i3", columnId: "explore", title: "Self-hosted runner", category: "platform", votes: 58 },
  { id: "i4", columnId: "planned", title: "Lesson-level analytics", detail: "See the paragraph where people stop reading.", category: "insights", votes: 241, etaLabel: "Q2" },
  { id: "i5", columnId: "planned", title: "Bulk enrolment via CSV", category: "admin", votes: 63, etaLabel: "Q2" },
  { id: "i6", columnId: "building", title: "Exercise review queue", detail: "Routes submissions to a reviewer without losing anyone.", category: "teaching", votes: 312, etaLabel: "Mar" },
  { id: "i7", columnId: "shipped", title: "Ordered waitlist", category: "launch", votes: 428, voted: true },
  { id: "i8", columnId: "shipped", title: "Revenue share payouts", category: "billing", votes: 156 },
]

const FAQS: FaqItem[] = [
  { id: "f1", group: "Releases", question: "How often do you ship?", answer: "A minor release roughly every three weeks and patches as needed. Majors are rare and always come with a migration note." },
  { id: "f2", group: "Releases", question: "Do you follow semver?", answer: "Yes, strictly. A major means something was removed or changed in a way that breaks a documented contract." },
  { id: "f3", group: "Roadmap", question: "Does voting decide what gets built?", answer: "It decides what we look at first, not what we commit to. Exploring means exactly that — several of the most-voted items will not ship." },
  { id: "f4", group: "Roadmap", question: "Why do shipped items still show votes?", answer: "So you can see which requests actually landed. Hiding them makes the roadmap look like it only ever grows." },
  { id: "f5", group: "Support", question: "How long are old versions supported?", answer: "The previous major gets security patches for twelve months after the next major ships." },
]

const FOOTER_COLUMNS: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Releases", href: "#releases" }, { label: "Roadmap", href: "#roadmap" }, { label: "Status", href: "#" }, { label: "API", href: "#" }] },
  { heading: "Developers", links: [{ label: "Docs", href: "#" }, { label: "Migration notes", href: "#" }, { label: "RSS", href: "#" }, { label: "GitHub", href: "#" }] },
  { heading: "Company", links: [{ label: "About", href: "#" }, { label: "Security", href: "#" }, { label: "hello@pulse.dev", href: "#" }, { label: "Careers", href: "#" }] },
]

const FOOTER_SOCIALS: FooterSocialItem[] = [
  { platform: "x", label: "X", href: "#" },
  { platform: "github", label: "GitHub", href: "#" },
  { platform: "mail", label: "Email", href: "#" },
]

/* ------------------------------------------------------------------ helpers */

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduced = Boolean(useReducedMotion())
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(6px)" }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: reduced ? 0.25 : 0.62, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SectionHead({ id, index, title, lede }: { id: string; index: string; title: string; lede?: string }) {
  return (
    <header className="gt-pls__sechead" id={id}>
      <span className="gt-pls__secindex">{index}</span>
      <h2 className="gt-pls__sectitle">{title}</h2>
      {lede && <p className="gt-pls__seclede">{lede}</p>}
    </header>
  )
}

/* ----------------------------------------------------------------- template */

export function PulseChangelogHubTemplate() {
  return (
    <div className="gt-pls" data-theme="dark">
      <PillNavbar
        brand={
          <span className="gt-pls__brand">
            <span className="gt-pls__brand-mark" aria-hidden />
            Pulse
          </span>
        }
        links={NAV_LINKS}
        maxWidth={1100}
        actions={
          <a className="gt-pls__navcta" href="#releases">
            Subscribe
          </a>
        }
        ariaLabel="Pulse"
      />

      {/* ---------------------------------------------------------- hero */}
      <header className="gt-pls__hero">
        <div className="gt-pls__shell">
          <Reveal>
            <AnnouncementPill badge="4.2.0" label="Ordered waitlists are live · 18 Dec" href="#releases" />
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="gt-pls__h1">Everything we shipped, and what is next</h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="gt-pls__lede">
              A public changelog and roadmap. Votes decide what we look at first, not what we promise —
              and shipped items keep their votes so you can see which requests actually landed.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <dl className="gt-pls__stats">
              <div>
                <dt><NumberTicker value={128} duration={1.5} /></dt>
                <dd>Releases</dd>
              </div>
              <div>
                <dt><NumberTicker value={21} duration={1.2} /></dt>
                <dd>Days between minors</dd>
              </div>
              <div>
                <dt><NumberTicker value={1482} duration={1.7} /></dt>
                <dd>Roadmap votes</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </header>

      <div className="gt-pls__body">
        <aside className="gt-pls__tracker" aria-label="On this page">
          <BranchTracker items={TRACKED} title="On this page" offset={120} activateOnScroll={false} />
        </aside>

        <div className="gt-pls__content">
          {/* ------------------------------------------------- releases */}
          <section className="gt-pls__section">
            <div className="gt-pls__shell">
              <SectionHead
                id="releases"
                index="01"
                title="Releases"
                lede="Filter by change type — most people are only looking for the breaking ones."
              />
              <Reveal>
                <InteractiveChangelogFeed releases={RELEASES} />
              </Reveal>
            </div>
          </section>

          {/* -------------------------------------------------- roadmap */}
          <section className="gt-pls__section gt-pls__section--roadmap">
            <div className="gt-pls__shell">
              <SectionHead
                id="roadmap"
                index="02"
                title="Roadmap"
                lede="Vote on anything. Columns re-sort as you do, so the vote has a visible consequence."
              />
              <Reveal>
                <ArchitecturalRoadmapBoard columns={COLUMNS} items={ITEMS} />
              </Reveal>
            </div>
          </section>

          {/* ----------------------------------------------- milestones */}
          <section className="gt-pls__section">
            <div className="gt-pls__shell">
              <SectionHead
                id="milestones"
                index="03"
                title="Milestones"
                lede="The four versions we are working toward, newest at the bottom."
              />
              <Reveal>
                <div className="gt-pls__beam">
                  <MilestoneBeamTimeline milestones={MILESTONES} height={300} />
                </div>
              </Reveal>
            </div>
          </section>

          {/* ------------------------------------------------------ faq */}
          <section className="gt-pls__section gt-pls__section--faq">
            <div className="gt-pls__shell">
              <SectionHead id="faq" index="04" title="How this works" />
              <Reveal>
                <FaqAccordion items={FAQS} defaultOpenId="f1" searchPlaceholder="Search the questions" />
              </Reveal>
            </div>
          </section>
        </div>
      </div>

      <FooterBlocks
        brandName="Pulse"
        tagline="A public changelog and roadmap. Semver, honestly applied."
        statusText="4.2.0 · shipped 18 Dec"
        columns={FOOTER_COLUMNS}
        socials={FOOTER_SOCIALS}
        newsletter
        newsletterPlaceholder="Release notes by email"
        copyright="© 2026 Pulse"
        legalLinks={[
          { label: "Security", href: "#" },
          { label: "Privacy", href: "#" },
        ]}
      />
    </div>
  )
}

export default PulseChangelogHubTemplate
