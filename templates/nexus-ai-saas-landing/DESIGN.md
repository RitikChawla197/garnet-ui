# Nexus AI SaaS Landing (`nexus-ai-saas-landing`)

- **Paid Market Equivalent:** $149 (Magic UI Pro / Tailark Pro / Tailwind Plus)
- **Category:** Marketing & AI SaaS
- **Status:** Design Ready (`template.tsx` + `template.css`)

## Design System & Visual Direction
- **Palette:** Dark Obsidian `#0E0E12` primary canvas / Crisp `#FFFFFF` light mode toggle, `--accent: #C01C3C` Garnet Crimson focal tokens, 95% neutral monochrome typography (`#EDEDEF` / `#18181B`).
- **Surface Hierarchy:** Hairline specular elevation (`inset 0 0 0 1px rgba(...)`), `16px–22px` squircle shells (`corner-shape: squircle`).
- **Motion Choreography:** Scroll-docking navbar bloom (`ScrollDockingHeader`), infinite ticker (`Marquee`), interactive tabular billing swap (`ProPricingMatrix`), and inline submit closure (`WaitlistEnvelope`).

## Section & Garnet Component Map
1. **Top Navigation & Docked Header (`ScrollDockingHeader`)** — Compact hero top masthead transitioning seamlessly into a sticky status capsule past scroll fold.
2. **Hero Stage (`HeroSections` + Theme/Layout Toggle)** — Switchable Split / Centered SaaS hero frame above-the-fold.
3. **Ecosystem Trust Ticker (`Marquee`)** — GPU-composited partner & capability ticker with smooth edge fades.
4. **Product Capabilities (`BentoFeatureShowcase`)** — 2×2 asymmetric bento mixing embedded CLI terminal, compliance checks, and global P95 latency cards.
5. **Competitive Differentiation (`FeatureComparison`)** — Filterable product comparison grid with animated checkmark paths.
6. **Customer Proof (`TestimonialWall`)** — Switchable Horizontal Marquee / Opposing Dual Vertical Lanes.
7. **Billing & Conversion (`ProPricingMatrix` + `FaqAccordion` + `WaitlistEnvelope`)** — Annual/Monthly billing toggle + grouped searchable FAQ + sealable waitlist envelope.
8. **Global Footer (`FooterBlocks`)** — Multi-column studio footer with live Operational pulse.
