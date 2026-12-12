<div align="center">
  <a href="https://github.com/RitikChawla197/garnet-ui">
    <img src="icons/garnet-banner-minimal.png" alt="Garnet UI" width="100%" />
  </a>
</div>

<div align="center">

<br />

**A shadcn registry of faceted AI interface components you actually own.**

<img src="https://img.shields.io/badge/Next.js-08080a?logo=nextdotjs&logoColor=e4466f" alt="Next.js" />
<img src="https://img.shields.io/badge/React_19-08080a?logo=react&logoColor=e4466f" alt="React 19" />
<img src="https://img.shields.io/badge/Tailwind_CSS-08080a?logo=tailwindcss&logoColor=e4466f" alt="Tailwind CSS" />
<img src="https://img.shields.io/badge/TypeScript-08080a?logo=typescript&logoColor=e4466f" alt="TypeScript" />
<img src="https://img.shields.io/badge/shadcn-registry-e4466f?labelColor=08080a" alt="shadcn registry" />
<img src="https://img.shields.io/badge/license-MIT-08080a?labelColor=08080a&color=e4466f" alt="MIT License" />

[Quick Start](#quick-start) &nbsp;&middot;&nbsp; [Components](#components) &nbsp;&middot;&nbsp; [MCP](#mcp-claude-code-cursor-codex) &nbsp;&middot;&nbsp; [Theming](#theming)

</div>

<br />

Garnet UI is a shadcn registry for the AI interface components nobody ships—tool calls, reasoning streams, inline citations, agent timelines, code diffs, and token budgets. Every component is animated with [Motion](https://motion.dev), honors `prefers-reduced-motion`, requires zero Radix/Base UI primitives, and installs straight into your codebase.

## Quick start

Install any component with the shadcn CLI:

```bash
npx shadcn@latest add RitikChawla197/garnet-ui/{component-name}
```

For example:

```bash
npx shadcn@latest add RitikChawla197/garnet-ui/tool-call
```

<details>
<summary>Other package managers (pnpm, yarn, bun)</summary>

```bash
pnpm dlx shadcn@latest add RitikChawla197/garnet-ui/tool-call
yarn dlx shadcn@latest add RitikChawla197/garnet-ui/tool-call
bunx --bun shadcn@latest add RitikChawla197/garnet-ui/tool-call
```

</details>

## Components

| Component | Purpose |
|---|---|
| `tool-call` | Collapsible tool invocation record with live timer, conic border sweep, and animated args/result |
| `reasoning-stream` | Word-by-word blur-in thinking stream with shimmer header and auto-collapse timing |
| `citation` | Inline `[1]` source markers that portal open into clickable preview cards |
| `agent-timeline` | Multi-step agent progress with a fill rail that halts cleanly on failure |
| `diff-proposal` | Staggered code diff lines with Accept, Reject, Undo, and `⌘⏎` / `Ctrl+Enter` support |
| `token-meter` | Spring-animated context meter with live counter, gloss sweep, and warn/danger states |

## MCP (Claude Code, Cursor, Codex)

In your project, add this to `components.json`:

```json
{
  "registries": {
    "@garnet-ui": "https://raw.githubusercontent.com/RitikChawla197/garnet-ui/main/public/r/{name}.json"
  }
}
```

Then:

```bash
npx shadcn@latest mcp init --client claude
# or: --client cursor | vscode
```

Ask: `add @garnet-ui/tool-call`

Or just: `Add the tool call and citation components from Garnet UI`

Not `add tool-call` on its own. That looks in the default shadcn registry.

## Usage

```tsx
import { ToolCall } from "@/components/ui/tool-call"

export function Example() {
  return (
    <ToolCall
      name="search_web"
      status="success"
      durationMs={2180}
      args={{ query: "garnet ui", max_results: 5 }}
      result='{ "results": 5 }'
    />
  )
}
```

## Theming

Every colour is a scoped CSS variable on the component&apos;s root class, supporting both Dark (default) and Light (`html.light`) modes:

```css
.rg-tool   { --tc-accent: #e4466f; --tc-bg: #0c0c10; }
.rg-reason { --rs-accent: #e4466f; }
.rg-cite   { --ct-accent: #e4466f; }
.rg-tl     { --tl-accent: #e4466f; }
.rg-diff   { --df-accent: #e4466f; }
.rg-meter  { --mt-accent: #e4466f; }
```

## Running locally

```bash
git clone https://github.com/RitikChawla197/garnet-ui.git
cd garnet-ui/site
npm install
npm run dev
```

Component sources live in `site/components/ui/`. After modifying a component or `registry.json`, rebuild the registry output from the repo root with `npx shadcn@latest build`.

## Credits & License

- [MIT License](LICENSE). Use, modify, and ship in personal or commercial projects.
- Documentation sidebars (`Hook Sidebar` & `Bounce Sidebar`) by [Rare UI](https://rareui.com).

<div align="center">
  <br />
  <img src="icons/garnet-g-prism.svg" alt="" width="28" />
  <p><sub>Built by <a href="https://github.com/RitikChawla197">@RitikChawla197</a></sub></p>
</div>
