"use client"

import * as React from "react"
import "./nexus-ai-saas-landing.css"
import { ScrollDockingHeader } from "@/components/ui/scroll-docking-header"
import { HeroSections } from "@/components/ui/hero-sections"
import { Marquee } from "@/components/ui/marquee"
import { BentoFeatureShowcase } from "@/components/ui/bento-feature-showcase"
import { FeatureComparison } from "@/components/ui/feature-comparison"
import { TestimonialWall } from "@/components/ui/testimonial-wall"
import { ProPricingMatrix } from "@/components/ui/pro-pricing-matrix"
import { FaqAccordion } from "@/components/ui/faq-accordion"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { FooterBlocks } from "@/components/ui/footer-blocks"

const STACK_TAGS = [
  "Next.js 16",
  "React 19",
  "Motion Springs",
  "Zero Radix Lock-in",
  "Obsidian Dark + Crisp Light",
  "TypeScript Strict",
  "Reduced Motion Ready",
]

const TESTIMONIALS = [
  {
    id: "t1",
    author: "Maya Lin",
    role: "Staff Engineer",
    source: "X",
    verified: true,
    quote: "Dropped Tool Call and Approval Gate straight into our agent console in 10 minutes.",
  },
  {
    id: "t2",
    author: "Devon Patel",
    role: "Founder",
    source: "GitHub",
    verified: true,
    quote: "Zero external UI primitives meant our production bundle barely moved.",
  },
  {
    id: "t3",
    author: "Sora Takahashi",
    role: "Design Lead",
    source: "HN",
    verified: true,
    quote: "Light and dark obsidian tokens felt intentional straight out of the box.",
  },
  {
    id: "t4",
    author: "Elena Vance",
    role: "Head of Platform",
    source: "X",
    verified: true,
    quote: "Motion presets stay crisp at 60fps across every drawer and transition.",
  },
]

const COMPARE_ROWS = [
  { id: "zero", feature: "Zero UI primitives", hint: "Single TSX + CSS pair", primary: true, competitor: false },
  { id: "jsx", feature: "JS & TS copy mode", primary: true, competitor: "partial" as const },
  { id: "themes", feature: "Dark & light parity", primary: true, competitor: true },
  { id: "gov", feature: "Built-in AI governance kit", primary: true, competitor: false },
]

export function NexusAiSaasLandingTemplate() {
  const [light, setLight] = React.useState(false)

  const toggleTheme = () => {
    setLight((prev) => {
      const next = !prev
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("light", next)
      }
      return next
    })
  }

  return (
    <div className="gt-nexus comp__demo" data-theme={light ? "light" : undefined}>
      <h1 className="gt-nexus__sr-title">Nexus — AI platform for product teams</h1>
      <div className="gt-nexus__bar">
        <span className="gt-nexus__brand">Nexus AI · Free Garnet Template</span>
        <button
          type="button"
          className="gt-nexus__theme"
          onClick={toggleTheme}
        >
          {light ? "Dark Mode" : "Light Mode"}
        </button>
      </div>

      <main className="gt-nexus__main">
        <section className="gt-nexus__sec">
          <ScrollDockingHeader
            brand="Nexus Runtime"
            dockBadge="v3.2"
            ctaLabel="Start Free"
            threshold={40}
            heroEyebrow="AI Product Platform"
            heroTitle="Ship agent experiences faster"
            heroSubtitle="Composed from Garnet UI primitives with zero runtime bloat."
          />
        </section>

        <section className="gt-nexus__sec gt-nexus__center">
          <HeroSections
            variant="split"
            eyebrow="Production Ready"
            title="Interfaces with physical craft"
            subtitle="Deterministic agent controls, streaming telemetry, and tactile spring choreography."
          />
        </section>

        <section className="gt-nexus__sec">
          <Marquee speed={20} gap={12}>
            {STACK_TAGS.map((tag) => (
              <span key={tag} className="gt-nexus__pill">
                {tag}
              </span>
            ))}
          </Marquee>
        </section>

        <section className="gt-nexus__sec gt-nexus__center">
          <div className="gt-nexus__label">Platform Capabilities</div>
          <BentoFeatureShowcase
            cards={[
              {
                id: "b1",
                title: "Zero-dependency registry",
                description: "Copy components straight into your repository with no wrapper packages.",
                kind: "terminal",
                badge: "CLI",
                colSpan: 2,
              },
              {
                id: "b2",
                title: "Policy verification",
                description: "Deterministic schema & PII validation.",
                kind: "checks",
                badge: "Guard",
              },
              {
                id: "b3",
                title: "Edge dispatch",
                description: "Global regional latency breakdown.",
                kind: "metrics",
                badge: "P95",
              },
            ]}
          />
        </section>

        <section className="gt-nexus__sec gt-nexus__grid2">
          <div>
            <div className="gt-nexus__label">Why Teams Switch</div>
            <FeatureComparison
              productLabel="Nexus + Garnet"
              productBadge="MIT"
              competitorLabel="Typical UI Kit"
              rows={COMPARE_ROWS}
            />
          </div>
          <div>
            <div className="gt-nexus__label">Simple Plans</div>
            <ProPricingMatrix
              tiers={[
                { id: "core", name: "Core", monthly: 0, annual: 0, features: ["All 177 components", "MIT license"] },
                { id: "team", name: "Enterprise", monthly: 49, annual: 39, featured: true, features: ["Priority specs", "Custom design tokens"] },
              ]}
            />
          </div>
        </section>

        <section className="gt-nexus__sec gt-nexus__center">
          <div className="gt-nexus__label">Loved by Engineers</div>
          <TestimonialWall items={TESTIMONIALS} variant="marquee" speed={24} />
        </section>

        <section className="gt-nexus__sec gt-nexus__grid2">
          <div>
            <div className="gt-nexus__label">Questions</div>
            <FaqAccordion
              defaultOpenId="faq-1"
              items={[
                {
                  id: "faq-1",
                  group: "Licensing",
                  question: "Is this template completely free?",
                  answer: "Yes. Every Garnet UI component and template ships MIT-licensed as plain copy-paste source.",
                },
                {
                  id: "faq-2",
                  group: "Setup",
                  question: "Does it depend on Radix or Lucide?",
                  answer: "No. Everything runs on pure React, Motion springs, and inline SVGs.",
                },
              ]}
            />
          </div>
          <div className="gt-nexus__waitlist">
            <div className="gt-nexus__label">Early Access</div>
            <WaitlistEnvelope />
          </div>
        </section>

        <section className="gt-nexus__sec">
          <FooterBlocks
            brandName="Nexus AI"
            tagline="Free pro SaaS template powered by Garnet UI."
            statusText="All systems operational"
            compact
            columns={[
              {
                heading: "Product",
                links: [
                  { label: "Components", href: "#components" },
                  { label: "Templates", href: "#templates" },
                  { label: "Changelog", href: "#changelog" },
                ],
              },
              {
                heading: "Developers",
                links: [
                  { label: "CLI Docs", href: "#cli" },
                  { label: "Registry", href: "#registry" },
                ],
              },
            ]}
            socials={[
              { platform: "github", label: "GitHub", href: "#github" },
              { platform: "x", label: "X", href: "#x" },
            ]}
            legalLinks={[
              { label: "Privacy", href: "#privacy" },
              { label: "Terms", href: "#terms" },
            ]}
            copyright="© 2026 Garnet UI"
          />
        </section>
      </main>
    </div>
  )
}

export default NexusAiSaasLandingTemplate
