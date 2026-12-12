/**
 * The catalogue. Plain data, no JSX — so server components, routes and
 * metadata can read it. Demos live in content/demos.tsx keyed by slug.
 *
 * Adding a component = one entry here + one demo there.
 */

export const GITHUB = "ritikchawla197/garnet-ui"

export interface PropRow {
  name: string
  type: string
  def?: string
  desc: string
}

export interface Entry {
  slug: string
  title: string
  category: "AI Kit" | "Agent"
  drop: string
  tagline: string
  /** The gap it fills — Garnet's whole positioning, on every page. */
  why: string
  /** How it behaves, in prose. */
  interaction: string
  dependencies: string[]
  props: PropRow[]
  usage: string
}

export const CATEGORIES = ["AI Kit", "Agent"] as const

export const ENTRIES: Entry[] = [
  {
    slug: "tool-call",
    title: "Tool Call",
    category: "AI Kit",
    drop: "01",
    tagline: "A collapsible record of a tool the model invoked.",
    why: "Every agent product renders tool calls, and every one of them builds this from scratch. No component library ships a tool-call surface at all.",
    interaction:
      "Collapsed, it shows the tool name, a status badge and a duration. While it runs, a conic highlight sweeps the border and the timer counts up live. On success a check draws itself along its own path; on failure the glyph shakes once. Click the header to expand the arguments the model passed and the result it got back — the height animates on a spring, and the sections fade in behind it.",
    dependencies: ["motion"],
    props: [
      { name: "name", type: "string", desc: "Name of the tool the model invoked, e.g. search_web. Rendered in monospace." },
      { name: "status", type: '"pending" | "running" | "success" | "error"', def: '"success"', desc: "Drives the glyph, the badge, the border colour and whether the sweeping highlight runs." },
      { name: "args", type: "Record<string, unknown>", desc: "Arguments the model passed. Pretty-printed as JSON when expanded." },
      { name: "result", type: "string", desc: "What the tool returned. Shown below the arguments when expanded." },
      { name: "durationMs", type: "number", desc: "Final duration. Ignored while status is running — a live timer is shown instead." },
      { name: "defaultOpen", type: "boolean", def: "false", desc: "Start expanded. Useful for the most recent call in a list." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-status." },
    ],
    usage: `import { ToolCall } from "@/components/ui/tool-call"

export function Call() {
  return (
    <ToolCall
      name="search_web"
      status="success"
      durationMs={2180}
      args={{ query: "garnet ui", max_results: 5 }}
      result='{ "results": 5 }'
    />
  )
}`,
  },
  {
    slug: "reasoning-stream",
    title: "Reasoning Stream",
    category: "AI Kit",
    drop: "01",
    tagline: "Model reasoning that streams in, then folds itself away.",
    why: "The disclosure pattern every chat UI needs once a model exposes its thinking — and the one nobody packages, so each product reinvents the collapse behaviour.",
    interaction:
      "Words appear one at a time, each blurring into focus and rising a few pixels. While it streams, the label shimmers and a caret blinks at the end of the text. When it finishes it folds to a summary line reading how long it took. Click the header to open it again. Under prefers-reduced-motion the full text appears at once with no shimmer.",
    dependencies: ["motion"],
    props: [
      { name: "text", type: "string", desc: "The reasoning to stream, word by word." },
      { name: "speed", type: "number", def: "34", desc: "Milliseconds between words. Whitespace advances at a third of this." },
      { name: "autoStart", type: "boolean", def: "true", desc: "Begin streaming on mount. Set false to render the text already complete." },
      { name: "collapseOnFinish", type: "boolean", def: "true", desc: 'Fold to "Thought for 4.2s" when streaming ends. Set false to leave it open.' },
      { name: "label", type: "string", def: '"Thinking"', desc: "Shown in the header while streaming." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { ReasoningStream } from "@/components/ui/reasoning-stream"

export function Thinking({ text }: { text: string }) {
  return <ReasoningStream text={text} speed={30} />
}`,
  },
  {
    slug: "citation",
    title: "Citation",
    category: "AI Kit",
    drop: "01",
    tagline: "Inline source markers that spring open into a preview card.",
    why: "Answers that cite sources are the norm now, but the affordance for reading a source without leaving the answer is still hand-built in every product.",
    interaction:
      "Write [1], [2] markers in your text and they become chips. Hover one, or tab to it, and a card springs up from the chip with the source's host, title and snippet. The card has a short close delay so you can move the pointer onto it. Keyboard focus opens it the same way, and it is wired up with aria-describedby.",
    dependencies: ["motion"],
    props: [
      { name: "text", type: "string", desc: "Body text. Use [1], [2] markers where citations belong; they map to sources by index." },
      { name: "sources", type: "CitationSource[]", desc: "Array of { title, url, snippet? }. Marker [1] is sources[0]." },
      { name: "className", type: "string", desc: "Merged onto the paragraph element." },
    ],
    usage: `import { CitedText } from "@/components/ui/citation"

export function Answer() {
  return (
    <CitedText
      text="A registry is just a manifest[1]."
      sources={[
        {
          title: "Registry",
          url: "https://ui.shadcn.com/docs/registry",
          snippet: "Run your own code registry.",
        },
      ]}
    />
  )
}`,
  },
  {
    slug: "agent-timeline",
    title: "Agent Timeline",
    category: "Agent",
    drop: "02",
    tagline: "Multi-step agent progress, with a rail that fills as it goes.",
    why: "Agents run multi-step plans and users need to see where they are. Every timeline component that exists handles only the happy path — this one stops in red exactly where a step broke.",
    interaction:
      "Each step owns a node on the left rail. Pending steps are a dim dot, the active step pulses, finished steps draw a check. The rail segment below a step fills downward when that step completes, so progress reads as a line growing rather than icons changing. A failed step turns its node and the rail below it red and the fill stops there.",
    dependencies: ["motion"],
    props: [
      { name: "steps", type: "AgentStep[]", desc: "Array of { label, detail?, status, meta? }. Status is pending, active, done or error." },
      { name: "className", type: "string", desc: "Merged onto the root list element." },
    ],
    usage: `import { AgentTimeline } from "@/components/ui/agent-timeline"

export function Progress() {
  return (
    <AgentTimeline
      steps={[
        { label: "Read the manifest", status: "done", meta: "0.4s" },
        { label: "Fetch sources", status: "active" },
        { label: "Verify install", status: "pending" },
      ]}
    />
  )
}`,
  },
  {
    slug: "diff-proposal",
    title: "Diff Proposal",
    category: "Agent",
    drop: "02",
    tagline: "The change an AI wants to make, with accept and reject.",
    why: "Every AI coding tool builds this surface and none of them ship it. Showing a proposed change with a real accept/reject decision is the core interaction of assisted editing.",
    interaction:
      "Lines stagger in from the left. Accept settles the card green and reports which file it was applied to; reject strikes through the added lines and fades them back. Either way an Undo returns the card to its undecided state, so the demo and the real thing behave identically.",
    dependencies: ["motion"],
    props: [
      { name: "filename", type: "string", desc: "File the change applies to. Shown in the header and in the accepted message." },
      { name: "lines", type: "DiffLine[]", desc: 'Array of { type, text }, where type is "add", "remove" or "context".' },
      { name: "startLine", type: "number", def: "1", desc: "Line number of the first row, for the gutter." },
      { name: "onAccept", type: "() => void", desc: "Called when Accept is pressed, after the card settles." },
      { name: "onReject", type: "() => void", desc: "Called when Reject is pressed." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-state." },
    ],
    usage: `import { DiffProposal } from "@/components/ui/diff-proposal"

export function Change() {
  return (
    <DiffProposal
      filename="registry.json"
      startLine={2}
      lines={[
        { type: "remove", text: '  "homepage": "old",' },
        { type: "add", text: '  "homepage": "new",' },
      ]}
      onAccept={() => applyPatch()}
    />
  )
}`,
  },
  {
    slug: "token-meter",
    title: "Token Meter",
    category: "Agent",
    drop: "02",
    tagline: "Context usage that springs to its value and counts up.",
    why: "Context limits and spend are now user-facing concerns, and there is no drop-in for showing either. Products either hide it or build a bar from scratch.",
    interaction:
      "The fill springs to its value rather than jumping, and the number counts up to match. A gloss band sweeps along the fill while it sits. Crossing the warn threshold shifts the bar amber, and the danger threshold shifts it red, along with the percentage below it. Tick marks every ten percent give the eye something to measure against.",
    dependencies: ["motion"],
    props: [
      { name: "used", type: "number", desc: "Tokens consumed so far." },
      { name: "limit", type: "number", desc: "Context window or budget." },
      { name: "label", type: "string", def: '"Context"', desc: "Shown top-left." },
      { name: "cost", type: "number", desc: "Spend to show bottom-right. Omit to hide it." },
      { name: "currency", type: "string", def: '"$"', desc: "Prefix for the cost value." },
      { name: "warnAt", type: "number", def: "0.75", desc: "Fraction at which the bar turns amber." },
      { name: "dangerAt", type: "number", def: "0.92", desc: "Fraction at which the bar turns red." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-level." },
    ],
    usage: `import { TokenMeter } from "@/components/ui/token-meter"

export function Usage({ used }: { used: number }) {
  return (
    <TokenMeter
      used={used}
      limit={200000}
      label="Context"
      cost={used * 0.000009}
    />
  )
}`,
  },
]

export const bySlug = (slug: string) => ENTRIES.find((e) => e.slug === slug)
export const byCategory = (c: string) => ENTRIES.filter((e) => e.category === c)
