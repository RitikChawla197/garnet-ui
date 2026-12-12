"use client"

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { GarnetLogo } from "@/components/GarnetLogo"
import { InstallCommand } from "@/components/InstallCommand"
import { Stagger, Item } from "@/components/Motion"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"
import { ReasoningStream } from "@/components/ui/reasoning-stream"
import { CitedText } from "@/components/ui/citation"
import { DiffProposal } from "@/components/ui/diff-proposal"
import { AgentTimeline, type AgentStep } from "@/components/ui/agent-timeline"
import { TokenMeter } from "@/components/ui/token-meter"
import { ENTRIES, GITHUB } from "@/content/catalogue"

type ScenarioId = "research" | "edit" | "plan"

const SCENARIOS: Array<{ id: ScenarioId; label: string; slug: string }> = [
  { id: "research", label: "Research & Cite", slug: "tool-call" },
  { id: "edit", label: "Edit & Diff", slug: "diff-proposal" },
  { id: "plan", label: "Agent Plan", slug: "agent-timeline" },
]

const PLAN_STEPS: AgentStep[] = [
  { id: "manifest", label: "Read registry.json", detail: "Resolved 6 AI interface primitives.", status: "done", meta: "0.3s" },
  { id: "install", label: "Install tool-call & citation", detail: "Copied self-contained TSX + CSS tokens.", status: "active", meta: "0.8s" },
  { id: "verify", label: "Verify reduced-motion & types", detail: "Zero TypeScript errors across routes.", status: "pending", meta: "0.4s" },
]

function ResearchTrace() {
  const [status, setStatus] = React.useState<ToolCallStatus>("running")

  React.useEffect(() => {
    const id = window.setTimeout(() => setStatus("success"), 1150)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className="hstage__stack">
      <ReasoningStream
        speed={20}
        collapseOnFinish={false}
        text="Check the registry manifest first, verify peer dependencies, then return a cited summary."
      />
      <ToolCall
        name="search_registry"
        status={status}
        durationMs={status === "success" ? 1150 : undefined}
        args={{ query: "garnet-ui tool-call citation" }}
        result={'{ "items": 2, "primitives": "none" }'}
      />
      <div className="hstage__answer">
        <CitedText
          text="Garnet installs standalone React + Motion files via the shadcn CLI[1] with CSS variables scoped to each component[2]."
          sources={[
            {
              title: "shadcn Registry Docs",
              url: "https://ui.shadcn.com/docs/registry",
              snippet: "Distribute self-contained components from any repo.",
            },
            {
              title: "Garnet UI — Theming",
              url: "https://github.com/ritikchawla197/garnet-ui",
              snippet: "Every colour is a scoped CSS custom property.",
            },
          ]}
        />
      </div>
      <TokenMeter used={38400} limit={200000} label="Context" cost={0.14} />
    </div>
  )
}

function EditTrace() {
  return (
    <div className="hstage__stack">
      <ToolCall
        name="read_file"
        status="success"
        durationMs={240}
        args={{ path: "app/layout.tsx" }}
        result="Read 42 lines"
      />
      <DiffProposal
        filename="components/ui/tool-call.tsx"
        startLine={18}
        lines={[
          { type: "context", text: "  durationMs?: number" },
          { type: "remove", text: "  status?: string" },
          { type: "add", text: '  status?: "pending" | "running" | "success" | "error"' },
          { type: "context", text: "  defaultOpen?: boolean" },
        ]}
      />
    </div>
  )
}

function PlanTrace() {
  const [steps, setSteps] = React.useState<AgentStep[]>(PLAN_STEPS)

  React.useEffect(() => {
    const t1 = window.setTimeout(() => {
      setSteps([
        { ...PLAN_STEPS[0], status: "done" },
        { ...PLAN_STEPS[1], status: "done" },
        { ...PLAN_STEPS[2], status: "active" },
      ])
    }, 950)
    const t2 = window.setTimeout(() => {
      setSteps(PLAN_STEPS.map((s) => ({ ...s, status: "done" })))
    }, 1900)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  return (
    <div className="hstage__stack">
      <AgentTimeline steps={steps} />
      <TokenMeter used={142800} limit={200000} label="Session budget" cost={0.62} />
    </div>
  )
}

export function HeroShowcase() {
  const [scenario, setScenario] = React.useState<ScenarioId>("research")
  const [replayKey, setReplayKey] = React.useState(0)
  const reduce = useReducedMotion()

  const active = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0]

  const switchScenario = (id: ScenarioId) => {
    setScenario(id)
    setReplayKey((k) => k + 1)
  }

  return (
    <section className="hero">
      <GarnetLogo className="hero__mark-bg" variant="mono" size={860} aria-hidden />
      <Stagger className="hero__in" delay={0.05} gap={0.06}>
        <Item>
          <Link href="/components/diff-proposal" className="hero__badge">
            <GarnetLogo size={14} variant="solid" />
            <span>Drop 02 · Diff Proposal, Timeline &amp; Token Meter</span>
            <svg
              viewBox="0 0 16 16"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3.5 8h9M8.5 4l4 4-4 4" />
            </svg>
          </Link>
        </Item>

        <Item>
          <h1>
            The AI interface components <em>nobody ships</em>.
          </h1>
        </Item>

        <Item>
          <p className="hero__lede">
            The components that show what the model actually <em>did</em> — the tool it called, the
            reasoning behind it, the sources it used — get rebuilt by hand in every product.
          </p>
        </Item>

        <Item>
          <div className="hero__cta">
            <InstallCommand command={`npx shadcn@latest add ${GITHUB}/${active.slug}`} />
            <Link className="hero__start" href="/components">
              <span>Browse components</span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3.5 8h9M8.5 4l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </Item>

        <Item>
          <p className="hero__submeta">
            {ENTRIES.length} components · React 19 + Motion · Zero primitives · MIT
          </p>
        </Item>

        <Item className="w-full flex justify-center">
          <div className="hstage">
            <div className="hstage__bar">
              <div className="hstage__tabs" role="tablist" aria-label="Live AI trace scenarios">
                {SCENARIOS.map((s) => {
                  const on = scenario === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      className="hstage__tab"
                      onClick={() => switchScenario(s.id)}
                    >
                      {on && (
                        <motion.span
                          layoutId="hstage-pill"
                          className="tab__pill"
                          transition={
                            reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }
                          }
                        />
                      )}
                      <span className="tab__label">{s.label}</span>
                    </button>
                  )
                })}
              </div>

              <div className="hstage__right">
                <span className="hstage__live">
                  <span className="hstage__dot" aria-hidden="true" />
                  Live trace
                </span>
                <button
                  type="button"
                  className="hstage__replay"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  Replay
                </button>
              </div>
            </div>

            <div className="hstage__body">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${scenario}-${replayKey}`}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  {scenario === "research" ? (
                    <ResearchTrace />
                  ) : scenario === "edit" ? (
                    <EditTrace />
                  ) : (
                    <PlanTrace />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Item>
      </Stagger>
    </section>
  )
}
