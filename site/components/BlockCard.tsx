"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { PricingSection } from "@/components/ui/pricing-section"
import { HeroSection } from "@/components/ui/hero-section"
import { FeatureGrid } from "@/components/ui/feature-grid"
import { SigninCard } from "@/components/ui/signin-card"
import { FaqSection } from "@/components/ui/faq-section"
import { Backdrop } from "@/components/ui/backdrop"
import { SpringIllustration } from "@/components/ui/spring-illustration"
import { StatsBand } from "@/components/ui/stats-band"
import { TestimonialGrid } from "@/components/ui/testimonial-grid"
import { CtaBand } from "@/components/ui/cta-band"
import { SiteFooter } from "@/components/ui/site-footer"
import { ComparisonTable } from "@/components/ui/comparison-table"
import { StepsSection } from "@/components/ui/steps-section"
import { NewsletterForm } from "@/components/ui/newsletter-form"
import { FeatureBento } from "@/components/ui/feature-bento"
import { LogoCloud } from "@/components/ui/logo-cloud"
import { TeamGrid } from "@/components/ui/team-grid"
import { ContactSection } from "@/components/ui/contact-section"
import { TimelineSection } from "@/components/ui/timeline-section"
import { SignupCard } from "@/components/ui/signup-card"
import { SiteHeader } from "@/components/ui/site-header"
import { DashboardShell } from "@/components/ui/dashboard-shell"
import { MaintenancePage } from "@/components/ui/maintenance-page"
import { NotFoundPage } from "@/components/ui/not-found-page"
import { ChangelogSection } from "@/components/ui/changelog-section"
import { BlogList } from "@/components/ui/blog-list"
import { SettingsPanel } from "@/components/ui/settings-panel"
import { IntegrationGrid } from "@/components/ui/integration-grid"
import type { BlockEntry } from "@/content/blocks"

/** One line per block, same shape as the illustration and background shelves. */

/**
 * The maintenance preview needs a deadline a few minutes out so the
 * countdown looks real, but the clock must not be read while the page
 * is being prerendered: under Next's cacheComponents a build-time
 * Date.now() is an error, and a timestamp baked into the HTML would
 * drift into the past anyway.
 *
 * So both passes render the same fixed date - identical on server and
 * client, so there is nothing for React to report as a mismatch - and
 * the real offset is taken once, after mount.
 */
const PREVIEW_FALLBACK = new Date("2030-01-01T00:00:00Z")

function MaintenancePreview() {
  const [until, setUntil] = React.useState(PREVIEW_FALLBACK)
  React.useEffect(() => {
    setUntil(new Date(Date.now() + 18 * 60_000))
  }, [])
  return <MaintenancePage until={until} statusHref="#status" />
}

const RENDERERS: Record<string, () => React.ReactNode> = {
  "pricing-section": () => <PricingSection />,
  /* The hero takes its backdrop as a slot, so the gallery is where the two
     are put together rather than the component. */
  "hero-section": () => <HeroSection backdrop={<Backdrop variant="beams" anchor="absolute" />} />,
  "feature-grid": () => (
    <FeatureGrid
      eyebrow="Why bother"
      features={[
        { title: "Install what you need", body: "The CLI copies files into your project. No package to upgrade, nothing to break on a major version.", media: <SpringIllustration scene="deploy" size={76} play="inView" /> },
        { title: "Takes your accent", body: "Every colour derives from one variable, so the library looks like your product rather than like ours.", media: <SpringIllustration scene="sync" size={76} play="inView" /> },
        { title: "Keyboard first", body: "Everything is operable without a pointer, and the animation is never the only way to tell what happened.", media: <SpringIllustration scene="secure" size={76} play="inView" /> },
      ]}
    />
  ),
  "signin-card": () => <SigninCard />,
  "faq-section": () => <FaqSection />,
  "logo-cloud": () => <LogoCloud />,
  "team-grid": () => <TeamGrid />,
  "contact-section": () => <ContactSection />,
  "timeline-section": () => <TimelineSection />,
  "signup-card": () => <SignupCard />,
  /* The preview card clips its overflow, and this header's dropdown is
     the whole point of the block, so the demo reserves room for it. */
  "site-header": () => (
    <div style={{ paddingBottom: 200 }}>
      <SiteHeader />
    </div>
  ),
  "dashboard-shell": () => <DashboardShell />,
  "maintenance-page": () => <MaintenancePreview />,
  "not-found-page": () => <NotFoundPage />,
  "changelog-section": () => <ChangelogSection />,
  "blog-list": () => <BlogList />,
  "settings-panel": () => <SettingsPanel />,
  "integration-grid": () => <IntegrationGrid />,
  "stats-band": () => <StatsBand />,
  "testimonial-grid": () => <TestimonialGrid />,
  "cta-band": () => <CtaBand backdrop={<Backdrop variant="mesh" anchor="absolute" />} />,
  "site-footer": () => <SiteFooter />,
  "comparison-table": () => <ComparisonTable />,
  "steps-section": () => <StepsSection />,
  "newsletter-form": () => <NewsletterForm />,
  "feature-bento": () => <FeatureBento />,
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** The logical width every preview is laid out at before being scaled. */
const FIT_WIDTH = 1240
/** Past this the preview is cropped rather than shrunk further. */
const MAX_STAGE = 360

/**
 * An unscaled gutter between the card's rounded corners and the preview.
 *
 * The card's 16px radius is fixed, but a block's own padding is scaled
 * down with the preview - at the gallery's typical scale, 24px of
 * section padding renders as 9px, which is already inside the corner
 * curve. On a narrow window the scale drops further and a left-aligned
 * heading runs into the rounding. This gutter does not scale, so the
 * clearance holds whatever the scale is.
 */
const STAGE_INSET = 12

export function BlockCard({
  entry,
  index,
  href,
  full,
}: {
  entry: BlockEntry
  index: number
  href?: string
  full?: boolean
}) {
  const reduce = useReducedMotion()
  const render = RENDERERS[entry.registryName]
  const cardRef = React.useRef<HTMLElement | null>(null)
  const fitRef = React.useRef<HTMLDivElement | null>(null)
  const [fit, setFit] = React.useState({ scale: 0.4, height: 300, cropped: false })

  /**
   * Both the scale and the stage height are measured, not guessed. The first
   * version hardcoded scale(0.305) against a stage that turned out to be
   * 490px wide, and pinned every stage to 330px against content ranging from
   * 507 to 832px tall - so every card had a different amount of dead space
   * and none of them lined up.
   *
   * The card is observed rather than the stage, because the stage's height
   * is the thing being set here and observing it would loop.
   */
  React.useLayoutEffect(() => {
    if (full) return
    const card = cardRef.current
    const el = fitRef.current
    if (!card || !el) return
    const measure = () => {
      /* The gutter is taken off the width before scaling, so the preview
         still fits exactly rather than overflowing into the clip. */
      const w = card.clientWidth - STAGE_INSET * 2
      if (w <= 0) return
      const scale = w / FIT_WIDTH
      const natural = el.scrollHeight * scale
      setFit({
        scale,
        height: Math.min(natural, MAX_STAGE),
        cropped: natural > MAX_STAGE + 1,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(card)
    return () => ro.disconnect()
  }, [full])

  /**
   * A block is a full-width section, so the gallery shows it at a fixed
   * logical width and scales the whole thing down - rather than letting it
   * reflow into a narrow card, which would preview the mobile layout and
   * tell you nothing about the one you are choosing.
   */
  const preview = (
    <div
      className="blk-card__stage"
      data-full={full || undefined}
      data-cropped={!full && fit.cropped ? "" : undefined}
      style={full ? undefined : { height: fit.height + STAGE_INSET * 2 }}
    >
      {full ? (
        <div className="blk-card__live">{render?.()}</div>
      ) : (
        <div
          ref={fitRef}
          className="blk-card__fit"
          aria-hidden="true"
          style={{ width: FIT_WIDTH, transform: `scale(${fit.scale})` }}
        >
          {render?.()}
        </div>
      )}
    </div>
  )

  if (full) return <div className="blk-card" data-full>{preview}</div>

  /**
   * The link lives in the caption and spreads over the whole card with a
   * pseudo-element, rather than wrapping the preview. Wrapping it put real
   * anchors - the hero's buttons, the sign-in form's "Forgot?" - inside
   * another anchor, which is invalid HTML and made React throw away the
   * server markup and re-render the page on the client.
   */
  return (
    <motion.figure
      ref={cardRef}
      className="blk-card"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px 10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.42, ease: EASE, delay: index < 4 ? index * 0.07 : 0 }}
    >
      {preview}
      <figcaption className="blk-card__cap">
        <h3>
          {href ? (
            <Link href={href} className="blk-card__overlay">
              {entry.title}
            </Link>
          ) : (
            entry.title
          )}
        </h3>
        <p>{entry.tagline}</p>
      </figcaption>
    </motion.figure>
  )
}
