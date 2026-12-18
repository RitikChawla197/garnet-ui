/**
 * Full-page templates. Same idea as the component catalogue: plain data so
 * server components, routes and metadata can all read it.
 *
 * Adding a template = one entry here + a route under app/templates/<slug>.
 */

import { GITHUB } from "@/content/catalogue"

export interface TemplateEntry {
  slug: string
  /** Registry item name — what the CLI installs. */
  registryName: string
  title: string
  /** One line, shown on the card. */
  tagline: string
  /** The gap it fills, in the same voice as the component catalogue. */
  why: string
  preview: string
  previewAlt: string
  /** Sections the page is built from, in order. */
  sections: string[]
  /** Garnet components it composes, by catalogue slug. */
  uses: string[]
  accent: string
}

export const TEMPLATES: TemplateEntry[] = [
  {
    slug: "solaris",
    registryName: "solaris-ai-workforce",
    title: "Solaris",
    tagline: "AI workforce landing page",
    why: "A whole marketing page assembled from fourteen Garnet components — no bespoke one-off markup, no design system to adopt. Canvas light rays behind a frosted pill navbar, headlines that unblur word by word, and every grid revealing on scroll.",
    preview: "/templates/solaris.jpg",
    previewAlt: "Solaris landing page hero — frosted navbar over volumetric blue light rays, with a dashboard mockup below",
    sections: [
      "Hero",
      "Logo marquee",
      "Feature bento",
      "Capabilities",
      "Use cases",
      "Testimonial",
      "Pricing",
      "Footer",
    ],
    uses: [
      "announcement-pill",
      "browser-window-mockup",
      "marquee",
      "animated-chart-draw-in",
      "data-grid",
      "live-value-pulse",
      "orbit-cards",
      "isometric-layered-mockup",
      "animated-node-beam",
      "workflow-builder",
      "feature-outcome-cards",
      "numbered-quote-carousel",
      "usage-pricing-card",
      "compliance-seals",
    ],
    accent: "#0065fc",
  },
  {
    slug: "nexus",
    registryName: "nexus-ai-saas-landing",
    title: "Nexus",
    tagline: "AI SaaS landing page",
    why: "A marketing page built from ten components — docking header, split hero, stack marquee, bento showcase, comparison table, testimonial wall, pricing matrix, FAQ and waitlist. The template scales each one up from catalogue size to page size in its own stylesheet.",
    preview: "/templates/nexus.jpg",
    previewAlt: "Nexus landing page — split hero with live telemetry card over a light background",
    sections: ["Docking header", "Hero", "Stack marquee", "Bento showcase", "Comparison", "Testimonials", "Pricing", "FAQ", "Waitlist", "Footer"],
    uses: ["bento-feature-showcase", "faq-accordion", "feature-comparison", "footer-blocks", "hero-sections", "marquee", "pro-pricing-matrix", "scroll-docking-header", "testimonial-wall", "waitlist-envelope"],
    accent: "#c01c3c",
  },
  {
    slug: "studio",
    registryName: "garnet-studio-agent-workspace",
    title: "Garnet Studio",
    tagline: "Agent workspace IDE",
    why: "A three-pane agent IDE: branch forks and a command palette on the left, a live execution stream with reasoning, tool calls and an approval gate in the middle, context budget and citations on the right.",
    preview: "/templates/studio.jpg",
    previewAlt: "Garnet Studio agent IDE — three panes showing thread forks, an execution stream and context citations",
    sections: ["Branches & commands", "Execution stream", "Reasoning", "Tool calls", "Approval gate", "Context budget", "Citations"],
    uses: ["agent-execution-timeline", "approval-gate", "citation", "command-center", "conversation-branch-tree", "multi-modal-ai-prompt-composer", "rag-source-inspector", "reasoning-stream", "token-meter", "tool-call"],
    accent: "#c01c3c",
  },
  {
    slug: "sentinel",
    registryName: "sentinel-ai-governance-console",
    title: "Sentinel",
    tagline: "AI governance & FinOps console",
    why: "A trust and spend console: capacity gauge, edge guardrail radar, blocked policy violations, PII redaction, scoped tool permissions, rate-limit quotas, an audit trail and a cost dashboard.",
    preview: "/templates/sentinel.jpg",
    previewAlt: "Sentinel governance console — capacity gauge, radar sweep, policy violation and permission cards",
    sections: ["Capacity SLO", "Guardrail radar", "Policy violations", "PII redaction", "Tool permissions", "Quotas", "Audit trail", "Cost dashboard"],
    uses: ["animated-gauge", "audit-trail", "cost-usage-dashboard", "pii-redaction", "policy-violation", "quota-rate-limit", "sonar-radar-sweep", "tool-permission"],
    accent: "#c01c3c",
  },
  {
    slug: "vectordocs",
    registryName: "vectordocs-technical-docs",
    title: "VectorDocs",
    tagline: "Developer documentation portal",
    why: "A docs portal with a command palette, scroll progress rail, callouts, an animated install terminal, a before/after code slider, a live API response explorer and a proximity-aware page index.",
    preview: "/templates/vectordocs.jpg",
    previewAlt: "VectorDocs portal — quick search, API article, animated terminal and live endpoint preview",
    sections: ["Command palette", "Quick search", "Callouts", "Install terminal", "Code comparison", "API explorer", "Page index"],
    uses: ["animated-terminal", "api-response-explorer", "code-comparison-slider", "command-palette", "copy-button", "proximity-index-rail", "scroll-progress-rail", "signal-callout"],
    accent: "#c01c3c",
  },
]

export const templateCommand = (t: TemplateEntry) =>
  `npx shadcn@latest add ${GITHUB}/${t.registryName}`
