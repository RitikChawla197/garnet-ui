"use client"

import * as React from "react"
import "./chronicle-creative-portfolio.css"
import { motion, useReducedMotion } from "motion/react"
import { PillNavbar } from "@/components/ui/pill-navbar"
import { AngledMediaWall, type MediaWallTile } from "@/components/ui/angled-media-wall"
import { Marquee } from "@/components/ui/marquee"
import { SelectionFrame } from "@/components/ui/selection-frame"
import { MagnifierLensCard } from "@/components/ui/magnifier-lens-card"
import { PinnedHorizontalScroll, type HorizontalPanelItem } from "@/components/ui/pinned-horizontal-scroll"
import { StickyCardStack, type StickyStackItem } from "@/components/ui/sticky-card-stack"
import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal"
import { NumberTicker } from "@/components/ui/number-ticker"
import { SplitFlapBoard } from "@/components/ui/split-flap-board"
import { NumberedQuoteCarousel, type QuoteSlide } from "@/components/ui/numbered-quote-carousel"
import { MarqueeCta } from "@/components/ui/marquee-cta"
import { FooterBlocks, type FooterColumn, type FooterSocialItem } from "@/components/ui/footer-blocks"
import { FilmGrainOverlay } from "@/components/ui/film-grain-overlay"

/* --------------------------------------------------------------------- data */

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
  { label: "Process", href: "#process" },
  { label: "Journal", href: "#journal" },
]

const WALL_TILES: MediaWallTile[] = [
  { id: "w1", title: "Halcyon", tag: "Brand film", accent: "#e8763a" },
  { id: "w2", title: "Meridian Type", tag: "Typeface", accent: "#d8cfc0" },
  { id: "w3", title: "Fathom", tag: "Product", accent: "#6f8f7a" },
  { id: "w4", title: "Nocturne", tag: "Identity", accent: "#b2593f" },
  { id: "w5", title: "Pollen", tag: "Campaign", accent: "#d8a13a" },
  { id: "w6", title: "Verge", tag: "Web", accent: "#8c7fb0" },
  { id: "w7", title: "Atlas Mono", tag: "Typeface", accent: "#c9c2b4" },
  { id: "w8", title: "Tidewater", tag: "Art direction", accent: "#4f7f93" },
  { id: "w9", title: "Ember", tag: "Packaging", accent: "#c4502f" },
  { id: "w10", title: "Lantern", tag: "Motion", accent: "#dcb15c" },
  { id: "w11", title: "Quarry", tag: "Editorial", accent: "#9a9183" },
  { id: "w12", title: "Signal", tag: "Interface", accent: "#5f7f6f" },
]

const CLIENTS = [
  "AETHER",
  "Northwind",
  "Kestrel &co",
  "FOLIO",
  "Marrow Press",
  "Vantage",
  "Studio Oaks",
  "Hearth",
  "LUMEN",
  "Fieldnote",
]

interface Project {
  id: string
  index: string
  title: string
  discipline: string
  year: string
  blurb: string
  accent: string
  featured?: boolean
}

const PROJECTS: Project[] = [
  {
    id: "p1",
    index: "01",
    title: "Halcyon",
    discipline: "Brand identity · Film",
    year: "2026",
    blurb:
      "A full rebrand for a climate research institute, built around a mark that reads as both a sun and a sightline.",
    accent: "#e8763a",
    featured: true,
  },
  {
    id: "p2",
    index: "02",
    title: "Meridian",
    discipline: "Typeface · Variable",
    year: "2026",
    blurb:
      "A nine-weight variable serif drawn for long-form reading on screens, with an optical size axis.",
    accent: "#d8cfc0",
  },
  {
    id: "p3",
    index: "03",
    title: "Fathom",
    discipline: "Product · Interface",
    year: "2025",
    blurb:
      "An ocean-data platform where every chart had to survive being printed, projected and read on a phone.",
    accent: "#4f7f93",
  },
  {
    id: "p4",
    index: "04",
    title: "Nocturne",
    discipline: "Identity · Packaging",
    year: "2025",
    blurb:
      "Late-harvest wine labels letterpressed in two inks, with a system that scales to forty varietals.",
    accent: "#b2593f",
  },
  {
    id: "p5",
    index: "05",
    title: "Pollen",
    discipline: "Campaign · Motion",
    year: "2025",
    blurb:
      "A seed-library campaign that ran as posters, as a film, and as a font made from pressed flowers.",
    accent: "#d8a13a",
  },
  {
    id: "p6",
    index: "06",
    title: "Verge",
    discipline: "Web · Art direction",
    year: "2024",
    blurb:
      "An architecture practice's archive, organised by material rather than by date or client.",
    accent: "#8c7fb0",
  },
]

const PROCESS_PANELS: HorizontalPanelItem[] = [
  {
    id: "c1",
    step: "01",
    title: "Interrogate",
    subtitle: "Two weeks of reading, interviews and archive digging before anything is drawn.",
    badge: "Weeks 1–2",
  },
  {
    id: "c2",
    step: "02",
    title: "Territories",
    subtitle: "Three distinct directions, each taken far enough to be judged on its own terms.",
    badge: "Weeks 3–5",
  },
  {
    id: "c3",
    step: "03",
    title: "Commit",
    subtitle: "One direction, pushed until the edges stop arguing with the centre.",
    badge: "Weeks 6–9",
  },
  {
    id: "c4",
    step: "04",
    title: "Build the system",
    subtitle: "Type, colour, grid, motion and the rules for every case we did not draw.",
    badge: "Weeks 10–13",
  },
  {
    id: "c5",
    step: "05",
    title: "Hand over",
    subtitle: "Files, fonts, a written guide, and a session with whoever has to live with it.",
    badge: "Week 14",
  },
]

const CASE_STUDIES: StickyStackItem[] = [
  {
    id: "cs1",
    eyebrow: "Halcyon · Climate institute",
    title: "A mark that had to work on a buoy",
    description:
      "The identity ships on research vessels, weather buoys and peer-reviewed papers. We drew it at 8mm first and scaled up, which is the opposite of how it usually goes.",
    metric: "41% lift in grant recall",
    tag: "Identity",
  },
  {
    id: "cs2",
    eyebrow: "Meridian · Variable serif",
    title: "Nine weights, one optical axis",
    description:
      "Drawn for a publisher whose readers sit with an article for forty minutes. The optical size axis means the 9pt footnote and the 96pt headline are genuinely different drawings.",
    metric: "2.4x time on page",
    tag: "Typeface",
  },
  {
    id: "cs3",
    eyebrow: "Fathom · Ocean data",
    title: "Charts that survive being printed",
    description:
      "Every visualisation had to hold up in a journal, on a projector in a bright room, and on a phone at sea. Colour was the first thing we gave up and the last thing we got back.",
    metric: "Shipped to 1,900 researchers",
    tag: "Product",
  },
  {
    id: "cs4",
    eyebrow: "Nocturne · Late-harvest wine",
    title: "Two inks, forty varietals",
    description:
      "A letterpress system constrained to two plates. The constraint became the idea: each varietal is one shape rotated, so the shelf reads as a family before you read a single word.",
    metric: "Shelf lift of 3.1x",
    tag: "Packaging",
  },
]

const QUOTES: QuoteSlide[] = [
  {
    id: "q1",
    quote:
      "They spent two weeks reading before showing us anything. By the time we saw work, they understood the institute better than most of our board.",
    author: "Dr. Ingrid Sóley",
    role: "Director",
    company: "Halcyon Institute",
    initials: "IS",
  },
  {
    id: "q2",
    quote:
      "The typeface changed how our writers write. Sentences got longer. That is not a thing I expected a font to do.",
    author: "Peter Marrow",
    role: "Editor-in-chief",
    company: "Marrow Press",
    initials: "PM",
  },
  {
    id: "q3",
    quote:
      "We came in wanting a logo. We left with a way of making decisions. Two years on we are still using the rules rather than asking for more work.",
    author: "Ana Belo",
    role: "Founder",
    company: "Fathom",
    initials: "AB",
  },
  {
    id: "q4",
    quote:
      "Every studio says they are rigorous. These are the only ones who showed us the directions they killed, and why.",
    author: "Tomas Reiner",
    role: "Brand lead",
    company: "Vantage",
    initials: "TR",
  },
]

const STATS = [
  { id: "s1", value: 14, suffix: "", label: "Years in practice" },
  { id: "s2", value: 212, suffix: "", label: "Projects delivered" },
  { id: "s3", value: 9, suffix: "", label: "People, no more" },
  { id: "s4", value: 31, suffix: "", label: "Awards, grudgingly" },
]

const DISCIPLINES = [
  "Brand identity",
  "Typeface design",
  "Art direction",
  "Editorial",
  "Packaging",
  "Motion",
  "Interface",
  "Exhibition",
]

const JOURNAL = [
  {
    id: "j1",
    date: "Dec 2026",
    title: "Against the moodboard",
    excerpt: "Collecting other people's answers before you understand the question.",
  },
  {
    id: "j2",
    date: "Oct 2026",
    title: "Drawing at 8mm",
    excerpt: "Why we start identities at the smallest size they will ever be printed.",
  },
  {
    id: "j3",
    date: "Jul 2026",
    title: "The directions we killed",
    excerpt: "Four territories from the Halcyon pitch, and the reasoning that ended each.",
  },
]

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Studio",
    links: [
      { label: "Work", href: "#work" },
      { label: "About", href: "#studio" },
      { label: "Process", href: "#process" },
      { label: "Journal", href: "#journal" },
    ],
  },
  {
    heading: "Practice",
    links: [
      { label: "Identity", href: "#work" },
      { label: "Type design", href: "#work" },
      { label: "Editorial", href: "#work" },
      { label: "Motion", href: "#work" },
    ],
  },
  {
    heading: "Contact",
    links: [
      { label: "hello@chronicle.studio", href: "#contact" },
      { label: "Lisbon · Copenhagen", href: "#contact" },
      { label: "New enquiries", href: "#contact" },
      { label: "Careers", href: "#contact" },
    ],
  },
]

const FOOTER_SOCIALS: FooterSocialItem[] = [
  { platform: "x", label: "X", href: "#" },
  { platform: "github", label: "GitHub", href: "#" },
  { platform: "mail", label: "Email", href: "#contact" },
]

/* ------------------------------------------------------------------ helpers */

/** Headline that resolves word by word out of a blur, the way Solaris opens. */
function BlurWords({
  text,
  className = "",
  delay = 0,
  stagger = 0.045,
}: {
  text: string
  className?: string
  delay?: number
  stagger?: number
}) {
  const reduced = Boolean(useReducedMotion())
  const words = text.split(" ")

  if (reduced) return <span className={className}>{text}</span>

  return (
    <span className={className}>
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          className="gt-chr__word"
          initial={{ opacity: 0, y: "0.4em", filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-12% 0px" }}
          transition={{ duration: 0.72, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
        >
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  )
}

/** Generic scroll reveal, used for everything that is not a headline. */
function Reveal({
  children,
  delay = 0,
  y = 20,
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
      initial={reduced ? { opacity: 0 } : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: reduced ? 0.25 : 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SectionHead({
  index,
  title,
  lede,
  id,
}: {
  index: string
  title: string
  lede?: string
  id?: string
}) {
  return (
    <header className="gt-chr__sechead" id={id}>
      <span className="gt-chr__secindex">{index}</span>
      <h2 className="gt-chr__sectitle">
        <BlurWords text={title} />
      </h2>
      {lede && (
        <Reveal delay={0.1}>
          <p className="gt-chr__seclede">{lede}</p>
        </Reveal>
      )}
    </header>
  )
}

/* ----------------------------------------------------------------- template */

export function ChronicleCreativePortfolioTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [selected, setSelected] = React.useState<string | null>(null)
  const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0]
  const rest = PROJECTS.filter((p) => p.id !== featured.id)

  return (
    <div className="gt-chr" data-theme="dark">
      <FilmGrainOverlay opacity={0.07} animated={!reduced} />

      <PillNavbar
        brand={
          <span className="gt-chr__brand">
            <span className="gt-chr__brand-mark" aria-hidden />
            Chronicle
          </span>
        }
        links={NAV_LINKS}
        maxWidth={1120}
        actions={
          <a className="gt-chr__navcta" href="#contact">
            Start a project
          </a>
        }
        ariaLabel="Chronicle"
      />

      {/* ---------------------------------------------------------- hero */}
      <header className="gt-chr__hero">
        <div className="gt-chr__shell">
          <Reveal y={12}>
            <p className="gt-chr__eyebrow">
              <span className="gt-chr__pulse" aria-hidden />
              Independent design studio · Lisbon &amp; Copenhagen
            </p>
          </Reveal>

          <h1 className="gt-chr__h1">
            <BlurWords text="We make things that have to" />{" "}
            <em className="gt-chr__h1-em">
              <BlurWords text="outlive the campaign" delay={0.26} />
            </em>
          </h1>

          <Reveal delay={0.4}>
            <p className="gt-chr__lede">
              Fourteen years of identity, typeface and interface work for institutions that measure
              results in decades. Nine people. No account managers between you and whoever is drawing.
            </p>
          </Reveal>

          <Reveal delay={0.5}>
            <div className="gt-chr__actions">
              <a className="gt-chr__btn gt-chr__btn--primary" href="#work">
                See selected work
              </a>
              <a className="gt-chr__btn" href="#process">
                How we work
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.6}>
            <dl className="gt-chr__herostats">
              {STATS.slice(0, 3).map((s) => (
                <div key={s.id} className="gt-chr__herostat">
                  <dt className="gt-chr__herostat-v">
                    <NumberTicker value={s.value} suffix={s.suffix} duration={1.4} />
                  </dt>
                  <dd className="gt-chr__herostat-k">{s.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="gt-chr__wall">
          <AngledMediaWall
            tiles={WALL_TILES}
            angle={-9}
            rows={3}
            durationSec={44}
            eyebrow="Selected archive"
            title="2012 — 2026"
            onSelectTile={(t) => setSelected(t.id)}
          />
        </div>
      </header>

      {/* -------------------------------------------------------- clients */}
      <section className="gt-chr__clients" aria-label="Clients">
        <Marquee speed={46} gap={0} pauseOnHover fadeEdges>
          {CLIENTS.map((c) => (
            <span key={c} className="gt-chr__client">
              {c}
            </span>
          ))}
        </Marquee>
      </section>

      {/* ----------------------------------------------------------- work */}
      <section className="gt-chr__section gt-chr__section--work">
        <div className="gt-chr__shell">
          <SectionHead
            id="work"
            index="01"
            title="Selected work"
            lede="Six projects that show the range. The archive runs to two hundred and twelve."
          />

          <Reveal className="gt-chr__featured">
            <MagnifierLensCard zoomFactor={1.5} lensSize={132}>
              <article className="gt-chr__fcard" style={{ "--proj": featured.accent } as React.CSSProperties}>
                <div className="gt-chr__fcard-canvas" aria-hidden>
                  <span className="gt-chr__fcard-ring" />
                  <span className="gt-chr__fcard-ring gt-chr__fcard-ring--2" />
                  <span className="gt-chr__fcard-sun" />
                  <span className="gt-chr__fcard-line" />
                </div>
                <div className="gt-chr__fcard-meta">
                  <span className="gt-chr__fcard-index">{featured.index}</span>
                  <h3 className="gt-chr__fcard-title">{featured.title}</h3>
                  <p className="gt-chr__fcard-disc">{featured.discipline}</p>
                  <p className="gt-chr__fcard-blurb">{featured.blurb}</p>
                  <span className="gt-chr__fcard-year">{featured.year}</span>
                </div>
              </article>
            </MagnifierLensCard>
            <p className="gt-chr__hint">Move the pointer across the mark to inspect it up close.</p>
          </Reveal>

          <ul className="gt-chr__grid">
            {rest.map((p, i) => (
              <li key={p.id}>
                <Reveal delay={i * 0.06}>
                  <SelectionFrame active="hover" color={p.accent} label={p.discipline} labelCorner="top-left">
                    <article
                      className="gt-chr__card"
                      style={{ "--proj": p.accent } as React.CSSProperties}
                      data-selected={selected === p.id ? "true" : "false"}
                    >
                      <span className="gt-chr__card-index">{p.index}</span>
                      <h3 className="gt-chr__card-title">{p.title}</h3>
                      <p className="gt-chr__card-blurb">{p.blurb}</p>
                      <footer className="gt-chr__card-foot">
                        <span className="gt-chr__card-disc">{p.discipline}</span>
                        <span className="gt-chr__card-year">{p.year}</span>
                      </footer>
                    </article>
                  </SelectionFrame>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --------------------------------------------------------- studio */}
      <section className="gt-chr__section gt-chr__section--studio" id="studio">
        <div className="gt-chr__shell">
          <SectionHead index="02" title="The studio" />
        </div>
        <ScrollTextReveal
          text="We are nine people in two cities. We take four projects a year, which is fewer than we could and more than is comfortable. Everyone who shows you work also made it. There is no new business team, no strategist who leaves after the kickoff, and no deck that gets thrown away once the real work starts."
          eyebrow="How we are built"
          useWindowScroll
          sticky
          scrubLength="200vh"
          stickyTop={120}
        />
        <div className="gt-chr__shell">
          <Reveal>
            <ul className="gt-chr__disciplines">
              {DISCIPLINES.map((d, i) => (
                <li key={d} className="gt-chr__discipline">
                  {/* Wrapped so the hover nudge can be a transform: the row
                      carries the hairline, so translating the row itself
                      would drag the border with it. */}
                  <span className="gt-chr__discipline-in">
                    <span className="gt-chr__discipline-n">{String(i + 1).padStart(2, "0")}</span>
                    {d}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- process */}
      <section className="gt-chr__section gt-chr__section--process">
        <div className="gt-chr__shell">
          <SectionHead
            id="process"
            index="03"
            title="Fourteen weeks, every time"
            lede="The shape of a project does not change much. Scroll through it."
          />
        </div>
        <div className="gt-chr__panels">
          <PinnedHorizontalScroll items={PROCESS_PANELS} showProgress />
        </div>
      </section>

      {/* ----------------------------------------------------- case studies */}
      <section className="gt-chr__section gt-chr__section--cases">
        <div className="gt-chr__shell">
          <SectionHead index="04" title="Four, in detail" />
          <div className="gt-chr__stack">
            <StickyCardStack items={CASE_STUDIES} scaleStep={0.04} topOffset={14} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- numbers */}
      <section className="gt-chr__section gt-chr__section--numbers">
        <div className="gt-chr__shell">
          <div className="gt-chr__numbers">
            {STATS.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.07} className="gt-chr__number">
                <span className="gt-chr__number-v">
                  <NumberTicker value={s.value} suffix={s.suffix} duration={1.6} />
                </span>
                <span className="gt-chr__number-k">{s.label}</span>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1}>
            <div className="gt-chr__flap">
              <SplitFlapBoard
                phrases={["CHRONICLE", "SINCE 2012", "LISBON", "COPENHAGEN", "NINE PEOPLE"]}
                length={11}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ testimonials */}
      <section className="gt-chr__section gt-chr__section--words">
        <div className="gt-chr__shell">
          <SectionHead index="05" title="In their words" />
          <Reveal>
            <div className="gt-chr__quotes">
              <NumberedQuoteCarousel slides={QUOTES} intervalMs={9000} autoPlay />
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- journal */}
      <section className="gt-chr__section gt-chr__section--journal">
        <div className="gt-chr__shell">
          <SectionHead
            id="journal"
            index="06"
            title="Journal"
            lede="Occasional notes on the parts of the work that are hard to show."
          />
          <ul className="gt-chr__journal">
            {JOURNAL.map((j, i) => (
              <li key={j.id}>
                <Reveal delay={i * 0.06}>
                  <a className="gt-chr__post" href="#journal">
                    <span className="gt-chr__post-date">{j.date}</span>
                    <span className="gt-chr__post-title">{j.title}</span>
                    <span className="gt-chr__post-excerpt">{j.excerpt}</span>
                    <span className="gt-chr__post-arrow" aria-hidden>
                      →
                    </span>
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------- cta */}
      <section className="gt-chr__cta" id="contact">
        <MarqueeCta label="Start a project" href="#contact" speed={34} repeat={4} size="clamp(38px, 8vw, 104px)" />
        <div className="gt-chr__shell">
          <Reveal>
            <p className="gt-chr__cta-note">
              We take four projects a year. Tell us what you are making and when it has to exist by —
              <a href="#contact"> hello@chronicle.studio</a>
            </p>
          </Reveal>
        </div>
      </section>

      <FooterBlocks
        brandName="Chronicle"
        tagline="Independent design studio. Identity, type and interface for institutions that think in decades."
        statusText="Taking enquiries for Q2 2027"
        columns={FOOTER_COLUMNS}
        socials={FOOTER_SOCIALS}
        newsletter
        newsletterPlaceholder="Journal, four times a year"
        copyright="© 2026 Chronicle Studio"
        legalLinks={[
          { label: "Imprint", href: "#" },
          { label: "Privacy", href: "#" },
        ]}
      />
    </div>
  )
}

export default ChronicleCreativePortfolioTemplate
