<div align="center">
  <img src="icons/garnet-g-prism.svg" width="76" alt="Garnet UI" />
  <h1>Garnet UI</h1>
  <p><strong>The AI interface components nobody ships.</strong></p>
  <p>
    Self-contained React + Motion components for tool calls, reasoning streams, inline citations,
    agent timelines, code diffs, and token budgets. Installed one file at a time via the
    <code>shadcn</code> CLI or MCP.
  </p>
  <p>
    <a href="#quick-start">Quick Start</a> ·
    <a href="#components">Components</a> ·
    <a href="#mcp-setup">MCP Setup</a> ·
    <a href="#theming">Theming</a> ·
    <a href="#license">License</a>
  </p>
</div>

---

Prompt boxes and model pickers are everywhere. The components that show what the model actually *did*—the tool it invoked, the reasoning behind it, the sources it cited, and the file diff it proposed—get rebuilt by hand in every product. **Garnet UI** packages them as clean, zero-primitive files you own.

- **Code ownership:** Copied straight into `components/ui/`—no black-box npm package or version lock-in.
- **Zero primitives:** No Radix, Base UI, or React Aria required—just React and [Motion](https://motion.dev).
- **Dark & Light ready:** Scoped CSS variables on every component root class (`html.light` supported out of the box).
- **Accessible motion:** Every component respects `prefers-reduced-motion` and keyboard navigation.

---

## Quick Start

Add any component into an initialized React / Next.js / Vite project with the `shadcn` CLI:

```bash
npx shadcn@latest add RitikChawla197/garnet-ui/tool-call
```

<details>
<summary>Other package managers (pnpm, yarn, bun)</summary>

```bash
# pnpm
pnpm dlx shadcn@latest add RitikChawla197/garnet-ui/tool-call

# yarn
yarn dlx shadcn@latest add RitikChawla197/garnet-ui/tool-call

# bun
bunx --bun shadcn@latest add RitikChawla197/garnet-ui/tool-call
```

</details>

---

## Components

| Component | Category | What it does | Install |
|---|---|---|---|
| `tool-call` | AI Kit | Collapsible tool invocation record with live timer, conic border sweep, and animated args/result | `npx shadcn@latest add RitikChawla197/garnet-ui/tool-call` |
| `reasoning-stream` | AI Kit | Word-by-word blur-in thinking stream with shimmer and auto-collapse timing | `npx shadcn@latest add RitikChawla197/garnet-ui/reasoning-stream` |
| `citation` | AI Kit | Inline `[1]` markers that portal open into clickable source preview cards | `npx shadcn@latest add RitikChawla197/garnet-ui/citation` |
| `agent-timeline` | Agent | Multi-step progress with an animated fill rail that halts cleanly on failure | `npx shadcn@latest add RitikChawla197/garnet-ui/agent-timeline` |
| `diff-proposal` | Agent | Staggered diff lines with Accept, Reject, Undo, and `⌘⏎` / `Ctrl+Enter` support | `npx shadcn@latest add RitikChawla197/garnet-ui/diff-proposal` |
| `token-meter` | Agent | Spring-animated context meter with live counter, gloss sweep, and warn/danger states | `npx shadcn@latest add RitikChawla197/garnet-ui/token-meter` |

---

## MCP Setup (Claude Code, Cursor, Codex)

Install Garnet UI components directly from your AI coding assistant using the shadcn MCP registry spec:

1. Add `@garnet-ui` to your project's `components.json`:

```json
{
  "registries": {
    "@garnet-ui": "https://raw.githubusercontent.com/RitikChawla197/garnet-ui/main/public/r/{name}.json"
  }
}
```

2. Initialize the shadcn MCP server for your client:

```bash
npx shadcn@latest mcp init --client claude
```

3. Prompt your assistant directly:
   - `"Add @garnet-ui/tool-call and @garnet-ui/citation to my chat interface"`
   - `"Install @garnet-ui/diff-proposal"`

---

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

---

## Theming (Dark & Light)

Every colour is a scoped CSS variable on the component's root class, so you can retheme without modifying the installed TSX file:

```css
/* Dark defaults */
.rg-tool   { --tc-accent: #e4466f; --tc-bg: #0c0c10; }
.rg-reason { --rs-accent: #e4466f; }
.rg-cite   { --ct-accent: #e4466f; }
.rg-tl     { --tl-accent: #e4466f; }
.rg-diff   { --df-accent: #e4466f; }
.rg-meter  { --mt-accent: #e4466f; }

/* Light mode override example */
html.light .rg-tool {
  --tc-bg: #ffffff;
  --tc-line: rgba(9, 9, 11, 0.1);
  --tc-fg: #09090b;
  --tc-accent: #e11d48;
}
```

---

## Local Development

```bash
git clone https://github.com/RitikChawla197/garnet-ui.git
cd garnet-ui/site
npm install
npm run dev
```

To rebuild the static `shadcn` registry JSON manifests (`public/r/*.json`) from the repo root:

```bash
npx shadcn@latest build
```

---

## Repository Layout

```
garnet-ui/
├── registry.json            shadcn registry manifest
├── public/r/                compiled per-component JSON manifests for CLI & MCP
├── icons/                   G-Prism vector & raster brand marks
├── site/                    Next.js 16 docs & interactive playground
│   ├── app/                 App Router pages, OG image, sitemap & robots
│   ├── components/ui/       6 self-contained Garnet UI components
│   └── content/             Catalogue metadata & live interactive demos
└── README.md
```

---

## Credits & License

- Documentation sidebars (`Hook Sidebar` & `Bounce Sidebar`) adapted from [Rare UI](https://rareui.com).
- Released under the **MIT** License.
