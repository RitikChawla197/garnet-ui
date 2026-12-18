"use client"

import { RouteTransitionWrapper } from "@/components/ui/route-transition-wrapper"

export function RouteTransitionWrapperDemo() {
  return (
    <div className="demo-center">
      <RouteTransitionWrapper
        routes={[
          {
            key: "overview",
            label: "/overview",
            title: "Workspace Overview",
            badge: "200 OK",
            summary: "Switches routes using document.startViewTransition or Motion blur-fade fallback.",
          },
          {
            key: "traces",
            label: "/traces",
            title: "Agent Trace Log",
            badge: "14 spans",
            summary: "Inspect tool invocations, token budgets, and deterministic state transitions.",
          },
          {
            key: "policies",
            label: "/policies",
            title: "Guardrail Rules",
            badge: "Active",
            summary: "Manage PII redaction gates, approval thresholds, and schema locks.",
          },
        ]}
      />
    </div>
  )
}

export default RouteTransitionWrapperDemo
