"use client"

import { RagSourceInspector } from "@/components/ui/rag-source-inspector"

export function RagSourceInspectorDemo() {
  return (
    <div className="demo-center">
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
            title: "PII Masking Spec",
            sourceLabel: "governance/redaction.md",
            href: "https://example.com/redaction",
            score: 0.87,
            chunkId: "chunk #08",
            excerpt: "Sensitive tax IDs remain redacted until an authorized reviewer requests reveal.",
          },
          {
            id: "doc-3",
            title: "Rate Limit Tiers",
            sourceLabel: "api/quotas.md",
            href: "https://example.com/quotas",
            score: 0.72,
            chunkId: "chunk #03",
            excerpt: "Burst requests fallback cleanly to cached responses once window hits zero.",
          },
        ]}
      />
    </div>
  )
}

export default RagSourceInspectorDemo
