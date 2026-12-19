"use client"

import * as React from "react"
import "./solaris-ai-workforce.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { AnnouncementPill } from "@/components/ui/announcement-pill"
import { BrowserWindowMockup } from "@/components/ui/browser-window-mockup"
import { LiveValuePulse } from "@/components/ui/live-value-pulse"
import { AnimatedChartDrawIn, type ChartVariant } from "@/components/ui/animated-chart-draw-in"
import { DataGrid } from "@/components/ui/data-grid"
import { Marquee } from "@/components/ui/marquee"
import { OrbitCards } from "@/components/ui/orbit-cards"
import { IsometricLayeredMockup } from "@/components/ui/isometric-layered-mockup"
import { AnimatedNodeBeam } from "@/components/ui/animated-node-beam"
import { WorkflowBuilder } from "@/components/ui/workflow-builder"
import { FeatureOutcomeCards } from "@/components/ui/feature-outcome-cards"
import { NumberedQuoteCarousel } from "@/components/ui/numbered-quote-carousel"
import { UsagePricingCard } from "@/components/ui/usage-pricing-card"
import { ComplianceSeals } from "@/components/ui/compliance-seals"

const NAV_LINKS = [
  { id: "features", label: "Features" },
  { id: "capabilities", label: "Capabilities" },
  { id: "use-cases", label: "Use Cases" },
  { id: "pricing", label: "Pricing" },
]

const CAPABILITY_ITEMS = [
  {
    id: "goal",
    title: "Goal-Oriented Agents",
    description:
      "Define high-level objectives and let agents plan, execute, and verify multi-step tasks autonomously.",
  },
  {
    id: "orch",
    title: "Multi-Agent Orchestration",
    description:
      "Coordinate specialized agents working together seamlessly across support, sales, and backend workflows.",
  },
  {
    id: "mem",
    title: "Advanced Memory Systems",
    description:
      "Persistent episodic and semantic context stores isolated strictly per customer workspace.",
  },
  {
    id: "rt",
    title: "Real-Time Processing",
    description:
      "Respond to live webhook events and customer inquiries with sub-second edge dispatch latency.",
  },
  {
    id: "sec",
    title: "Enterprise Security",
    description:
      "Bank-grade encryption, inline PII redaction, and role-based approval policies built in.",
  },
  {
    id: "an",
    title: "Analytics & Insights",
    description:
      "Track workflow completions, agent cost ratios, and continuous optimization metrics in real time.",
  },
]

const USE_CASE_ITEMS = [
  {
    id: "cs",
    badge: "Customer Service",
    title: "24/7 Intelligent Support",
    description:
      "Resolve inquiries instantly with agents that read account history, check policies, and trigger refunds cleanly.",
    metric: "85% faster resolution, 95% satisfaction",
  },
  {
    id: "sales",
    badge: "Sales & Marketing",
    title: "Automated Lead Generation",
    description:
      "AI agents that qualify leads, personalize outreach, and schedule meetings automatically.",
    metric: "3x conversion rate, 60% time saved",
  },
  {
    id: "ops",
    badge: "Operations",
    title: "Process Automation",
    description:
      "Streamline workflows with agents handling data entry, document processing, and task coordination.",
    metric: "70% cost reduction, 99.9% accuracy",
  },
  {
    id: "res",
    badge: "Research & Analysis",
    title: "Continuous Intelligence",
    description:
      "Synthesize market data, generate executive reports, and uncover patterns across datasets automatically.",
    metric: "10x faster research, deeper insights",
  },
]

const CONTRACT_ROWS = [
  { account: "Northstar Support", owner: "Ops Team", amount: "$4,800", status: "Paid" },
  { account: "Veltrix RevOps", owner: "Sales", amount: "$2,400", status: "Active" },
  { account: "MetricFlow Audit", owner: "Security", amount: "$1,950", status: "Paid" },
  { account: "CloudScale Sync", owner: "Platform", amount: "$3,200", status: "Active" },
]

const SOL_LOGO_ROWS = [
  ["Linear", "Splunk", "Dropbox", "Hopin"],
  ["Zapier", "Attentive", "Rippling", "Descript"],
]

const SOL_QUOTES = [
  {
    id: "q1",
    quote:
      "Solaris completely transformed how our operations team handles tier-1 tickets. We cut resolution time by 85% while keeping every action transparent and verifiable.",
    author: "Elena Vance",
    role: "VP of Engineering",
    company: "Northstar",
    initials: "EV",
  },
  {
    id: "q2",
    quote:
      "Our enterprise security review passed in 48 hours thanks to built-in PII boundaries, schema locks, and immutable agent span logs.",
    author: "Marcus Chen",
    role: "Head of Platform",
    company: "Arcadia Cloud",
    initials: "MC",
  },
  {
    id: "q3",
    quote:
      "Moving lead qualification and meeting scheduling to Solaris tripled outbound conversion while saving 60% of rep hours weekly.",
    author: "Nadia Alver",
    role: "VP Revenue Operations",
    company: "MetricFlow",
    initials: "NA",
  },
]

const SOL_SEALS = [
  { id: "pci", code: "PCI DSS", label: "COMPLIANT", detail: "PCI DSS v4.0 · Tokenized payment processing perimeter" },
  { id: "gdpr", code: "GDPR", label: "READY", detail: "GDPR Art. 28 · EU residency & isolated DPA boundary" },
  { id: "ccpa", code: "CCPA", label: "COMPLIANT", detail: "CCPA Verified · Zero cross-tenant training opt-out" },
]

const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Autonomous Agents", href: "#features" },
      { label: "Multi-Agent Orchestration", href: "#capabilities" },
      { label: "Memory Systems", href: "#capabilities" },
      { label: "Enterprise Security", href: "#capabilities" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "/components" },
      { label: "API Reference", href: "/components" },
      { label: "Agent Templates", href: "#use-cases" },
      { label: "Blog", href: "#top" },
    ],
  },
  {
    heading: "Use Cases",
    links: [
      { label: "Customer Support", href: "#use-cases" },
      { label: "Sales & Marketing", href: "#use-cases" },
      { label: "Process Automation", href: "#use-cases" },
      { label: "Data Analysis", href: "#use-cases" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Us", href: "#top" },
      { label: "Careers", href: "#top" },
      { label: "Contact Sales", href: "#pricing" },
      { label: "Privacy Policy", href: "#privacy" },
      { label: "Terms of Service", href: "#terms" },
    ],
  },
]

const HERO_SPRING = { type: "spring" as const, stiffness: 300, damping: 24 }

/** Atmospheric volumetric top-down canvas rays mirroring shadcn Solaris hero shader/beams. */
function HeroLightRays({ reduced }: { reduced: boolean }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const w = canvas.clientWidth || 1360
      const h = canvas.clientHeight || 880
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
    }
    resize()
    window.addEventListener("resize", resize)

    const draw = (t: number) => {
      const w = canvas.width
      const h = canvas.height
      if (!w || !h) return
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      ctx.globalCompositeOperation = "screen"

      const originX = w * 0.5
      const originY = -h * 0.08
      const sway = reduced ? 0 : Math.sin(t * 0.00045) * (w * 0.018)

      const rays = [
        { angle: -0.44, spread: 0.14, alpha: 0.11, blue: true },
        { angle: -0.26, spread: 0.16, alpha: 0.14, blue: true },
        { angle: -0.09, spread: 0.12, alpha: 0.13, blue: false },
        { angle: 0.04, spread: 0.18, alpha: 0.17, blue: true },
        { angle: 0.21, spread: 0.13, alpha: 0.11, blue: false },
        { angle: 0.39, spread: 0.15, alpha: 0.12, blue: true },
      ]

      for (let i = 0; i < rays.length; i++) {
        const r = rays[i]
        const drift = reduced ? 0 : Math.sin(t * 0.0006 + i * 1.3) * 0.028
        const leftA = r.angle - r.spread + drift
        const rightA = r.angle + r.spread + drift
        const reach = h * 0.94

        const x1 = originX + sway + Math.tan(leftA) * reach
        const x2 = originX + sway + Math.tan(rightA) * reach

        const grad = ctx.createLinearGradient(originX, 0, (x1 + x2) * 0.5, reach)
        if (r.blue) {
          grad.addColorStop(0, `rgba(0, 101, 252, ${r.alpha * 1.35})`)
          grad.addColorStop(0.45, `rgba(59, 130, 246, ${r.alpha * 0.55})`)
          grad.addColorStop(1, "rgba(0, 101, 252, 0)")
        } else {
          grad.addColorStop(0, `rgba(229, 240, 255, ${r.alpha * 0.85})`)
          grad.addColorStop(0.4, `rgba(147, 197, 253, ${r.alpha * 0.28})`)
          grad.addColorStop(1, "rgba(255, 255, 255, 0)")
        }

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(originX - w * 0.025 + sway * 0.25, originY)
        ctx.lineTo(originX + w * 0.025 + sway * 0.25, originY)
        ctx.lineTo(x2, reach)
        ctx.lineTo(x1, reach)
        ctx.closePath()
        ctx.fill()
      }

      ctx.restore()
      if (!reduced) {
        raf = window.requestAnimationFrame(draw)
      }
    }

    if (reduced) {
      draw(0)
    } else {
      raf = window.requestAnimationFrame(draw)
    }

    return () => {
      window.removeEventListener("resize", resize)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [reduced])

  return <canvas ref={canvasRef} className="gt-sol__rays-canvas" aria-hidden="true" />
}

/** Word-by-word unblur reveal matching shadcn Solaris typography choreography. */
function BlurWords({
  text,
  accentWord,
  accentClass = "gt-sol__blue",
  immediate = false,
  baseDelay = 0,
}: {
  text: string
  accentWord?: string
  accentClass?: string
  immediate?: boolean
  baseDelay?: number
}) {
  const reduced = Boolean(useReducedMotion())
  const words = text.split(" ")

  return (
    <>
      <span className="gt-sol__sr-only">{text}</span>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,!?]/g, "")
        const isAccent =
          accentWord &&
          accentWord
            .split(" ")
            .some((aw) => aw.replace(/[.,!?]/g, "").toLowerCase() === clean.toLowerCase())

        if (reduced) {
          return (
            <React.Fragment key={`${word}-${idx}`}>
              <span
                className={`gt-sol__word ${isAccent ? accentClass : ""}`.trim()}
                aria-hidden="true"
              >
                {word}
              </span>
              {idx < words.length - 1 ? " " : ""}
            </React.Fragment>
          )
        }

        return (
          <React.Fragment key={`${word}-${idx}`}>
            <motion.span
              className={`gt-sol__word ${isAccent ? accentClass : ""}`.trim()}
              aria-hidden="true"
              initial={
                immediate
                  ? false
                  : { opacity: 0, filter: "blur(10px)" }
              }
              animate={
                immediate
                  ? { opacity: 1, filter: "blur(0px)" }
                  : undefined
              }
              whileInView={
                immediate
                  ? undefined
                  : { opacity: 1, filter: "blur(0px)" }
              }
              viewport={immediate ? undefined : { once: true, amount: "some" }}
              transition={{
                duration: 0.42,
                delay: baseDelay + Math.min(idx * 0.045, 0.36),
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {word}
            </motion.span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        )
      })}
    </>
  )
}

/** Propagates pointer coordinates onto child cards for radial spotlight border glows. */
function handleSpotlightPointerMove(e: React.MouseEvent<HTMLElement>) {
  const card = (e.target as HTMLElement).closest(
    ".gt-sol__bento-card, .rg-foc__card",
  ) as HTMLElement | null
  if (!card) return
  const rect = card.getBoundingClientRect()
  card.style.setProperty("--mx", `${e.clientX - rect.left}px`)
  card.style.setProperty("--my", `${e.clientY - rect.top}px`)
}

export function SolarisAiWorkforceTemplate() {
  const reduced = Boolean(useReducedMotion())
  const navId = React.useId()
  const [activeNav, setActiveNav] = React.useState<string>("")
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [hoveredCta, setHoveredCta] = React.useState<"pri" | "sec" | null>(null)
  const [chartMode, setChartMode] = React.useState<ChartVariant>("line")
  const [billing, setBilling] = React.useState<"monthly" | "annual">("monthly")
  const [clients, setClients] = React.useState(42)
  const [messages, setMessages] = React.useState(89)

  // Lock native #0A0A0A dark scheme cleanly while mounted
  React.useEffect(() => {
    if (typeof document === "undefined") return
    const html = document.documentElement
    const wasLight = html.classList.contains("light")
    const prevScheme = html.style.colorScheme
    html.classList.remove("light")
    html.style.colorScheme = "dark"
    return () => {
      if (wasLight) html.classList.add("light")
      html.style.colorScheme = prevScheme
    }
  }, [])

  // Highlight active section on scroll while leaving top hero state clean
  React.useEffect(() => {
    if (typeof window === "undefined") return
    const onScroll = () => {
      if (window.scrollY < 320) {
        setActiveNav("")
        return
      }
      const probeY = window.innerHeight * 0.35
      let found = ""
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id)
        if (!el) continue
        const top = el.getBoundingClientRect().top
        if (top <= probeY) found = link.id
      }
      setActiveNav(found)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const simulateActivity = () => {
    setClients((n) => n + 3)
    setMessages((m) => m + 12)
  }

  return (
    <LayoutGroup id={`gt-sol-${navId}`}>
      <div className="gt-sol" data-theme="dark">
        {/* Ambient Volumetric Hero Light Rays */}
        <div className="gt-sol__rays" aria-hidden="true">
          <HeroLightRays reduced={reduced} />
        </div>

        {/* Fixed Frosted Pill Navbar (1024px centered pill pinned on scroll) */}
        <header className="gt-sol__header">
          <div className="gt-sol__nav">
            <a href="#top" className="gt-sol__brand" onClick={() => setActiveNav("")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2.5V8M12 16V21.5M2.5 12H8M16 12H21.5M5.3 5.3L9.2 9.2M14.8 14.8L18.7 18.7M18.7 5.3L14.8 9.2M9.2 14.8L5.3 18.7"
                  stroke="#0065FC"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
              <span>Solaris</span>
            </a>

            <nav className="gt-sol__links" aria-label="Primary navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="gt-sol__link"
                  data-active={activeNav === link.id ? "on" : undefined}
                  onClick={() => setActiveNav(link.id)}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="gt-sol__nav-right">
              <a href="#pricing" className="gt-sol__login">
                Login
              </a>
              <a href="#pricing" className="gt-sol__get-started">
                Get Started
              </a>
              <button
                type="button"
                className="gt-sol__burger"
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileOpen((v) => !v)}
              >
                {mobileOpen ? "✕" : "☰"}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {mobileOpen ? (
              <motion.div
                className="gt-sol__drawer"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reduced ? 0 : 0.18 }}
              >
                {[...NAV_LINKS, { id: "pricing", label: "FAQs" }].map((item) => (
                  <a
                    key={item.label}
                    href={`#${item.id}`}
                    className="gt-sol__drawer-link"
                    onClick={() => {
                      setActiveNav(item.id)
                      setMobileOpen(false)
                    }}
                  >
                    {item.label}
                  </a>
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        <main id="top" className="gt-sol__main">
          {/* Section 1: Hero & ShineBorder Solaris Workspace */}
          <section className="gt-sol__hero">
            <motion.div
              className="gt-sol__hero-copy"
              initial={false}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={reduced ? { duration: 0 } : HERO_SPRING}
            >
              <div className="gt-sol__ann gt-sol__ann-wrap">
                <AnnouncementPill
                  badge="New"
                  label="Agent orchestration is live"
                  href="#features"
                />
              </div>

              <h1 className="gt-sol__h1">
                <BlurWords text="Your AI Workforce," accentWord="AI Workforce," immediate />
                <br />
                <BlurWords text="Ready for Production." immediate />
              </h1>

              <p className="gt-sol__lead">
                Stop building prototypes and start deploying autonomous agents that actually deliver.
                Solaris powers multi-agent workflows that scale with your growth, not your headcount.
              </p>

              <div className="gt-sol__hero-ctas">
                <motion.a
                  href="#pricing"
                  className="gt-sol__cta gt-sol__cta--pri"
                  onMouseEnter={() => setHoveredCta("pri")}
                  onMouseLeave={() => setHoveredCta(null)}
                  animate={
                    reduced
                      ? undefined
                      : {
                          scaleX: hoveredCta === "pri" ? 1.03 : 1,
                          x: hoveredCta === "sec" ? -6 : 0,
                        }
                  }
                  transition={reduced ? { duration: 0 } : HERO_SPRING}
                >
                  Get Started Free
                </motion.a>
                <motion.a
                  href="#features"
                  className="gt-sol__cta gt-sol__cta--sec"
                  onMouseEnter={() => setHoveredCta("sec")}
                  onMouseLeave={() => setHoveredCta(null)}
                  animate={
                    reduced
                      ? undefined
                      : {
                          scaleX: hoveredCta === "sec" ? 1.03 : 1,
                          x: hoveredCta === "pri" ? 6 : 0,
                        }
                  }
                  transition={reduced ? { duration: 0 } : HERO_SPRING}
                >
                  Book Demo
                </motion.a>
              </div>
            </motion.div>

            {/* BrowserWindowMockup framed with a masked 1px shine border */}
            <div className="gt-sol__win">
              <span className="gt-sol__shine" aria-hidden="true" />
              <BrowserWindowMockup url="app.solaris.ai/dashboard" title="Dashboard Preview">
                <div className="gt-sol__ws">
                  <aside className="gt-sol__sb" aria-label="Workspace navigation">
                    <div className="gt-sol__sb-head">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M12 2.5V8M12 16V21.5M2.5 12H8M16 12H21.5M5.3 5.3L9.2 9.2M14.8 14.8L18.7 18.7M18.7 5.3L14.8 9.2M9.2 14.8L5.3 18.7"
                          stroke="#0065FC"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>Solaris</span>
                    </div>
                    <ul className="gt-sol__sb-list">
                      <li>Clients</li>
                      <li>Invoices</li>
                      <li data-active="on">
                        <span>Projects</span>
                        <span className="gt-sol__sb-cnt">8</span>
                      </li>
                      <li>Agents</li>
                      <li>Analytics</li>
                    </ul>
                  </aside>

                  <div className="gt-sol__ws-main">
                    <div className="gt-sol__ws-top">
                      <div className="gt-sol__search">Search clients or workflows…</div>
                      <div className="gt-sol__user">
                        <span className="gt-sol__user-av">IG</span>
                        <span>Ingrid Grudke · Enterprise</span>
                      </div>
                    </div>

                    <div className="gt-sol__greet">
                      <h2>Welcome back Leandro!</h2>
                      <div className="gt-sol__ws-btns">
                        <button type="button" className="gt-sol__ws-btn" onClick={simulateActivity}>
                          + Simulate Activity
                        </button>
                        <button
                          type="button"
                          className="gt-sol__ws-btn"
                          onClick={() => setChartMode((m) => (m === "line" ? "bar" : "line"))}
                        >
                          {chartMode === "line" ? "Bar Chart" : "Line Chart"}
                        </button>
                      </div>
                    </div>

                    <div className="gt-sol__kpis">
                      <LiveValuePulse label="Active Clients" value={clients} trendTone="accent" />
                      <LiveValuePulse label="Ongoing Projects" value={15} trendTone="accent" />
                      <LiveValuePulse label="Invoices Due" value={42} trendTone="accent" />
                      <LiveValuePulse label="Messages" value={messages} trendTone="accent" />
                    </div>

                    <div className="gt-sol__ws-split">
                      <div className="gt-sol__chart">
                        <AnimatedChartDrawIn
                          variant={chartMode}
                          title="Sales · $11,235 (↑ 5.3%)"
                          unit="k"
                          height={146}
                          data={[
                            { label: "Jan", value: 38 },
                            { label: "Feb", value: 52 },
                            { label: "Mar", value: 46 },
                            { label: "Apr", value: 64 },
                            { label: "May", value: 82 },
                            { label: "Jun", value: 96 },
                          ]}
                        />
                      </div>
                      <div className="gt-sol__contracts">
                        <DataGrid
                          height={158}
                          rows={CONTRACT_ROWS}
                          columns={[
                            { key: "account", label: "Recent Contracts", sortable: true },
                            { key: "owner", label: "Team", sortable: true },
                            { key: "amount", label: "Value", align: "right", sortable: true },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </BrowserWindowMockup>
            </div>
          </section>

          {/* Section 2: Borderless Monochrome Customer Proof Marquee */}
          <motion.section
            className="gt-sol__sec gt-sol__logos"
            aria-label="Companies using Solaris"
            initial={reduced ? false : { opacity: 0, y: 20, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {SOL_LOGO_ROWS.map((row, rowIdx) => (
              <Marquee key={`logo-row-${rowIdx}`} speed={40} gap={72} fadeEdges pauseOnHover>
                {row.map((name) => (
                  <span key={name} className="gt-sol__logo">
                    {name}
                  </span>
                ))}
              </Marquee>
            ))}
          </motion.section>

          {/* Section 3: Asymmetric 2x2 Architecture Bento with Mouse Spotlight */}
          <section id="features" className="gt-sol__sec">
            <div className="gt-sol__bento-layout">
              <div className="gt-sol__bento-intro">
                <span className="gt-sol__eyebrow">Features</span>
                <h2 className="gt-sol__h2">
                  <BlurWords text="Everything you need to scale your AI team" />
                </h2>
                <p className="gt-sol__sub">
                  Autonomous goal loops, modular context isolation, and coordinated decision routing
                  across your stack.
                </p>
                <a href="#pricing" className="gt-sol__text-link">
                  Book Demo →
                </a>
              </div>

              <div className="gt-sol__bento-grid" onMouseMove={handleSpotlightPointerMove}>
                <div className="gt-sol__bento-card">
                  <div className="gt-sol__bento-head">
                    <h3>Autonomous Goal Loops</h3>
                    <p>Self-correcting reasoning plans with verified acceptance checks.</p>
                    <div className="gt-sol__checks">
                      <span>✓ Goal planning</span>
                      <span>✓ Zero-drift retries</span>
                    </div>
                  </div>
                  <div className="gt-sol__bento-viz">
                    <OrbitCards />
                  </div>
                </div>

                <div className="gt-sol__bento-card">
                  <div className="gt-sol__bento-head">
                    <h3>Modular Stack Planes</h3>
                    <p>Strict separation between vector memory, policy checks, and edge runners.</p>
                    <div className="gt-sol__checks">
                      <span>✓ Scoped isolation</span>
                      <span>✓ Edge sync</span>
                    </div>
                  </div>
                  <div className="gt-sol__bento-viz">
                    <IsometricLayeredMockup
                      layers={[
                        { id: "v", title: "Vector Store", subtitle: "Tenant-scoped retrieval", metric: "14ms" },
                        { id: "g", title: "Policy Guard", subtitle: "Schema & PII firewall", metric: "0.4ms" },
                        { id: "m", title: "Edge Mesh", subtitle: "Deterministic workers", metric: "60fps" },
                      ]}
                    />
                  </div>
                </div>

                <div className="gt-sol__bento-card">
                  <div className="gt-sol__bento-head">
                    <h3>Hierarchical Routing Tree</h3>
                    <p>Branch tasks cleanly between specialized planner and execution agents.</p>
                    <div className="gt-sol__checks">
                      <span>✓ Smart routing</span>
                      <span>✓ Fallback guardrails</span>
                    </div>
                  </div>
                  <div className="gt-sol__bento-viz">
                    <AnimatedNodeBeam />
                  </div>
                </div>

                <div className="gt-sol__bento-card">
                  <div className="gt-sol__bento-head">
                    <h3>Distributed Compute Fabric</h3>
                    <p>Low-latency execution nodes synchronized continuously over typed pipelines.</p>
                    <div className="gt-sol__checks">
                      <span>✓ Sub-150ms</span>
                      <span>✓ Trace replay</span>
                    </div>
                  </div>
                  <div className="gt-sol__bento-viz">
                    <WorkflowBuilder />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Capabilities 3x2 Grid with Radial Spotlight */}
          <section
            id="capabilities"
            className="gt-sol__sec gt-sol__center gt-sol__caps gt-sol__foc-wrap"
            onMouseMove={handleSpotlightPointerMove}
          >
            <span className="gt-sol__eyebrow">Capabilities</span>
            <h2 className="gt-sol__h2">
              <BlurWords text="Built for Autonomous Scale" />
            </h2>
            <p className="gt-sol__sub gt-sol__sub--center">
              Deploy intelligent agents engineered for speed, security, and continuous learning.
            </p>
            <FeatureOutcomeCards
              variant="capability"
              columns={3}
              items={CAPABILITY_ITEMS}
              revealOnScroll
            />
          </section>

          {/* Section 5: Use Cases 2x2 Grid with Radial Spotlight */}
          <section
            id="use-cases"
            className="gt-sol__sec gt-sol__center gt-sol__ucs gt-sol__foc-wrap"
            onMouseMove={handleSpotlightPointerMove}
          >
            <span className="gt-sol__eyebrow">Use Cases</span>
            <h2 className="gt-sol__h2">
              <BlurWords text="Built for Every Team" />
            </h2>
            <p className="gt-sol__sub gt-sol__sub--center">
              Automate support, qualify leads, and orchestrate internal operations from one unified workforce.
            </p>
            <FeatureOutcomeCards
              variant="outcome"
              columns={2}
              items={USE_CASE_ITEMS}
              revealOnScroll
            />
          </section>

          {/* Section 6: Seamless Full-Bleed Testimonials Spotlight (10s Auto-Advance) */}
          <section className="gt-sol__quote-band">
            <div className="gt-sol__quote-inner">
              <NumberedQuoteCarousel slides={SOL_QUOTES} intervalMs={10000} autoPlay />
            </div>
          </section>

          {/* Section 7: 3-Tier Solaris Pricing with Ambient Blue Glows */}
          <section id="pricing" className="gt-sol__sec gt-sol__center gt-sol__pricing-sec">
            <div className="gt-sol__pricing-orbs" aria-hidden="true">
              <span className="gt-sol__orb gt-sol__orb--top" />
              <span className="gt-sol__orb gt-sol__orb--left" />
              <span className="gt-sol__orb gt-sol__orb--right" />
            </div>

            <span className="gt-sol__eyebrow">Pricing</span>
            <h2 className="gt-sol__h2">
              <BlurWords text="Simple, Transparent Pricing" />
            </h2>
            <p className="gt-sol__sub gt-sol__sub--center">
              Start free, scale your user seats as your team grows, or partner for enterprise SLAs.
            </p>

            <div className="gt-sol__billing-seg" role="tablist" aria-label="Billing cadence">
              {(["monthly", "annual"] as const).map((mode) => {
                const on = billing === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className="gt-sol__billing-tab"
                    data-active={on ? "on" : undefined}
                    onClick={() => setBilling(mode)}
                  >
                    {on ? (
                      <motion.span
                        layoutId="gt-sol-billing-pill"
                        transition={reduced ? { duration: 0 } : HERO_SPRING}
                        className="gt-sol__billing-pill"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="gt-sol__billing-lbl">
                      {mode === "monthly" ? "Monthly" : "Annual"}
                      {mode === "annual" ? (
                        <span className="gt-sol__billing-off">-10%</span>
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="gt-sol__pricing-grid">
              <div className="gt-sol__tier">
                <div className="gt-sol__tier-upper">
                  <div className="gt-sol__tier-name">Starter</div>
                  <p className="gt-sol__tier-desc">
                    For individuals testing out autonomous agents.
                  </p>
                  <div className="gt-sol__tier-price">
                    <strong>$0</strong>
                    <span>/free trial</span>
                  </div>
                  <hr className="gt-sol__tier-hr" />
                  <ul className="gt-sol__tier-list">
                    <li>Up to 5 active agents</li>
                    <li>Local trace inspector</li>
                    <li>Community support</li>
                    <li>10k tokens / month</li>
                  </ul>
                </div>
                <a href="#top" className="gt-sol__tier-btn">
                  Get Started
                </a>
              </div>

              <div className="gt-sol__tier-pro">
                <UsagePricingCard
                  tierName="Professional"
                  badge="Popular"
                  defaultSeats={3}
                  minSeats={1}
                  maxSeats={20}
                  annualDiscountPct={10}
                  ctaLabel="Start 14-Day Trial"
                  billing={billing}
                  onBillingChange={setBilling}
                  hideBillingToggle
                />
              </div>

              <div className="gt-sol__tier">
                <div className="gt-sol__tier-upper">
                  <div className="gt-sol__tier-name">Enterprise</div>
                  <p className="gt-sol__tier-desc">
                    Dedicated isolated infrastructure and custom SLAs.
                  </p>
                  <div className="gt-sol__tier-price">
                    <strong>Custom</strong>
                    <span>/pricing</span>
                  </div>
                  <hr className="gt-sol__tier-hr" />
                  <ul className="gt-sol__tier-list">
                    <li>Dedicated VPC &amp; BYOK</li>
                    <li>SOC 2 Type II + HIPAA</li>
                    <li>Custom guardrail rules</li>
                    <li>24/7 dedicated team</li>
                  </ul>
                </div>
                <a href="#top" className="gt-sol__tier-btn">
                  Contact Sales
                </a>
              </div>
            </div>
          </section>

          {/* Section 8: Borderless Seamless Closing CTA */}
          <section className="gt-sol__sec gt-sol__closing">
            <h2 className="gt-sol__closing-title">
              <BlurWords text="Build your first AI Agent today" accentWord="AI Agent" />
            </h2>
            <p className="gt-sol__sub gt-sol__sub--center">
              Launch autonomous production agents in minutes.
            </p>
            <div className="gt-sol__hero-ctas">
              <a href="#pricing" className="gt-sol__cta gt-sol__cta--pri">
                Get Started Free
              </a>
              <a href="#features" className="gt-sol__cta gt-sol__cta--sec">
                Book Demo
              </a>
            </div>
          </section>
        </main>

        {/* Section 9: Full-Bleed Architectural Solaris Footer */}
        <footer className="gt-sol__footer">
          <div className="gt-sol__footer-gridbg" aria-hidden="true" />
          <div className="gt-sol__footer-in">
            <div className="gt-sol__footer-top">
              <div className="gt-sol__footer-brandcol">
                <a href="#top" className="gt-sol__brand gt-sol__brand--lg">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 2.5V8M12 16V21.5M2.5 12H8M16 12H21.5M5.3 5.3L9.2 9.2M14.8 14.8L18.7 18.7M18.7 5.3L14.8 9.2M9.2 14.8L5.3 18.7"
                      stroke="#0065FC"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Solaris</span>
                </a>

                <p className="gt-sol__footer-tag">
                  Solaris empowers teams to create, deploy, &amp; manage intelligent AI agents at scale.
                </p>

                <div className="gt-sol__footer-socials" aria-label="Social links">
                  <a href="#slack" aria-label="Slack" className="gt-sol__social-ico">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5Zm6-1.5c0-.83-.67-1.5-1.5-1.5h-1.5v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5ZM9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5ZM3.5 15.5c0 .83.67 1.5 1.5 1.5h1.5v-1.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5Zm6-6H4.5C3.67 9.5 3 8.83 3 8s.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5Zm0-4.5c.83 0 1.5-.67 1.5-1.5S10.33 2 9.5 2 8 2.67 8 3.5V5h1.5Zm5 11h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5Zm0 4.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5V19H14.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                  <a href="#github" aria-label="GitHub" className="gt-sol__social-ico">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.86 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-1.02-.01-1.85-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.37-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                  <a href="#linkedin" aria-label="LinkedIn" className="gt-sol__social-ico">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18.4H5.7v-8.4h2.6v8.4ZM7 8.9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm11.4 9.5h-2.6v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3h-2.6v-8.4h2.5v1.1h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4v4.66Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                  <a href="#x" aria-label="X" className="gt-sol__social-ico">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                </div>
              </div>

              <nav className="gt-sol__footer-cols" aria-label="Footer navigation">
                {FOOTER_COLUMNS.map((col) => (
                  <div key={col.heading} className="gt-sol__footer-col">
                    <div className="gt-sol__footer-head">{col.heading}</div>
                    <ul className="gt-sol__footer-list">
                      {col.links.map((item) => (
                        <li key={item.label}>
                          <a href={item.href}>{item.label}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>

            <div className="gt-sol__footer-bottom">
              <div className="gt-sol__seals">
                <ComplianceSeals seals={SOL_SEALS} />
              </div>
              <p className="gt-sol__copy">Solaris Labs Software, Inc., 2026</p>
            </div>
          </div>
        </footer>
      </div>
    </LayoutGroup>
  )
}

export default SolarisAiWorkforceTemplate
