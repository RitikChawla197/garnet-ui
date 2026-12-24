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

[Quick Start](#quick-start) &nbsp;&middot;&nbsp; [Components](https://garnet-ui-lime.vercel.app/components) &nbsp;&middot;&nbsp;[MCP](#mcp-claude-code-cursor-codex) &nbsp;&middot;&nbsp; [Theming](#theming)

</div>

<br />

Garnet UI is a shadcn registry for the interface details nobody ships. It started with the AI ones — tool calls, reasoning streams, inline citations, agent timelines, code diffs, token budgets — and grew into whole pages, charts, and the pure code underneath. Nothing hides behind an animation — with motion reduced, every component still shows all of its content. Zero Radix/Base UI primitives. Installs straight into your codebase.

**There is no pro tier.** The things other libraries put behind a paywall — the data table, the charts, the page sections, the templates — are here, free, MIT, one file at a time.

## What's in it

**374 registry items** across seven shelves:

| Shelf | Count | What it is |
| --- | --- | --- |
| [Components](https://garnet-ui-lime.vercel.app/components) | 273 | The atoms and the awkward ones: OTP inputs, masked fields, command palettes, data tables, dropzones. |
| [Blocks](https://garnet-ui-lime.vercel.app/blocks) | 26 | The missing middle — a pricing table, a hero, a sign-in card. Sections, not atoms. |
| [Templates](https://garnet-ui-lime.vercel.app/templates) | 25 | Whole pages, so the components get used the way they will actually be used. |
| [Charts](https://garnet-ui-lime.vercel.app/charts) | 10 | Plain SVG, no charting dependency. Every one is readable without seeing it — most as a visually hidden table, the single-value ones through a labelled meter. |
| [Utils](https://garnet-ui-lime.vercel.app/utils) | 30 | 17 functions and 13 hooks — the pure code the components were hiding. |
| [Illustrations](https://garnet-ui-lime.vercel.app/illustrations) | 46 | Animated SVG scenes for empty states, onboarding and error pages. |
| [Backgrounds](https://garnet-ui-lime.vercel.app/backgrounds) | 10 | Gradient and canvas backdrops that react to the pointer. |

### The utils ship their tests

Wanting the duration parser should not mean installing a Duration Input. The utils and hooks are the only things in Garnet that can be properly tested, so **22 of them come with a test file**, written against `node:test`:

```bash
npx shadcn@latest add RitikChawla197/garnet-ui/duration
# installs lib/duration.ts AND lib/__tests__/duration.test.ts

node --test --experimental-strip-types lib/__tests__/
```

`node:test` ships with Node, so running them adds no dependency to your project. A library that says its utilities are tested and hands you no tests is asking to be taken on trust.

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

Component sources live in `site/components/ui/`, utils in `site/lib/`, hooks in `site/hooks/`.

```bash
npm run registry:build   # rebuild public/r/*.json after changing a source or registry.json
npm test                 # the util and hook suites, via node:test
npm run test:types       # type-check the tests (they live in their own tsconfig)
npm run check:counts     # fail if the numbers above disagree with the source
npm run check:examples   # run every documented example, fail if the docs disagree with the code
npm run verify           # all of the above, one command, non-zero exit if any fail
```

The registry build inlines every source file into `public/r/<name>.json`, which is what `npx shadcn add` actually reads — so a component change that skips it leaves consumers installing the previous version.

## Credits & License

- [MIT License](LICENSE). Use, modify, and ship in personal or commercial projects.
- Documentation sidebars (`Hook Sidebar` & `Bounce Sidebar`) by [Rare UI](https://rareui.com).

<div align="center">
  <br />
  <img src="icons/garnet-g-prism.svg" alt="" width="28" />
  <p><sub>Built by <a href="https://github.com/RitikChawla197">@RitikChawla197</a></sub></p>
</div>
