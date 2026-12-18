"use client"

import * as React from "react"
import { McpInspector, type McpTool } from "@/components/ui/mcp-tool-inspector"

const TOOLS: McpTool[] = [
  {
    name: "search_docs",
    description: "Full-text search across the indexed documentation set.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What to look for." },
        limit: { type: "number", description: "Maximum hits to return.", default: 10 },
        section: { type: "string", enum: ["guides", "api", "changelog"] },
      },
      required: ["query"],
    },
  },
  {
    name: "create_issue",
    description: "Open an issue on the connected tracker.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        labels: { type: "array", items: { type: "string" } },
        urgent: { type: "boolean", description: "Page the on-call engineer." },
      },
      required: ["title"],
    },
  },
  {
    name: "list_servers",
    description: "Enumerate every MCP server this client can reach.",
    inputSchema: { type: "object", properties: {} },
  },
]

export function McpToolInspectorDemo() {
  return (
    <div className="demo-center">
      <McpInspector
        tools={TOOLS}
        serverName="docs-mcp"
        onInvoke={async (name, args) => {
          await new Promise((r) => setTimeout(r, 520))
          if (name === "search_docs") {
            return { content: [{ type: "text", text: `3 hits for "${String(args.query ?? "")}"` }] }
          }
          return { content: [{ type: "text", text: `${name} ok` }] }
        }}
      />
    </div>
  )
}

export default McpToolInspectorDemo
