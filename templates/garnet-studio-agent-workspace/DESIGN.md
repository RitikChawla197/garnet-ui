# Garnet Studio Agent Workspace (`garnet-studio-agent-workspace`)

- **Paid Market Equivalent:** $199 (Vercel AI Studio / Chatbot UI Pro / Cursor Web Shell)
- **Category:** AI Product & Chat IDE
- **Status:** Design Ready (`template.tsx` + `template.css`)

## 3-Pane Workspace Architecture
1. **Left Navigator Rail (`ConversationBranchTree` + `CommandCenter`)** — Forked turn selector + fuzzy keyboard command launcher.
2. **Center Agent Runtime Canvas (`ReasoningStream` + `ToolCall` + `AgentExecutionTimeline` + `ApprovalGate` + `MultiModalAiPromptComposer`)** — Live thinking disclosure, tool invocation stream, human-in-the-loop escalation gate, and multi-model prompt dock.
3. **Right Grounding & Budget Rail (`TokenMeter` + `CitedText` + `RagSourceInspector`)** — Live context-window budget bar, inline hover citations, and scored retrieval chunks.

## Light / Dark & Motion Rules
- Keeps 3-column desktop IDE grid collapsing cleanly into vertical stack under `960px`.
- Dynamic `--accent` drives active branch highlights, approval confirm glow, and token thresholds.
