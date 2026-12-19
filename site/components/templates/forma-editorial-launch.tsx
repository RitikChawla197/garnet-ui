"use client"

import * as React from "react"
import "./forma-editorial-launch.css"
import { motion, useReducedMotion } from "motion/react"
import { PillNavbar } from "@/components/ui/pill-navbar"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { ParticleConstellation } from "@/components/ui/particle-constellation"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { NumberTicker } from "@/components/ui/number-ticker"
import { FlipClockCountdown } from "@/components/ui/flip-clock-countdown"
import { InfiniteTunnel } from "@/components/ui/infinite-tunnel"
import { ScratchCardReveal } from "@/components/ui/scratch-card-reveal"
import { StepperProgress, type StepperStep } from "@/components/ui/stepper-progress"
import { LiquidMagnet } from "@/components/ui/liquid-magnet"
import { ProPricingMatrix, type PricingTierItem } from "@/components/ui/pro-pricing-matrix"
import { FaqAccordion, type FaqItem } from "@/components/ui/faq-accordion"
import { CtaBanner } from "@/components/ui/cta-banner"
import { FooterBlocks, type FooterColumn, type FooterSocialItem } from "@/components/ui/footer-blocks"

/* --------------------------------------------------------------------- data */

/** Fixed so the markup is deterministic; the clock resolves after mount. */
const LAUNCH_AT = "2027-03-01T09:00:00Z"

const NAV_LINKS = [
  { label: "What ships", href: "#ships" },
  { label: "Teach", href: "#teach" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
]

interface Capability {
  id: string
  index: string
  title: string
  body: string
  status: "shipping" | "building" | "planned"
}

const CAPABILITIES: Capability[] = [
  {
    id: "c1",
    index: "01",
    title: "Cohort-based courses",
    body: "Run a course on a calendar, not a drip. Enrolment windows, live sessions, and a cohort that finishes together.",
    status: "shipping",
  },
  {
    id: "c2",
    index: "02",
    title: "Editorial lesson builder",
    body: "Write lessons the way you write an article. Long-form first, with video and exercises as blocks rather than the frame.",
    status: "shipping",
  },
  {
    id: "c3",
    index: "03",
    title: "Practice with feedback",
    body: "Exercises that collect work and route it to a reviewer, with a queue that does not lose anyone.",
    status: "building",
  },
  {
    id: "c4",
    index: "04",
    title: "Revenue share, not rent",
    body: "No monthly platform fee. A flat share of what you actually earn, with payouts you can read.",
    status: "shipping",
  },
  {
    id: "c5",
    index: "05",
    title: "Your own domain",
    body: "Courses live on your domain with your type and colour. The platform does not sign its name on your work.",
    status: "building",
  },
  {
    id: "c6",
    index: "06",
    title: "Cohort analytics",
    body: "Completion by lesson, not just by course — so you can see the exact paragraph where people stop.",
    status: "planned",
  },
]

const APPLICATION_STEPS: StepperStep[] = [
  { id: "a1", label: "Apply", caption: "A page about what you'd teach", status: "done" },
  { id: "a2", label: "Portfolio review", caption: "We read everything, within a week", status: "done" },
  { id: "a3", label: "Syllabus call", caption: "45 minutes on structure and scope", status: "active" },
  { id: "a4", label: "Pilot cohort", caption: "25 students, fees waived", status: "pending" },
  { id: "a5", label: "Open enrolment", caption: "Your course goes public", status: "pending" },
]

const TIERS: PricingTierItem[] = [
  {
    id: "t1",
    name: "Reader",
    monthly: 0,
    annual: 0,
    features: [
      "Every public lesson",
      "Community threads",
      "No cohort access",
      "Email digest",
    ],
  },
  {
    id: "t2",
    name: "Student",
    monthly: 24,
    annual: 19,
    features: [
      "Two cohorts a year",
      "Exercise feedback",
      "Certificates",
      "Cohort archive, forever",
      "Priority enrolment",
    ],
    featured: true,
  },
  {
    id: "t3",
    name: "Studio",
    monthly: 96,
    annual: 79,
    features: [
      "Unlimited cohorts, five seats",
      "Shared exercise queue",
      "Team progress reporting",
      "Invoiced billing",
      "A named contact",
    ],
  },
]

const FAQS: FaqItem[] = [
  {
    id: "f1",
    group: "Launch",
    question: "What happens on 1 March?",
    answer:
      "Enrolment opens for the first six cohorts. Everyone on the waitlist gets a 48-hour window before it goes public, in the order they joined.",
  },
  {
    id: "f2",
    group: "Launch",
    question: "Is the waitlist ordered?",
    answer:
      "Yes, strictly by the time you joined. Your position is shown when you sign up and does not move unless someone ahead of you leaves.",
  },
  {
    id: "f3",
    group: "Teaching",
    question: "Who can teach here?",
    answer:
      "Anyone who has done the work they want to teach. We read every application and reply within a week, including the ones we turn down.",
  },
  {
    id: "f4",
    group: "Teaching",
    question: "What does the revenue share look like?",
    answer:
      "You keep 85% of enrolment revenue. There is no platform fee, no listing fee and no charge for a cohort that does not fill.",
  },
  {
    id: "f5",
    group: "Pricing",
    question: "Can I change plan mid-cohort?",
    answer:
      "Upgrades apply immediately and are prorated. Downgrades take effect once your current cohort finishes, so nobody loses access part-way through a course.",
  },
  {
    id: "f6",
    group: "Pricing",
    question: "Do unused cohorts roll over?",
    answer:
      "Student plans carry one unused cohort into the following year. Studio seats do not expire while the subscription is active.",
  },
]

const TICKER = [
  "Enrolment opens 1 March",
  "Six cohorts",
  "85% to instructors",
  "Waitlist ordered by join time",
  "Pilot fees waived",
]

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "What ships", href: "#ships" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#" },
      { label: "Roadmap", href: "#" },
    ],
  },
  {
    heading: "Teach",
    links: [
      { label: "Apply", href: "#teach" },
      { label: "Revenue share", href: "#pricing" },
      { label: "Instructor guide", href: "#" },
      { label: "Office hours", href: "#" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Press kit", href: "#" },
      { label: "hello@forma.courses", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
]

const FOOTER_SOCIALS: FooterSocialItem[] = [
  { platform: "x", label: "X", href: "#" },
  { platform: "github", label: "GitHub", href: "#" },
  { platform: "discord", label: "Discord", href: "#" },
  { platform: "mail", label: "Email", href: "#" },
]

/* ------------------------------------------------------------------ helpers */

function Reveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const reduced = Boolean(useReducedMotion())
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y, filter: "blur(7px)" }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: reduced ? 0.25 : 0.66, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function BlurWords({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = Boolean(useReducedMotion())
  if (reduced) return <span>{text}</span>
  const words = text.split(" ")
  return (
    <>
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          className="gt-frm__word"
          initial={{ opacity: 0, y: "0.35em", filter: "blur(9px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-12% 0px" }}
          transition={{ duration: 0.68, delay: delay + i * 0.042, ease: [0.16, 1, 0.3, 1] }}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </>
  )
}

function SectionHead({ index, title, lede, id }: { index: string; title: string; lede?: string; id?: string }) {
  return (
    <header className="gt-frm__sechead" id={id}>
      <span className="gt-frm__secindex">{index}</span>
      <h2 className="gt-frm__sectitle">
        <BlurWords text={title} />
      </h2>
      {lede && (
        <Reveal delay={0.08}>
          <p className="gt-frm__seclede">{lede}</p>
        </Reveal>
      )}
    </header>
  )
}

/* ----------------------------------------------------------------- template */

export function FormaEditorialLaunchTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [joined, setJoined] = React.useState<string | null>(null)
  const [codeClaimed, setCodeClaimed] = React.useState(false)

  return (
    <div className="gt-frm" data-theme="dark">
      <PillNavbar
        brand={
          <span className="gt-frm__brand">
            <span className="gt-frm__brand-mark" aria-hidden />
            Forma
          </span>
        }
        links={NAV_LINKS}
        maxWidth={1080}
        actions={
          <a className="gt-frm__navcta" href="#join">
            Join the waitlist
          </a>
        }
        ariaLabel="Forma"
      />

      {/* ---------------------------------------------------------- hero */}
      <header className="gt-frm__hero" id="join">
        <div className="gt-frm__constellation" aria-hidden>
          <ParticleConstellation density="med" connectionDistance={128} force="repel" />
        </div>

        <div className="gt-frm__shell gt-frm__hero-in">
          <Reveal y={10}>
            <AnnouncementPill badge="Beta" label="Enrolment opens 1 March · 2,400 ahead of you" href="#join" />
          </Reveal>

          <h1 className="gt-frm__h1">
            <BlurWords text="Courses that read like" />{" "}
            <em className="gt-frm__h1-em">
              <BlurWords text="something worth keeping" delay={0.22} />
            </em>
          </h1>

          <Reveal delay={0.36}>
            <p className="gt-frm__lede">
              Forma is a cohort platform for people who write as well as they teach. Long-form lessons,
              real feedback, and 85% of enrolment revenue to whoever made the course.
            </p>
          </Reveal>

          <Reveal delay={0.46} className="gt-frm__join">
            <WaitlistEnvelope
              placeholder="you@studio.com"
              queueNumber="2,401"
              onSubmitEmail={(email) => setJoined(email)}
            />
            {joined && (
              <motion.p
                className="gt-frm__joined"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                You&rsquo;re in. We&rsquo;ll write to {joined} before anyone else hears.
              </motion.p>
            )}
          </Reveal>

          <Reveal delay={0.56}>
            <dl className="gt-frm__herostats">
              <div>
                <dt><NumberTicker value={2401} duration={1.6} /></dt>
                <dd>On the waitlist</dd>
              </div>
              <div>
                <dt><NumberTicker value={6} duration={1.2} /></dt>
                <dd>Cohorts at launch</dd>
              </div>
              <div>
                <dt><NumberTicker value={85} suffix="%" duration={1.4} /></dt>
                <dd>To instructors</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </header>

      {/* ------------------------------------------------------- countdown */}
      <section className="gt-frm__countdown" aria-label="Time until enrolment opens">
        <div className="gt-frm__shell gt-frm__countdown-in">
          <Reveal>
            <p className="gt-frm__eyebrow">Enrolment opens</p>
            <FlipClockCountdown to={LAUNCH_AT} completeLabel="Enrolment is open" size={78} />
            <p className="gt-frm__countdown-note">
              1 March 2027, 09:00 UTC. Waitlist members get the first 48 hours.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- ticker */}
      <section className="gt-frm__ticker" aria-hidden>
        <div className="gt-frm__ticker-track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={`${t}-${i}`} className="gt-frm__ticker-item">
              {t}
              <span className="gt-frm__ticker-dot" />
            </span>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- ships */}
      <section className="gt-frm__section">
        <div className="gt-frm__shell">
          <SectionHead
            id="ships"
            index="01"
            title="What ships on day one"
            lede="Six things, honestly labelled. Two of them are still being built and we have said which."
          />
          <ul className="gt-frm__caps">
            {CAPABILITIES.map((c, i) => (
              <li key={c.id}>
                <Reveal delay={i * 0.05}>
                  <article className="gt-frm__cap" data-status={c.status}>
                    <header className="gt-frm__cap-head">
                      <span className="gt-frm__cap-index">{c.index}</span>
                      <span className="gt-frm__cap-status">{c.status}</span>
                    </header>
                    <h3 className="gt-frm__cap-title">{c.title}</h3>
                    <p className="gt-frm__cap-body">{c.body}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------------------------------------------------------- invite */}
      <section className="gt-frm__section gt-frm__section--invite">
        <div className="gt-frm__shell gt-frm__invite">
          <div>
            <SectionHead index="02" title="Your early access code" />
            <Reveal delay={0.08}>
              <p className="gt-frm__invite-body">
                Everyone on the waitlist gets one. It waives the first cohort fee and does not expire
                until enrolment opens. Rub the foil off — or use the button, which does the same thing.
              </p>
            </Reveal>
            {codeClaimed && (
              <Reveal>
                <p className="gt-frm__invite-claimed">Saved to your account.</p>
              </Reveal>
            )}
          </div>
          <Reveal delay={0.12} className="gt-frm__invite-card">
            <ScratchCardReveal
              coverLabel="Scratch to reveal"
              coverHint="waitlist #2401"
              brushSize={24}
              onReveal={() => setCodeClaimed(true)}
            >
              <span className="gt-frm__code">
                <span className="gt-frm__code-v">FORMA-9X4K</span>
                <span className="gt-frm__code-k">First cohort, on us</span>
              </span>
            </ScratchCardReveal>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- teach */}
      <section className="gt-frm__section gt-frm__section--teach">
        <div className="gt-frm__tunnel" aria-hidden>
          <InfiniteTunnel shape="ring" speed={0.7} />
        </div>
        <div className="gt-frm__shell gt-frm__teach-in">
          <SectionHead
            id="teach"
            index="03"
            title="Teaching here"
            lede="Five stages from an application to an open cohort. We read every one and reply within a week, including the refusals."
          />
          <Reveal>
            <div className="gt-frm__steps">
              <StepperProgress steps={APPLICATION_STEPS} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="gt-frm__magnet">
              <LiquidMagnet blobs={6} attraction={1.1} palette="accent" />
              <a className="gt-frm__btn gt-frm__btn--primary" href="#teach">
                Apply to teach
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- pricing */}
      <section className="gt-frm__section gt-frm__section--pricing">
        <div className="gt-frm__shell">
          <SectionHead
            id="pricing"
            index="04"
            title="Three plans, no platform fee"
            lede="Instructors are never charged. These are what a reader pays."
          />
          <Reveal>
            <div className="gt-frm__pricing">
              <ProPricingMatrix tiers={TIERS} annualDiscountLabel="2 months free" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ faq */}
      <section className="gt-frm__section gt-frm__section--faq">
        <div className="gt-frm__shell">
          <SectionHead id="faq" index="05" title="Questions people actually asked" />
          <Reveal>
            <div className="gt-frm__faq">
              <FaqAccordion items={FAQS} defaultOpenId="f1" searchPlaceholder="Search the questions" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ cta */}
      <section className="gt-frm__cta">
        <div className="gt-frm__shell">
          <Reveal>
            <CtaBanner
              eyebrow="1 March 2027"
              title="Get the first 48 hours"
              subtitle="Waitlist members enrol before anyone else, in the order they joined. Leaving is one click and we do not argue about it."
              primaryLabel="Join the waitlist"
              secondaryLabel="Apply to teach"
            />
          </Reveal>
        </div>
      </section>

      <FooterBlocks
        brandName="Forma"
        tagline="A cohort platform for people who write as well as they teach. Enrolment opens 1 March 2027."
        statusText="Beta · 2,401 on the waitlist"
        columns={FOOTER_COLUMNS}
        socials={FOOTER_SOCIALS}
        newsletter
        newsletterPlaceholder="Launch notes, fortnightly"
        copyright="© 2026 Forma Courses"
        legalLinks={[
          { label: "Terms", href: "#" },
          { label: "Privacy", href: "#" },
        ]}
      />
    </div>
  )
}

export default FormaEditorialLaunchTemplate
