"use client"

import * as React from "react"
import "./vectordocs-technical-docs.css"
import { CommandPalette, type CommandItem } from "@/components/ui/command-palette"
import { CopyButton } from "@/components/ui/copy-button"
import { ScrollProgressRail } from "@/components/ui/scroll-progress-rail"
import { SignalCallout } from "@/components/ui/signal-callout"
import { AnimatedTerminal } from "@/components/ui/animated-terminal"
import { CodeComparisonSlider } from "@/components/ui/code-comparison-slider"
import { ApiResponseExplorer } from "@/components/ui/api-response-explorer"
import { ProximityIndexRail } from "@/components/ui/proximity-index-rail"

const DOC_COMMANDS: CommandItem[] = [
  { id: "quickstart", label: "Quickstart · CLI Install", group: "Docs", shortcut: "G Q" },
  { id: "auth", label: "Authentication & Headers", group: "API", shortcut: "G A" },
  { id: "streaming", label: "SSE Streaming Spec", group: "API", shortcut: "G S" },
]

export function VectorDocsTechnicalDocsTemplate() {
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
    <div className="gt-docs comp__demo" data-theme={light ? "light" : undefined}>
      <header className="gt-docs__top">
        <span className="gt-docs__brand">VectorDocs · Developer Portal</span>
        <div className="gt-docs__cli">
          <code>npx shadcn@latest add @garnet/tool-call</code>
          <CopyButton value="npx shadcn@latest add @garnet/tool-call" iconOnly />
        </div>
        <button type="button" className="gt-docs__btn" onClick={toggleTheme}>
          {light ? "Dark" : "Light"}
        </button>
      </header>

      <div className="gt-docs__grid">
        <aside className="gt-docs__side">
          <div className="gt-docs__lbl">Quick Search</div>
          <CommandPalette items={DOC_COMMANDS} mode="inline" />
          <ScrollProgressRail />
        </aside>

        <article className="gt-docs__article">
          <h1 className="gt-docs__title">Deterministic Edge Runtime API</h1>
          <p className="gt-docs__lead">
            Install zero-wrapper UI & telemetry blocks directly as source, then test live endpoint payloads side-by-side.
          </p>

          <SignalCallout
            tone="signal"
            eyebrow="Edge v3.2 Migration"
            label="Use safeFetch for automatic trace propagation"
            detail="Automatically attaches traceparent and retries idempotent GET routes cleanly."
            metrics={[
              { label: "Overhead", value: "0.2ms" },
              { label: "Retries", value: "3x exp" },
            ]}
            actionLabel="Read spec"
          />

          <AnimatedTerminal
            command="npx shadcn@latest add @garnet/api-response-explorer"
            lines={[
              { text: "✔ Checking registry manifest...", tone: "muted" },
              { text: "✔ Wrote components/ui/api-response-explorer.tsx", tone: "info" },
              { text: "Ready to inspect HTTP headers & timing.", tone: "success" },
            ]}
          />

          <CodeComparisonSlider
            beforeTitle="Legacy"
            afterTitle="VectorDocs v3"
            beforeCode={`async function run(q: string) {\n  const r = await fetch("/api?q=" + q)\n  return r.json()\n}`}
            afterCode={`async function run(q: string) {\n  const r = await safeFetch("/api", { q })\n  return r.json()\n}`}
          />
        </article>

        <aside className="gt-docs__toc">
          <div className="gt-docs__lbl">Live Endpoint Preview</div>
          <ApiResponseExplorer />
          <div className="gt-docs__lbl">On This Page</div>
          <ProximityIndexRail />
        </aside>
      </div>
    </div>
  )
}

export default VectorDocsTechnicalDocsTemplate
