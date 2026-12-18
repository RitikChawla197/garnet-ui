# Garnet UI — Free Pro Templates Category

A curated collection of **12 production-grade templates** that typically sell for **$69–$199 each** across paid React/Next.js marketplaces — planned and composed directly out of Garnet UI's **177** copy-paste components and offered **100% Free**.

> Full roadmap & component dependency mapping: `planning/Garnet_UI_Next_Roadmap_And_Templates.xlsx`

---

## Ready Templates (Design Blueprints + Composed TSX/CSS)

| # | Folder | Template Name | Paid Web Equivalent | Category | Previews |
|---|---|---|---|---|---|
| 1 | [`nexus-ai-saas-landing/`](./nexus-ai-saas-landing/DESIGN.md) | **Nexus AI SaaS Landing** | $149 (Magic UI Pro / Tailark Pro) | Marketing & AI SaaS | **Shipped** — [live page](../site/app/templates/nexus/page.tsx) · [preview](../site/public/templates/nexus.jpg) |
| 2 | [`garnet-studio-agent-workspace/`](./garnet-studio-agent-workspace/DESIGN.md) | **Garnet Studio Agent Workspace** | $199 (Vercel AI Studio / Chatbot UI) | AI Product & Chat IDE | **Shipped** — [live page](../site/app/templates/studio/page.tsx) · [preview](../site/public/templates/studio.jpg) |
| 3 | [`sentinel-ai-governance-console/`](./sentinel-ai-governance-console/DESIGN.md) | **Sentinel AI Governance Console** | $179 (WorkOS / Vanta / FinOps Pro) | Enterprise Trust & FinOps | **Shipped** — [live page](../site/app/templates/sentinel/page.tsx) · [preview](../site/public/templates/sentinel.jpg) |
| 4 | [`vectordocs-technical-docs/`](./vectordocs-technical-docs/DESIGN.md) | **VectorDocs Technical Documentation** | $129 (Mintlify / Nextra Pro) | Documentation & API Portal | **Shipped** — [live page](../site/app/templates/vectordocs/page.tsx) · [preview](../site/public/templates/vectordocs.jpg) |
| 5 | [`solaris-ai-workforce/`](./solaris-ai-workforce/DESIGN.md) | **Solaris AI Workforce** | $149 (shadcn.io Solaris Pro) | AI Agent Startup Landing | **Shipped** — [live page](../site/app/templates/solaris/page.tsx) · [preview](../site/public/templates/solaris.jpg) |

---

> **All five are now shipped.** Once a template ships, its source of truth moves to
> `site/components/templates/<slug>.{tsx,css}` and the registry (`registry:block`), and it gets a
> route under `site/app/templates/<route>/`. These folders keep their `DESIGN.md` and preview
> renders as the design record; The composed source lives in `site/`, so there is no second copy to drift.

---

## Full 12-Template Roadmap (`planning/Garnet_UI_Next_Roadmap_And_Templates.xlsx`)

5. **Chronicle Creative Portfolio & Studio** (`chronicle-creative-portfolio`) — $99 Agency Motion Showcase
6. **Pulse Changelog & Release Hub** (`pulse-changelog-hub`) — $79 Product Updates Portal
7. **Relay Automation Workflow Studio** (`relay-automation-studio`) — $169 AI Node & Workflow IDE
8. **Ledger FinOps & Billing Portal** (`ledger-finops-billing-portal`) — $149 Billing & Analytics Console
9. **SyncBoard Multiplayer Canvas** (`syncboard-multiplayer-canvas`) — $159 Collaborative Board
10. **Apex DevTools & API Playground** (`apex-devtools-playground`) — $139 API & Eval Workbench
11. **Forma Editorial Onboarding & Launch** (`forma-editorial-launch`) — $69 Kinetic Launch Funnel
12. **Orbit SaaS Starter Kit** (`orbit-saas-starter-kit`) — $119 Fullstack Auth, Settings & Upload Shell

Each ready template directory includes:
- `DESIGN.md` — Layout hierarchy, visual tokens, section-by-section Garnet UI component wiring, and responsive choreography
- `template.tsx` — Composed Next.js React implementation importing real `@/components/ui/*` components
- `template.css` — Self-contained light + dark theme shell & section layout styles
- `preview-dark.png` & `preview-light.png` — Above-the-fold dark & light desktop captures (`1360×860 @2x`)
- `preview-full-dark.png` & `preview-full-light.png` — Full-page dark & light renders
