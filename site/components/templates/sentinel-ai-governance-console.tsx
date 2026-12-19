"use client"

import * as React from "react"
import "./sentinel-ai-governance-console.css"
import { AnimatedGauge } from "@/components/ui/animated-gauge"
import { SonarRadarSweep } from "@/components/ui/sonar-radar-sweep"
import { PolicyViolation } from "@/components/ui/policy-violation"
import { PiiRedaction } from "@/components/ui/pii-redaction"
import { ToolPermission } from "@/components/ui/tool-permission"
import { QuotaRateLimit } from "@/components/ui/quota-rate-limit"
import { AuditTrail, type AuditEvent } from "@/components/ui/audit-trail"
import { CostUsageDashboard, type CostBreakdownItem } from "@/components/ui/cost-usage-dashboard"

const AUDIT_SEED: AuditEvent[] = [
  { id: "1", timestamp: "10:41:09", actor: "agent-04", actorType: "agent", action: "Read staging config", target: "env/staging.json", outcome: "allowed" },
  { id: "2", timestamp: "10:41:24", actor: "agent-04", actorType: "agent", action: "Export customer emails", target: "api.external.io/hook", outcome: "blocked" },
  { id: "3", timestamp: "10:42:02", actor: "maya@co", actorType: "human", action: "Approve deploy gate", target: "prod-eu-west", outcome: "allowed" },
]

const COST_ITEMS: CostBreakdownItem[] = [
  { id: "agents", label: "Core Agents", dimension: "team", spend7d: 310, spend30d: 1180, calls: 48200 },
  { id: "support", label: "Support Bot", dimension: "team", spend7d: 170, spend30d: 510, calls: 19400 },
  { id: "sonnet", label: "Claude Sonnet", dimension: "model", spend7d: 340, spend30d: 1240, calls: 52100 },
]

export function SentinelAiGovernanceConsoleTemplate() {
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
    <div className="gt-sentinel comp__demo" data-theme={light ? "light" : undefined}>
      <h1 className="gt-sentinel__sr-title">Sentinel — AI governance console</h1>
      <header className="gt-sentinel__top">
        <span className="gt-sentinel__brand">Sentinel · Governance & FinOps Console</span>
        <button type="button" className="gt-sentinel__btn" onClick={toggleTheme}>
          {light ? "Dark" : "Light"}
        </button>
      </header>

      <main className="gt-sentinel__main">
        <section className="gt-sentinel__row2">
          <div className="gt-sentinel__panel">
            <div className="gt-sentinel__lbl">Cluster Capacity SLO</div>
            <AnimatedGauge value={74} label="Capacity Load" />
          </div>
          <div className="gt-sentinel__panel">
            <div className="gt-sentinel__lbl">Edge Guardrail Radar</div>
            <SonarRadarSweep />
          </div>
        </section>

        <section className="gt-sentinel__row2">
          <div className="gt-sentinel__stack">
            <PolicyViolation
              ruleId="POL-204"
              policyName="External Egress Guard"
              reason="Output contained unmasked customer records targeting an external host."
              severity="blocked"
            />
            <PiiRedaction
              text="Ticket from {{email}} authenticated cleanly."
              canReveal
              fields={{
                email: { label: "Email", category: "PII", value: "maya@northstar.co" },
              }}
            />
          </div>
          <div className="gt-sentinel__stack">
            <ToolPermission
              toolName="repo_ops_cli"
              description="Read repository metadata and execute bounded test suites."
              scopes={[
                { id: "read_files", label: "Read source files", access: "read", required: true },
                { id: "run_tests", label: "Execute test runner", access: "exec" },
              ]}
            />
            <QuotaRateLimit limit={100} defaultRemaining={24} resetSeconds={42} />
          </div>
        </section>

        <section className="gt-sentinel__row2">
          <AuditTrail events={AUDIT_SEED} />
          <CostUsageDashboard items={COST_ITEMS} />
        </section>
      </main>
    </div>
  )
}

export default SentinelAiGovernanceConsoleTemplate
