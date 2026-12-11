# Garnet UI

The AI interface components nobody ships.

Prompt boxes and model pickers are everywhere. The components that show **what the model actually did** — the tool it called, the reasoning behind it, the sources it used — get rebuilt by hand in every product. Garnet UI packages them.

Every component is a single file you own, not a dependency you install.

## Quick start

```bash
npx shadcn@latest add ritikchawla197/garnet-ui/tool-call
```

That's it. No npm package, no config, no provider to wrap your app in.

## Components

| Component | What it does |
|---|---|
| `tool-call` | Collapsible record of a tool invocation — live timer and sweeping border while running, a check that draws itself on success, arguments and result on expand |
| `reasoning-stream` | Model reasoning that streams in word by word with a blur-in, shimmers while thinking, folds away into "Thought for 4.2s" |
| `citation` | Inline source markers that spring open into a preview card on hover or keyboard focus |

```bash
npx shadcn@latest add ritikchawla197/garnet-ui/reasoning-stream
npx shadcn@latest add ritikchawla197/garnet-ui/citation
```

## Usage

```tsx
import { ToolCall } from "@/components/ui/tool-call"

<ToolCall
  name="search_web"
  status="success"
  durationMs={2180}
  args={{ query: "garnet ui", max_results: 5 }}
  result='{ "results": 5 }'
/>
```

## Why it drops into anything

No Radix. No Base UI. No React Aria. Just React and [Motion](https://motion.dev).

That means Garnet UI works in a shadcn project on any primitives library, or in a plain Vite app with no shadcn setup at all. Most animated component libraries can't say that.

## Theming

Every colour is a CSS variable declared on the component's own root class, so you retheme without touching the component file:

```css
.rg-tool  { --tc-accent: #e4466f; --tc-bg: #0c0c10; }
.rg-reason { --rs-accent: #e4466f; }
.rg-cite  { --ct-accent: #e4466f; }
```

Components are dark by default. Override the `--*-bg` and text tokens for a light theme.

## Accessibility

Every component honours `prefers-reduced-motion` and is fully keyboard operable.

## License

MIT
