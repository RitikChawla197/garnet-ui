"use client"

import * as React from "react"
import "./garnet-studio-agent-workspace.css"
import { CommandCenter } from "@/components/ui/command-center"
import { ConversationBranchTree } from "@/components/ui/conversation-branch-tree"
import { ReasoningStream } from "@/components/ui/reasoning-stream"
import { ToolCall } from "@/components/ui/tool-call"
import { AgentExecutionTimeline } from "@/components/ui/agent-execution-timeline"
import { ApprovalGate } from "@/components/ui/approval-gate"
import { MultiModalAiPromptComposer } from "@/components/ui/multi-modal-ai-prompt-composer"
import { TokenMeter } from "@/components/ui/token-meter"
import { CitedText } from "@/components/ui/citation"
import { RagSourceInspector } from "@/components/ui/rag-source-inspector"

export function GarnetStudioAgentWorkspaceTemplate() {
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
    <div className="gt-studio comp__demo" data-theme={light ? "light" : undefined}>
      <h1 className="gt-studio__sr-title">Garnet Studio — agent workspace</h1>
      <header className="gt-studio__top">
        <span className="gt-studio__brand">Garnet Studio · Agent IDE</span>
        <button type="button" className="gt-studio__btn" onClick={toggleTheme}>
          {light ? "Dark" : "Light"}
        </button>
      </header>

      <div className="gt-studio__grid">
        <aside className="gt-studio__col">
          <h2 className="gt-studio__heading">Branches & Commands</h2>
          <ConversationBranchTree
            defaultActiveId="branch-a"
            nodes={[
              {
                id: "root-t1",
                label: "Root T1",
                turnLabel: "T1",
                strategy: "Baseline",
                tokens: 68,
                summary: "Inspect Q4 latency regression in edge router.",
              },
              {
                id: "branch-a",
                label: "Branch A",
                parentId: "root-t1",
                turnLabel: "T2",
                strategy: "Deep trace",
                tokens: 142,
                summary: "Run schema verification before applying patch.",
              },
            ]}
          />
          <CommandCenter />
        </aside>

        <section className="gt-studio__col gt-studio__center">
          <h2 className="gt-studio__heading">Execution Stream</h2>
          <ReasoningStream
            collapseOnFinish={false}
            text="Analyzing database migration impact across read replicas before scheduling tool execution and final rollout summary."
          />
          <ToolCall
            name="search_metrics"
            status="success"
            durationMs={640}
            args={{ cluster: "iad-01", window: "15m" }}
            result='{ "p95Ms": 14.2 }'
          />
          <AgentExecutionTimeline />
          <ApprovalGate
            title="Apply schema index update"
            detail="CREATE INDEX CONCURRENTLY idx_sessions_revoked ON sessions(revoked_at);"
            actor="db-migrator"
            risk="high"
            timeoutSeconds={45}
          />
          <MultiModalAiPromptComposer
            models={["Flash 4", "Hydrogen", "Audit"]}
            initialAttachments={["migration.sql"]}
          />
        </section>

        <aside className="gt-studio__col">
          <h2 className="gt-studio__heading">Context & Citations</h2>
          <TokenMeter used={62400} limit={200000} label="Context Budget" cost={0.56} />
          <div className="gt-studio__card">
            <CitedText
              text="Online index creation avoids write locks on active tables[1] when executed outside replication bursts[2]."
              sources={[
                {
                  title: "Postgres Concurrent Index",
                  url: "https://www.postgresql.org/docs/current/sql-createindex.html",
                  snippet: "Builds the index without locking out concurrent inserts or updates.",
                },
                {
                  title: "Replication Guard",
                  url: "https://example.com/ops/replicas",
                  snippet: "Monitors wal lag below 120ms threshold.",
                },
              ]}
            />
          </div>
          <RagSourceInspector
            documents={[
              {
                id: "doc-1",
                title: "Audit Retention Policy",
                sourceLabel: "security/compliance.md",
                href: "https://example.com/compliance",
                score: 0.94,
                chunkId: "chunk #14",
                excerpt: "Immutable audit records persist for 365 days with KMS key rotation enabled.",
              },
              {
                id: "doc-2",
                title: "Rate Limit Tiers",
                sourceLabel: "api/quotas.md",
                href: "https://example.com/quotas",
                score: 0.81,
                chunkId: "chunk #03",
                excerpt: "Burst requests fallback cleanly to cached responses once window hits zero.",
              },
            ]}
          />
        </aside>
      </div>
    </div>
  )
}

export default GarnetStudioAgentWorkspaceTemplate
