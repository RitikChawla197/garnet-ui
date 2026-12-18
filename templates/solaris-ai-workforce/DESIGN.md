# Solaris AI Workforce (`solaris-ai-workforce`)

- **Approved Figma Blueprint:** [`Solaris AI Workforce — Garnet Component System`](https://www.figma.com/design/7bb3TvJjI0I2VRjd9pstRo?node-id=2-35)
- **Visual System:** Pure shadcn Solaris palette (`#0A0A0A` canvas, `#121212`/`#171717` / `rgba(38, 38, 38, 0.5)` surfaces, `1px solid rgba(255, 255, 255, 0.1)` borders, **`#0065FC`** Electric Blue brand accent, `#FAFAFA` / `#A1A1A1` typography) with zero Garnet crimson tokens.
- **Category:** Marketing & AI Agents
- **Status:** Production Ready. Source of truth is `site/components/templates/solaris-ai-workforce.{tsx,css}`; published to the registry as `solaris-ai-workforce`.
- **Typography:** Geist, loaded per-page in `site/app/templates/solaris/page.tsx` as `--font-geist-sans`. H1 60/400, H2 48/400, body 16/24 — matching the reference's light-weight type rather than a bolder default.

## Customized Garnet Component Architecture
1. **Hero & 2-Pane SaaS Workspace (`AnnouncementPill` + `BrowserWindowMockup` + `LiveValuePulse` + `AnimatedChartDrawIn` + `DataGrid`):** Real sidebar/topbar SaaS layout with live activity simulation, silver `#E5E5E5` line/bar chart, and sortable contract rows.
2. **Partner Proof (`Marquee`):** Two infinite 40s rows with edge fades and hover-pause, matching the reference's scrolling logo strip. (Previously a static `LogoWall` grid.)
3. **Architecture Bento (`OrbitCards` + `IsometricLayeredMockup` + `AnimatedNodeBeam` + `WorkflowBuilder`):** Re-themed to `#0A0A0A` + `#0065FC` architectural cards with checklisted capability chips.
4. **Capabilities & Use Cases (`FeatureOutcomeCards`):** Seamless `#0A0A0A` hairline cards featuring `#262626` icon badges (`capability` mode) and `rgba(0, 101, 252, 0.2)` pills + `#0065FC` `↗` metrics (`outcome` mode).
5. **Testimonials (`NumberedQuoteCarousel`):** Full-bleed monochrome spotlight with architectural square grid backdrop and `#FFFFFF` progress bar.
6. **3-Tier Pricing (`UsagePricingCard` + Tier Cards):** Solid `#0065FC` highlighted `Professional` tier with `#EFF6FF` typography, borderless stepped `1–20` seat slider, and white CTA (`#000000` ink). Billing cadence is driven by a centred Monthly / Annual control above the grid, via the card's `billing` / `onBillingChange` props.
7. **Closing CTA & Architectural Footer (`ComplianceSeals` + template markup):** Conversion closer and `#0A0A0A` vertical-grid footer, with `#2B2B2B` circular `PCI DSS`, `GDPR` and `CCPA` seals. The CTA and footer layout are the template's own markup, not separate components.

## Motion

Scroll reveals use `opacity 0 → 1`, `blur(10px) → 0`, `translateY(20px) → 0`. Headline words animate opacity and blur only, with an `sr-only` copy of the full sentence for screen readers. The hero card carries a single masked 1px shine border at 14s — no second spinning beam.
