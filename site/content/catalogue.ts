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

export interface CreditContributor {
  name: string
  github: string
  role?: string
}

export type CreditItem =
  | string
  | {
      label: string
      href: string
      note?: string
    }

export interface Entry {
  slug: string
  title: string
  category: "AI Kit" | "Agent" | "Governance" | "Interaction" | "Motion" | "Marketing"
  drop: string
  tagline: string
  /** The gap it fills — Garnet's whole positioning, on every page. */
  why: string
  /** How it behaves, in prose. */
  interaction: string
  dependencies: string[]
  credits?: CreditItem[]
  contributors?: CreditContributor[]
  props: PropRow[]
  usage: string
}

export const CATEGORIES = ["AI Kit", "Agent", "Governance", "Interaction", "Motion", "Marketing"] as const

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
    credits: [
      "Original Garnet UI component — tool invocation disclosure seen in Claude, Cursor, and modern agent chats",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card layering & status pill aesthetic inspired by"},
    ],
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
    credits: [
      "Collapsible thinking stream pattern seen in Claude and reasoning chat UIs",
      {"label":"Rare UI","href":"https://rareui.com","note":"AI status shimmer & recessed text well aesthetic inspired by"},
    ],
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
    credits: [
      {"label":"Perplexity","href":"https://www.perplexity.ai","note":"Inline numeric citation & source popover pattern popularized by"},
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian hover card & tonal badge aesthetic inspired by"},
    ],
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
    credits: [
      "Original Garnet UI step-rail error tracing designed for multi-step AI workflows",
      {"label":"Rare UI","href":"https://rareui.com","note":"Task List checkmark draw & completion motion inspired by"},
    ],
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
    credits: [
      {"label":"Cursor","href":"https://cursor.com","note":"Inline accept/reject diff review flow seen in"},
      {"label":"Rare UI","href":"https://rareui.com","note":"Code well & tactile action pill aesthetic inspired by"},
    ],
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
    credits: [
      "Original Garnet UI context-window budget meter",
      {"label":"Rare UI","href":"https://rareui.com","note":"Specular capsule progress & threshold badge aesthetic inspired by"},
    ],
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
  {
    slug: "otp-input",
    title: "OTP Input",
    category: "Interaction",
    drop: "03",
    tagline: "A verification-code field that survives real phones.",
    why: "Every library ships a pretty OTP field and most of them break the moment a real code arrives — iOS autofill drops it, a pasted code lands in one box, arrow keys do nothing. This one is a single real input behind presentational cells, so the browser does what it already knows how to do.",
    interaction:
      "A single caret slides between cells on a spring rather than jumping. Each digit drops in from above, unblurring as it settles, and a soft accent bloom spreads from under the cell and fades. Backspace animates the character back out downwards instead of blanking it. While verifying, the cells breathe in sequence; on success each one pops and lifts in turn as green cascades behind it; on failure the whole field shakes once and reddens. Under prefers-reduced-motion the caret stops blinking, the bloom is gone and nothing shakes, but every state is still legible.",
    dependencies: ["motion"],
    credits: [
      {"label":"Rare UI","href":"https://rareui.com","note":"Measured caret & borderless tonal cell craft informed by"},
      "Single real <input> architecture built for native iOS one-time-code autofill",
    ],
    props: [
      { name: "length", type: "number", def: "6", desc: "Number of cells. Styling supports up to eight." },
      { name: "value", type: "string", desc: "Controlled value. Omit to let the component hold its own." },
      { name: "onChange", type: "(value: string) => void", desc: "Fires on every keystroke with the cleaned value." },
      { name: "onComplete", type: "(value: string) => void", desc: "Fires once when the final character lands. Will not re-fire for the same code." },
      { name: "status", type: '"idle" | "verifying" | "error" | "success"', def: '"idle"', desc: "Drives the cell colours, the pulse, the cascade and the shake." },
      { name: "mask", type: "boolean", def: "false", desc: "Render filled characters as dots." },
      { name: "alphanumeric", type: "boolean", def: "false", desc: "Accept letters as well as digits, and switch the mobile keyboard to text." },
      { name: "autoFocus", type: "boolean", def: "false", desc: "Focus the field on mount." },
      { name: "label", type: "string", def: '"Verification code"', desc: "Accessible name for the underlying input." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-status." },
    ],
    usage: `import { OtpInput } from "@/components/ui/otp-input"

export function Verify() {
  const [status, setStatus] = React.useState<"idle" | "verifying" | "error" | "success">("idle")

  return (
    <OtpInput
      length={6}
      status={status}
      onComplete={async (code) => {
        setStatus("verifying")
        const ok = await verify(code)
        setStatus(ok ? "success" : "error")
      }}
    />
  )
}`,
  },
  {
    slug: "submit-morph",
    title: "Submit Morph",
    category: "Interaction",
    drop: "03",
    tagline: "One button, four states, never a swap.",
    why: "The usual approach swaps the button for a spinner and then for a success message, so the layout jumps twice and focus is lost. This is one element the whole way through — the browser keeps focus, and the width animates instead of snapping.",
    interaction:
      "On submit the label slides up and out, the button collapses to a circle and an arc spins inside it. When the work finishes the circle expands back out, a check draws itself along its own path and the label slides in underneath. Failure shakes once and reddens instead. Under prefers-reduced-motion the width change is instant, the check appears already drawn, and the spinner slows.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI async pill state machine",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile spring press & blur-swap motion language inspired by"},
    ],
    props: [
      { name: "status", type: '"idle" | "loading" | "success" | "error"', def: '"idle"', desc: "Drives the shape, the colour and which glyph is shown." },
      { name: "children", type: "React.ReactNode", def: '"Submit"', desc: "The resting label." },
      { name: "successLabel", type: "string", def: '"Done"', desc: "Shown beside the check." },
      { name: "errorLabel", type: "string", def: '"Failed"', desc: "Shown beside the cross." },
      { name: "collapse", type: "boolean", def: "true", desc: "Collapse to a circle while loading. Set false to keep the label beside the spinner." },
      { name: "radius", type: "number", def: "11", desc: "Corner radius in px. Applied inline, because motion can only scale-correct a radius it finds in style \u2014 from a stylesheet the corners distort as the button morphs." },
      { name: "type", type: '"button" | "submit"', def: '"button"', desc: "Passed through to the underlying button." },
      { name: "onClick", type: "React.MouseEventHandler", desc: "Standard click handler. Ignored while loading or after success." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-status." },
    ],
    usage: `import { SubmitMorph } from "@/components/ui/submit-morph"

export function Form() {
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle")

  return (
    <SubmitMorph
      status={status}
      successLabel="Saved"
      onClick={async () => {
        setStatus("loading")
        try {
          await save()
          setStatus("success")
        } catch {
          setStatus("error")
        }
      }}
    >
      Save changes
    </SubmitMorph>
  )
}`,
  },
  {
    slug: "undo-toast",
    title: "Undo Toast",
    category: "Interaction",
    drop: "03",
    tagline: "Delete first, apologise within five seconds.",
    why: "A confirm dialog interrupts everyone to catch the rare mistake. An undo window interrupts nobody and catches it anyway — but almost nothing ships one, because the countdown has to pause when the user reaches for it.",
    interaction:
      "The toast springs up as the row disappears, and a ring drains around the undo button for the length of the window. Hover it, or tab into it, and the ring freezes where it is — the timer stops too, not just the animation. Move away and both resume from the same point. When the ring empties the change commits.",
    dependencies: ["motion"],
    credits: [
      {"label":"Sonner (Emil Kowalski)","href":"https://sonner.emilkowal.ski","note":"Undo countdown & toast ergonomics inspired by"},
      {"label":"Rare UI","href":"https://rareui.com","note":"Concentric squircle toast surface inspired by"},
    ],
    props: [
      { name: "open", type: "boolean", desc: "Whether the toast is showing. Drives the enter and exit animation." },
      { name: "message", type: "string", desc: "What just happened, e.g. 'Invoice deleted'." },
      { name: "duration", type: "number", def: "5000", desc: "Milliseconds before the action expires. Drives both the timer and the ring." },
      { name: "actionLabel", type: "string", def: '"Undo"', desc: "Label on the action button." },
      { name: "onUndo", type: "() => void", desc: "Fired when the user takes the escape hatch. Restore state here." },
      { name: "onTimeout", type: "() => void", desc: "Fired when the window closes. Commit the change here." },
      { name: "floating", type: "boolean", def: "false", desc: "Pin to the bottom centre of the viewport instead of flowing inline." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-paused." },
    ],
    usage: `import { UndoToast } from "@/components/ui/undo-toast"

export function Row({ item }: { item: Item }) {
  const [pending, setPending] = React.useState<Item | null>(null)

  return (
    <>
      <button onClick={() => setPending(item)}>Delete</button>
      <UndoToast
        floating
        open={pending !== null}
        message={\`\${pending?.name} deleted\`}
        onUndo={() => setPending(null)}
        onTimeout={() => {
          commitDelete(pending!)
          setPending(null)
        }}
      />
    </>
  )
}`,
  },
  {
    slug: "hold-to-delete",
    title: "Hold to Delete",
    category: "Interaction",
    drop: "03",
    tagline: "Commitment instead of a confirmation dialog.",
    why: "A confirm dialog interrupts everybody to catch the rare misclick, and people learn to dismiss it without reading. A hold asks for the same certainty from the hand rather than the eye \u2014 nobody holds a button for a second by accident.",
    interaction:
      "Press and hold and a red fill sweeps across the button while the label changes. Let go early and the fill eases back to nothing. Hold it to the end and the button turns green, reads Deleted, and on a phone gives one short buzz. It works with a mouse, a finger or the keyboard \u2014 Space and Enter both hold, and releasing or tabbing away cancels. Pointer capture means dragging off the button mid-hold still counts as a release.",
    dependencies: [],
    credits: [
      "Original Garnet UI press-and-hold destructive button",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile obsidian & crimson pill surface tokens inspired by"},
    ],
    props: [
      { name: "duration", type: "number", def: "1200", desc: "Milliseconds the user must hold. Below about 600ms it stops reading as deliberate." },
      { name: "children", type: "React.ReactNode", def: '"Hold to delete"', desc: "The resting label." },
      { name: "holdingLabel", type: "string", def: '"Keep holding\u2026"', desc: "Shown while the hold is in progress." },
      { name: "onComplete", type: "() => void", desc: "Fired once the hold finishes. Do the destructive thing here." },
      { name: "onCancel", type: "() => void", desc: "Fired when a hold is abandoned before completing." },
      { name: "haptics", type: "boolean", def: "true", desc: "One short vibration on completion, where the device supports it. Silently ignored elsewhere." },
      { name: "disabled", type: "boolean", def: "false", desc: "Passed through to the underlying button." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-holding and data-done." },
    ],
    usage: `import { HoldToDelete } from "@/components/ui/hold-to-delete"

export function DangerZone({ id }: { id: string }) {
  return (
    <HoldToDelete duration={1400} onComplete={() => destroy(id)}>
      Hold to delete workspace
    </HoldToDelete>
  )
}`,
  },
  {
    slug: "password-strength",
    title: "Password Strength",
    category: "Interaction",
    drop: "04",
    tagline: "A meter that tells you which rule you missed.",
    why: "The usual strength bar turns amber and says \u201cfair\u201d, which tells the user nothing about what to change. Here every rule is its own segment and its own line, so the bar and the checklist are the same information at two levels of detail.",
    interaction:
      "Each segment fills from the left on its own spring, staggered a few milliseconds apart, so the meter fills in the order the rules are met rather than as one block. A rule flipping true swaps its dot for a check that draws along its own path, and the row brightens. The colour of the whole meter moves weak, fair, good, strong as the count rises. The toggle switches the field between password and text without losing the caret, and the field is a plain input so password managers behave normally.",
    dependencies: ["motion"],
    credits: [
      {"label":"Rare UI","href":"https://rareui.com","note":"Animated SVG eyelid toggle & password strength UX inspired by"},
    ],
    props: [
      { name: "value", type: "string", desc: "Controlled value. Omit to let the component hold its own." },
      { name: "onChange", type: "(value: string) => void", desc: "Fires on every keystroke." },
      { name: "rules", type: "PasswordRule[]", def: "DEFAULT_RULES", desc: "Each rule is one meter segment and one checklist row. Exported as DEFAULT_RULES if you want to extend rather than replace." },
      { name: "onStrengthChange", type: "(score: number, max: number) => void", desc: "Fires when the number of satisfied rules changes, not on every keystroke." },
      { name: "showToggle", type: "boolean", def: "true", desc: "Show the reveal button inside the field." },
      { name: "autoComplete", type: "string", def: '"new-password"', desc: 'Use "current-password" on a sign-in form so managers fill the right field.' },
      { name: "label", type: "string", def: '"Password"', desc: "Visible label, wired to the input." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-band." },
    ],
    usage: `import { PasswordStrength } from "@/components/ui/password-strength"

export function SignUp() {
  const [strong, setStrong] = React.useState(false)

  return (
    <PasswordStrength
      onStrengthChange={(score, max) => setStrong(score === max)}
    />
  )
}`,
  },
  {
    slug: "copy-button",
    title: "Copy Button",
    category: "Interaction",
    drop: "04",
    tagline: "Copy that still works where the Clipboard API does not.",
    why: "navigator.clipboard needs a secure context, so the usual one-liner fails silently on plain http and in older Safari. The usual fallback works but wipes whatever the user had selected. This one falls back and puts the selection back.",
    interaction:
      "The clipboard glyph rotates out and the check rotates in, drawing along its own path, while the label slides up and the button width springs to fit the new word. It returns to rest after a moment. If the write is refused the glyph becomes a warning and the label tells the user to press the shortcut instead. Either outcome is announced to screen readers through a live region.",
    dependencies: ["motion"],
    credits: [
      {"label":"Rare UI","href":"https://rareui.com","note":"Blurred glyph & label crossfade inspired by"},
    ],
    props: [
      { name: "value", type: "string", desc: "Text to put on the clipboard." },
      { name: "label", type: "string", def: '"Copy"', desc: "Resting label." },
      { name: "copiedLabel", type: "string", def: '"Copied"', desc: "Shown after a successful write." },
      { name: "errorLabel", type: "string", def: '"Press Ctrl+C"', desc: "Shown when the clipboard refuses." },
      { name: "timeout", type: "number", def: "1800", desc: "Milliseconds before it returns to rest." },
      { name: "iconOnly", type: "boolean", def: "false", desc: "Square icon button. The label becomes the accessible name." },
      { name: "onCopy", type: "(value: string) => void", desc: "Fires after a successful write." },
      { name: "onError", type: "(error: unknown) => void", desc: "Fires when the write is refused." },
      { name: "radius", type: "number", def: "9", desc: "Corner radius in px. Inline, so motion can scale-correct it as the width morphs." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-state." },
    ],
    usage: `import { CopyButton } from "@/components/ui/copy-button"

export function Snippet({ code }: { code: string }) {
  return (
    <div className="snippet">
      <pre>{code}</pre>
      <CopyButton value={code} iconOnly />
    </div>
  )
}`,
  },
  {
    slug: "swipe-to-delete",
    title: "Swipe to Delete",
    category: "Interaction",
    drop: "04",
    tagline: "A swipe row that a keyboard can also reach.",
    why: "Swipe rows are almost always pointer-only, which means the delete action simply does not exist for anyone using a keyboard or a screen reader. Here the action is a real button that is always in the DOM \u2014 focusing it slides the row open, so the same gesture has a keyboard equivalent.",
    interaction:
      "Drag the row left and the delete drawer fades and scales up behind it, tied to how far you have gone rather than to a timer. Release short of the threshold and it springs back; release past it and the row slides clear, collapses its own height and reports the deletion once the collapse finishes. Tab to the action and the row opens on its own; blur and it closes. Vertical scrolling still works because the drag is direction-locked to the horizontal axis.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI swipe-to-reveal row pattern inspired by native iOS lists",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed drawer & squircle surface aesthetic inspired by"},
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Row content. Rendered inside the draggable panel." },
      { name: "onDelete", type: "() => void", desc: "Fires once the row has finished collapsing, not when the drag ends." },
      { name: "threshold", type: "number", def: "88", desc: "Pixels of drag past which a release commits." },
      { name: "revealWidth", type: "number", def: "96", desc: "Width of the action drawer behind the row." },
      { name: "actionLabel", type: "string", def: '"Delete"', desc: "Label on the action button, and its accessible name." },
      { name: "disabled", type: "boolean", def: "false", desc: "Locks the drag and the action button." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-gone." },
    ],
    usage: `import { SwipeToDelete } from "@/components/ui/swipe-to-delete"

export function Inbox({ items }: { items: Item[] }) {
  return items.map((item) => (
    <SwipeToDelete key={item.id} onDelete={() => remove(item.id)}>
      <span>{item.subject}</span>
    </SwipeToDelete>
  ))
}`,
  },
  {
    slug: "spinner",
    title: "Spinner",
    category: "Interaction",
    drop: "04",
    tagline: "A faceted garnet orbital loader used across actions and AI streams.",
    why: "Generic rotating border circles clash with precision interfaces. This self-contained prism loader pairs a breathing garnet core with a sweeping orbital arc across buttons, tool runs, and thinking states.",
    interaction:
      "Orbit mode drives a smooth dash-morphing arc around a gently pulsing diamond core for buttons and active tool calls. Prism mode swirls a faceted four-point crystal for AI reasoning streams and freezes into an aligned spark when paused.",
    dependencies: [],
    credits: [
      "Faceted orbital & prism SVG loader custom-crafted for Garnet UI",
    ],
    props: [
      { name: "size", type: "number", def: "18", desc: "Pixel diameter of the spinner glyph." },
      { name: "variant", type: '"orbit" | "prism"', def: '"orbit"', desc: "Orbit for compact button/action loaders; prism for thinking indicators." },
      { name: "paused", type: "boolean", def: "false", desc: "Halts rotation cleanly when work finishes." },
      { name: "label", type: "string", desc: "Accessible screen-reader status label; omit inside buttons that already announce state." },
      { name: "className", type: "string", desc: "Merged onto the root span." },
    ],
    usage: `import { Spinner } from "@/components/ui/spinner"

export function Loading() {
  return <Spinner size={20} variant="orbit" label="Loading" />
}`,
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    category: "Interaction",
    drop: "04",
    tagline: "A portaled spring tooltip with optional keyboard shortcut badge.",
    why: "Native browser title attributes arrive late, ignore theme tokens and get clipped inside overflow-hidden cards. This component portals cleanly to document.body, flips automatically near viewport edges, and opens identically on hover or keyboard focus.",
    interaction:
      "Hover or focus the trigger and the bubble springs into view after a brief delay. It measures the anchor's bounding box, flips between top and bottom placement when near a screen edge, and aligns its caret arrow even when clamped near horizontal corners.",
    dependencies: ["motion"],
    credits: [
      "Original portaled spring & keycap shortcut tooltip for Garnet UI",
      {"label":"Rare UI","href":"https://rareui.com","note":"Delayed bubble surface & hover craft inspired by"},
    ],
    props: [
      { name: "content", type: "React.ReactNode", desc: "Text or elements rendered inside the tooltip bubble." },
      { name: "shortcut", type: "string", desc: "Optional keyboard shortcut pill shown beside the label, e.g. Ctrl+K." },
      { name: "side", type: '"top" | "bottom"', def: '"top"', desc: "Preferred placement; flips automatically near viewport edges." },
      { name: "delay", type: "number", def: "220", desc: "Hover delay in milliseconds before appearing." },
      { name: "disabled", type: "boolean", def: "false", desc: "Suppresses the tooltip when open menus already cover the trigger." },
      { name: "children", type: "React.ReactElement", desc: "The interactive trigger element." },
    ],
    usage: `import { Tooltip } from "@/components/ui/tooltip"

export function Action() {
  return (
    <Tooltip content="Quick search" shortcut="Ctrl+K" side="bottom">
      <button type="button">Search</button>
    </Tooltip>
  )
}`,
  },
  {
    slug: "approval-gate",
    title: "Approval Gate",
    category: "Governance",
    drop: "05",
    tagline: "Human-in-the-loop gate with rejection reason, countdown timer, and escalation.",
    why: "Regulated agent workflows cannot run high-risk actions unsupervised, yet almost every team hand-rolls confirmation modals without timeouts or audit reasons.",
    interaction:
      "Displays the pending action, risk level, and a live countdown bar toward automatic escalation. Clicking Approve authorizes immediately; Reject expands an inline reason input before denying the step.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI human-in-the-loop governance gate",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card layering & blur-swap transitions inspired by"},
    ],
    props: [
      { name: "title", type: "string", desc: "Action awaiting human approval." },
      { name: "detail", type: "string", desc: "Optional payload or target summary." },
      { name: "actor", type: "string", def: '"deploy-agent"', desc: "Agent or workflow requesting permission." },
      { name: "risk", type: '"low" | "medium" | "high"', def: '"high"', desc: "Drives the severity pill." },
      { name: "timeoutSeconds", type: "number", def: "45", desc: "Seconds before auto-escalation. Set 0 to disable timer." },
      { name: "escalateTo", type: "string", def: '"sec-ops@company.com"', desc: "Fallback owner shown when the timer runs out." },
      { name: "status", type: '"pending" | "approved" | "rejected" | "escalated"', desc: "Optional controlled state." },
      { name: "onApprove", type: "() => void", desc: "Called when the reviewer approves." },
      { name: "onReject", type: "(reason: string) => void", desc: "Called with the entered rejection reason." },
      { name: "onEscalate", type: "() => void", desc: "Called when the countdown reaches zero." },
    ],
    usage: `import { ApprovalGate } from "@/components/ui/approval-gate"

export function Gate() {
  return (
    <ApprovalGate
      title="Drop stale staging table & run migration"
      actor="db-migrator"
      risk="high"
      timeoutSeconds={30}
    />
  )
}`,
  },
  {
    slug: "audit-trail",
    title: "Audit Trail Viewer",
    category: "Governance",
    drop: "05",
    tagline: "Chronological action log with actor badges, outcome filters, and one-click export.",
    why: "SOC 2, ISO 27001, and enterprise security reviews require a defensible, inspectable history of who ran what, when, and what policy allowed or blocked it.",
    interaction:
      "Filter events live by outcome (all, allowed, blocked, escalated) with animated row transitions. Click any row with a target to inspect its structured trace, or export the filtered log as JSON.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI agent action audit log",
      {"label":"Rare UI","href":"https://rareui.com","note":"Gliding hover-highlight tracker & pill filter aesthetic inspired by"},
    ],
    props: [
      { name: "events", type: "AuditEvent[]", desc: "Array of { id, timestamp, actor, actorType?, action, target?, outcome }." },
      { name: "onExport", type: "(events: AuditEvent[]) => void", desc: "Custom export handler; defaults to copying filtered JSON." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { AuditTrail } from "@/components/ui/audit-trail"

export function Log() {
  return (
    <AuditTrail
      events={[
        { id: "1", timestamp: "10:42:08", actor: "agent-04", action: "read_env", target: ".env.prod", outcome: "blocked" },
        { id: "2", timestamp: "10:42:19", actor: "maya@co", action: "approve_deploy", target: "prod-us-1", outcome: "allowed" },
      ]}
    />
  )
}`,
  },
  {
    slug: "policy-violation",
    title: "Policy Violation Banner",
    category: "Governance",
    drop: "05",
    tagline: "Flags blocked or redacted output, names the triggered rule, and provides an appeal route.",
    why: "Silent refusals frustrate users. When a guardrail blocks or redacts output, products must show which policy fired and give authorized users an escalation path.",
    interaction:
      "Displays the severity state, policy rule ID, triggered reason, and optional matched snippet. Clicking Request exception opens an inline justification form that submits directly to your compliance callback.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI guardrail violation banner",
      {"label":"Rare UI","href":"https://rareui.com","note":"Specular surface layering & blur disclosure inspired by"},
    ],
    props: [
      { name: "ruleId", type: "string", desc: "Short rule code, e.g. POL-204." },
      { name: "policyName", type: "string", desc: "Human-readable name of the policy that fired." },
      { name: "reason", type: "string", desc: "Plain explanation of why output was blocked or redacted." },
      { name: "severity", type: '"blocked" | "redacted" | "warning"', def: '"blocked"', desc: "Controls border tone, badge, and rule styling." },
      { name: "excerpt", type: "string", desc: "Optional flagged snippet shown in monospace." },
      { name: "onAppeal", type: "(justification: string) => void", desc: "Called when the user submits an exception request." },
    ],
    usage: `import { PolicyViolation } from "@/components/ui/policy-violation"

export function GuardrailAlert() {
  return (
    <PolicyViolation
      ruleId="POL-204"
      policyName="External Egress Guard"
      reason="Blocked attempt to post internal customer records to an unapproved webhook."
      severity="blocked"
    />
  )
}`,
  },
  {
    slug: "pii-redaction",
    title: "PII Redaction Viewer",
    category: "Governance",
    drop: "05",
    tagline: "Inline masked fields with permission-gated reveal and a live access audit log.",
    why: "GDPR and HIPAA interfaces need sensitive fields masked by default, revealed only for authorized roles, with a visible record of who uncovered each field.",
    interaction:
      "Write {{key}} tokens inside prose and each becomes an interactive masked chip. Authorized users click to unmask inline while recording the actor and timestamp below; unauthorized clicks shake with a permission notice.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI PII mask & authorized reveal control",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile masked token & reveal transition aesthetic inspired by"},
    ],
    props: [
      { name: "text", type: "string", desc: "Message text using {{key}} placeholders matching keys in fields." },
      { name: "fields", type: "Record<string, PiiField>", desc: "Map of { label, category?, value } for each placeholder." },
      { name: "actor", type: "string", def: '"sec-analyst"', desc: "Current viewer recorded in the access log." },
      { name: "canReveal", type: "boolean", def: "true", desc: "Whether clicking a chip is permitted to unmask its value." },
      { name: "onReveal", type: "(entry: PiiAccessEntry) => void", desc: "Fires whenever a field is revealed." },
    ],
    usage: `import { PiiRedaction } from "@/components/ui/pii-redaction"

export function Record() {
  return (
    <PiiRedaction
      text="Reset link sent to {{email}} for account {{ssn}}."
      fields={{
        email: { label: "Email", category: "PII", value: "maya@northstar.co" },
        ssn: { label: "Tax ID", category: "SENSITIVE", value: "884-21-9042" },
      }}
    />
  )
}`,
  },
  {
    slug: "tool-permission",
    title: "Tool Permission Consent",
    category: "Governance",
    drop: "05",
    tagline: "Scoped per-tool permission prompt showing read, write, and exec capabilities.",
    why: "Blanket 'Allow tool' prompts violate least-privilege security. Users should see exact capabilities requested and toggle optional scopes before granting session or one-time access.",
    interaction:
      "Lists each requested scope with a color-coded read, write, or exec badge. Users can uncheck optional scopes, pick Once or Session duration, and click Allow or Deny with instant confirmation.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI scoped tool-permission toggle",
      {"label":"Rare UI","href":"https://rareui.com","note":"Rim elevation & pill toggle aesthetic inspired by"},
    ],
    props: [
      { name: "toolName", type: "string", desc: "Monospace identifier of the tool requesting access." },
      { name: "description", type: "string", desc: "Short explanation of why the tool needs these capabilities." },
      { name: "scopes", type: "ToolScope[]", desc: "Array of { id, label, access: 'read' | 'write' | 'exec', required? }." },
      { name: "onAllow", type: "(grantedScopeIds: string[], duration: 'once' | 'session') => void", desc: "Called with selected scope IDs and chosen duration." },
      { name: "onDeny", type: "() => void", desc: "Called when access is denied." },
    ],
    usage: `import { ToolPermission } from "@/components/ui/tool-permission"

export function Consent() {
  return (
    <ToolPermission
      toolName="github_repo_sync"
      description="Inspect open pull requests and post a review comment."
      scopes={[
        { id: "pr_read", label: "Read pull requests", access: "read", required: true },
        { id: "pr_comment", label: "Post PR comments", access: "write" },
      ]}
    />
  )
}`,
  },
  {
    slug: "liquid-tooltip",
    title: "Liquid Tooltip",
    category: "Interaction",
    drop: "06",
    tagline: "A pointer-tracking tooltip that glides and tilts smoothly with your cursor.",
    why: "Static tooltips freeze at one rigid pixel while your cursor sweeps across wide actions. Spring-linked pointer tracking gives tooltips physical weight, auto-flips near screen edges, and counter-shifts the arrow cleanly.",
    interaction:
      "Tracks pointer offset across the trigger with spring physics for translational glide and tilt, auto-flips between top/bottom/left/right when clipped, skips sticky hover on touch screens, and honors reduced motion.",
    dependencies: ["motion"],
    credits: [
      "Adapted from PhiTech UI by Saurabh Jaiswal",
      {"label":"ShitUI","href":"https://shitui.in","note":"Pointer-tracking tooltip craft by"},
    ],
    contributors: [{ name: "Saurabh Jaiswal", github: "Saurabh-J14", role: "Creator" }],
    props: [
      { name: "text", type: "React.ReactNode", desc: "Content displayed inside the floating tooltip bubble." },
      { name: "shortcut", type: "string", desc: "Optional keyboard shortcut pill rendered beside the tooltip label." },
      { name: "placement", type: '"top" | "bottom" | "left" | "right"', def: '"top"', desc: "Preferred side relative to the trigger. Auto-flips near viewport edges." },
      { name: "disabled", type: "boolean", def: "false", desc: "Disables opening while still rendering the wrapped trigger." },
      { name: "children", type: "React.ReactNode", desc: "Trigger content wrapped by the pointer listener." },
    ],
    usage: `import { LiquidTooltip } from "@/components/ui/liquid-tooltip"

export function ActionHint() {
  return (
    <LiquidTooltip text="Move cursor across me" placement="top">
      <button type="button">Deploy preview</button>
    </LiquidTooltip>
  )
}`,
  },
  {
    slug: "sliding-tabs",
    title: "Sliding Tabs",
    category: "Interaction",
    drop: "06",
    tagline: "Dual-pill segmented tabs with spring active transfer and gliding hover highlight.",
    why: "Ordinary tabs snap borders on click and show harsh color blocks on hover. Separating the active spring pill from a soft hover pill gives instant tactile feedback with keyboard arrow navigation.",
    interaction:
      "Renders a shared Framer Motion layoutId pill behind the selected tab plus a second ghost pill gliding under hovered tabs. Supports controlled/uncontrolled state, Left/Right/Home/End keyboard navigation, and tap compression.",
    dependencies: ["motion"],
    credits: [
      "Adapted from PhiTech UI by Saurabh Jaiswal",
      {"label":"ShitUI","href":"https://shitui.in","note":"Dual-pill gliding tabs craft by"},
    ],
    contributors: [{ name: "Saurabh Jaiswal", github: "Saurabh-J14", role: "Creator" }],
    props: [
      { name: "tabs", type: "SlidingTabItem[]", desc: "Array of { id: string, label: React.ReactNode } items." },
      { name: "value", type: "string", desc: "Controlled active tab id." },
      { name: "defaultValue", type: "string", desc: "Initial active tab id when uncontrolled." },
      { name: "onChange", type: "(id: string) => void", desc: "Called when the selected tab changes." },
      { name: "layoutId", type: "string", def: '"rg-sliding-tabs"', desc: "Unique Framer Motion layout namespace per tab group." },
    ],
    usage: `import { SlidingTabs } from "@/components/ui/sliding-tabs"

export function ViewSwitch() {
  return (
    <SlidingTabs
      defaultValue="overview"
      tabs={[
        { id: "overview", label: "Overview" },
        { id: "metrics", label: "Metrics" },
        { id: "logs", label: "Logs" },
      ]}
    />
  )
}`,
  },
  {
    slug: "sidebar-toggle",
    title: "Sidebar Toggle",
    category: "Interaction",
    drop: "06",
    tagline: "An animated window-and-pane sidebar toggle with directional hover cue.",
    why: "Generic hamburger lines say nothing about what opens or which way it slides. Showing a live pane inside a window frame that fills, shifts its divider, and reveals a directional chevron on hover communicates intent at a glance.",
    interaction:
      "Spring-animates the inner sidebar fill and vertical divider between open and collapsed states while revealing a directional chevron on hover or focus. Supports controlled/uncontrolled usage and reduced motion.",
    dependencies: ["motion"],
    credits: [
      "Animated window-pane sidebar icon adapted from PhiTech UI by Saurabh Jaiswal",
    ],
    contributors: [{ name: "Saurabh Jaiswal", github: "Saurabh-J14", role: "Creator" }],
    props: [
      { name: "open", type: "boolean", desc: "Controlled sidebar open state." },
      { name: "defaultOpen", type: "boolean", def: "true", desc: "Initial state when uncontrolled." },
      { name: "onOpenChange", type: "(open: boolean) => void", desc: "Called when toggled." },
      { name: "size", type: '"sm" | "md" | "lg"', def: '"md"', desc: "Button footprint size." },
      { name: "label", type: "string", def: '"Toggle sidebar"', desc: "Accessible aria-label for the toggle button." },
    ],
    usage: `import { SidebarToggle } from "@/components/ui/sidebar-toggle"

export function ShellBar() {
  return <SidebarToggle defaultOpen onOpenChange={(open) => console.log(open)} />
}`,
  },
  {
    slug: "number-ticker",
    title: "Number Ticker",
    category: "Motion",
    drop: "07",
    tagline: "Animated numeric counting with easing, Intl formatting, and scroll triggers.",
    why: "Metrics and pricing KPIs pop cleanly when numbers count smoothly into place as they enter the viewport instead of appearing statically without visual weight.",
    interaction:
      "Triggers once via useInView (or immediately when triggerOnView is false), eases smoothly via Motion's animate() with tabular-nums typography, formats via Intl.NumberFormat with custom decimals, prefix, and suffix, and honors reduced motion.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Viewport-triggered Number Ticker pattern popularized by"},
    ],
    props: [
      { name: "value", type: "number", desc: "Target number to count toward." },
      { name: "from", type: "number", def: "0", desc: "Starting numeric value." },
      { name: "decimals", type: "number", def: "0", desc: "Decimal digits formatted via Intl.NumberFormat." },
      { name: "prefix", type: "string", def: '""', desc: "Leading symbol such as '$'." },
      { name: "suffix", type: "string", def: '""', desc: "Trailing unit such as '%' or 'ms'." },
      { name: "duration", type: "number", def: "1.1", desc: "Count duration in seconds." },
      { name: "triggerOnView", type: "boolean", def: "true", desc: "Wait until visible in viewport before starting." },
    ],
    usage: `import { NumberTicker } from "@/components/ui/number-ticker"

export function KpiMetric() {
  return <NumberTicker value={99.4} decimals={1} suffix="%" />
}`,
  },
  {
    slug: "text-animations",
    title: "Text Animations",
    category: "Motion",
    drop: "07",
    tagline: "Split blur-reveal, cipher scramble, typewriter caret, and metallic gradient-sweep text.",
    why: "Hero headings and live agent status lines often need distinct motion personalities without installing four separate libraries. Combining four modes behind one clean prop lets you match every moment.",
    interaction:
      "Split mode staggers word blur-to-focus entrances on spring physics; scramble decodes glyph characters left-to-right; typewriter reveals text with a blinking accent caret; shimmer sweeps an accent metallic highlight continuously while disabling loops under reduced motion.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Text Animate, Hyper Text, Typing Animation & Animated Shiny Text patterns popularized by"},
    ],
    props: [
      { name: "text", type: "string", desc: "String content to animate." },
      { name: "variant", type: '"split" | "scramble" | "typewriter" | "shimmer"', def: '"split"', desc: "Visual animation style." },
      { name: "delay", type: "number", def: "0", desc: "Initial delay in seconds." },
      { name: "duration", type: "number", def: "0.9", desc: "Timing duration in seconds for scramble, typewriter, or shimmer." },
    ],
    usage: `import { TextAnimations } from "@/components/ui/text-animations"

export function Headline() {
  return <TextAnimations text="Crafted UI details" variant="split" />
}`,
  },
  {
    slug: "spotlight-card",
    title: "Spotlight Card",
    category: "Motion",
    drop: "07",
    tagline: "Cursor-tracking radial spotlight and subtle spring 3D tilt on hover.",
    why: "Flat feature cards feel static across dashboards and pricing grids. A gentle radial cursor spotlight paired with damped spring tilt gives interactive depth while preserving surface restraint.",
    interaction:
      "Follows cursor coordinates via Motion values and spring physics to steer both a radial spotlight layer and damped rotateX/rotateY perspective tilt, resetting smoothly on pointer leave and disabling tilt under reduced motion.",
    dependencies: ["motion"],
    credits: [
      {"label":"Aceternity UI","href":"https://ui.aceternity.com","note":"Card Spotlight radial glow & 3D Card Effect tilt popularized by"},
      {"label":"Magic UI","href":"https://magicui.design","note":"Magic Card cursor-tracking glare pattern popularized by"},
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Inner card content rendered above the spotlight layer." },
      { name: "maxTilt", type: "number", def: "8", desc: "Maximum 3D tilt angle in degrees." },
      { name: "spotlightSize", type: "number", def: "220", desc: "Radial highlight radius in pixels." },
      { name: "spotlightColor", type: "string", desc: "Custom CSS color for the radial spotlight gradient." },
    ],
    usage: `import { SpotlightCard } from "@/components/ui/spotlight-card"

export function FeatureCard() {
  return (
    <SpotlightCard>
      <h3>Zero primitives</h3>
      <p>Pure React and scoped CSS per file.</p>
    </SpotlightCard>
  )
}`,
  },
  {
    slug: "border-beam",
    title: "Border Beam",
    category: "Motion",
    drop: "07",
    tagline: "Animated conic gradient beam travelling smoothly around any rounded container.",
    why: "Highlighting an active card, running tool, or featured pricing tier with a rotating border glow usually requires complex SVG perimeter math. Mask compositing traces any border-radius automatically.",
    interaction:
      "Renders a GPU-composited rotating conic gradient clipped cleanly to the parent's border perimeter via CSS mask-composite exclusion, configurable in speed, stroke thickness, colors, and active toggle.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Travelling perimeter Border Beam popularized by"},
      "Extracted and generalized from Garnet UI's Tool Call active sweep surface",
    ],
    props: [
      { name: "duration", type: "number", def: "5", desc: "Full orbit duration in seconds." },
      { name: "borderWidth", type: "number", def: "1.5", desc: "Beam stroke thickness in pixels." },
      { name: "delay", type: "number", def: "0", desc: "Animation start delay in seconds." },
      { name: "colorFrom", type: "string", desc: "Primary leading beam color." },
      { name: "colorTo", type: "string", desc: "Trailing glow fade color." },
      { name: "active", type: "boolean", def: "true", desc: "Toggle beam sweep without unmounting." },
    ],
    usage: `import { BorderBeam } from "@/components/ui/border-beam"

export function ActiveSurface() {
  return (
    <div style={{ position: "relative", borderRadius: 16, padding: 20 }}>
      <BorderBeam duration={4.5} />
      <p>Streaming workflow ready.</p>
    </div>
  )
}`,
  },
  {
    slug: "marquee",
    title: "Marquee",
    category: "Motion",
    drop: "07",
    tagline: "Infinite GPU-composited horizontal ticker with edge fade and hover pause.",
    why: "Customer logos, live event chips, and testimonials need smooth continuous motion that pauses gracefully when users hover or focus an item—without JS layout thrashing.",
    interaction:
      "Duplicates children seamlessly across a translate3d flex track with gradient edge masks, pauses cleanly on pointer hover or keyboard focus-within, supports reverse flow, and halts under reduced motion.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Edge-faded Marquee infinite loop with hover pause popularized by"},
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Items scrolled repeatedly across the track." },
      { name: "speed", type: "number", def: "22", desc: "Loop duration in seconds." },
      { name: "reverse", type: "boolean", def: "false", desc: "Reverse horizontal scroll direction." },
      { name: "pauseOnHover", type: "boolean", def: "true", desc: "Pause scrolling when hovered or focused." },
      { name: "fadeEdges", type: "boolean", def: "true", desc: "Apply soft gradient masks on left and right edges." },
      { name: "gap", type: "number", def: "14", desc: "Gap in pixels between items." },
    ],
    usage: `import { Marquee } from "@/components/ui/marquee"

export function StackStrip() {
  return (
    <Marquee speed={18}>
      <span>Next.js</span>
      <span>React 19</span>
      <span>Motion</span>
    </Marquee>
  )
}`,
  },
  {
    slug: "dock",
    title: "Dock",
    category: "Motion",
    drop: "07",
    tagline: "macOS-style frosted glass magnifying icon dock with floating labels.",
    why: "App launchers and floating canvas toolbars benefit from spatial magnification that enlarges nearby icons proportionally as the cursor sweeps across.",
    interaction:
      "Tracks pointer X across the dock rail and maps horizontal distance through spring transforms to smoothly magnify each tile, while displaying blur-focus labels and active indicators under reduced-motion safety.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"macOS-style spring magnification Dock popularized by"},
      {"label":"Build UI (Sam Selikoff)","href":"https://buildui.com","note":"MotionValue distance magnification recipe inspired by"},
    ],
    props: [
      { name: "items", type: "DockItem[]", desc: "Array of { id, label, icon, active?, onClick?, href? } items." },
      { name: "baseSize", type: "number", def: "42", desc: "Resting tile size in pixels." },
      { name: "maxSize", type: "number", def: "62", desc: "Peak magnified size in pixels on hover." },
      { name: "distance", type: "number", def: "110", desc: "Pointer influence radius in pixels." },
    ],
    usage: `import { Dock } from "@/components/ui/dock"

export function AppDock() {
  return (
    <Dock
      items={[
        { id: "home", label: "Home", icon: <HomeIcon />, active: true },
        { id: "search", label: "Search", icon: <SearchIcon /> },
      ]}
    />
  )
}`,
  },
  {
    slug: "animated-button",
    title: "Animated Button",
    category: "Interaction",
    drop: "08",
    tagline: "Shimmer, magnetic pull, radial ripple, gradient-border, and morph-to-loading button variants.",
    why: "Primary CTAs set the tactile tone of a product in the first second. Shipping five signature interaction modes behind one lightweight API replaces scattered button wrappers with zero external dependencies.",
    interaction:
      "Shimmer sweeps a diagonal specular beam; magnetic pulls smoothly toward the pointer with spring release; ripple spawns click-origin radial waves; gradient-border orbits an accent conic halo; and loading morphs the label via blur-swap into an orbital spinner.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Shimmer Button & Ripple Button interactions popularized by"},
      {"label":"Aceternity UI","href":"https://ui.aceternity.com","note":"Moving Border animated gradient pill popularized by"},
      "Includes magnetic hover & loading morph built on Garnet UI's Submit Morph pattern",
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Button label content." },
      { name: "variant", type: '"shimmer" | "magnetic" | "ripple" | "gradient-border" | "loading"', def: '"shimmer"', desc: "Interaction behavior and surface variant." },
      { name: "loading", type: "boolean", def: "false", desc: "Morphs label into spinner state and disables clicks." },
      { name: "loadingLabel", type: "React.ReactNode", def: '"Working…"', desc: "Text displayed alongside the spinner when loading." },
      { name: "disabled", type: "boolean", def: "false", desc: "Disables button clicks and motion effects." },
    ],
    usage: `import { AnimatedButton } from "@/components/ui/animated-button"

export function ActionBar() {
  return (
    <div style={{ display: "flex", gap: 10 }}>
      <AnimatedButton variant="shimmer">Deploy</AnimatedButton>
      <AnimatedButton variant="magnetic">Magnetic</AnimatedButton>
      <AnimatedButton variant="gradient-border">Upgrade</AnimatedButton>
    </div>
  )
}`,
  },
  {
    slug: "bento-grid",
    title: "Bento Grid",
    category: "Motion",
    drop: "08",
    tagline: "Asymmetric multi-span feature grid with hover elevation and accent CTA tiles.",
    why: "Already powering Garnet UI's home showcase, an asymmetric multi-span bento grid highlights key capabilities visually and collapses cleanly onto mobile without media-query boilerplate.",
    interaction:
      "Supports 2- and 3-column layouts with colSpan/rowSpan tiles, staggered viewport blur-to-focus entrances, gentle hover lift with accent rim lighting, diagonal arrow glide on links, and optional highlight gradient CTA cards.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Asymmetric multi-span Bento Grid pattern popularized by"},
      {"label":"Aceternity UI","href":"https://ui.aceternity.com","note":"Hover-elevated Bento Grid card layout popularized by"},
      "Extracted from Garnet UI's landing page showcase",
    ],
    props: [
      { name: "columns", type: "2 | 3", def: "3", desc: "Desktop column count on BentoGrid." },
      { name: "title", type: "string", desc: "Heading inside BentoCard." },
      { name: "description", type: "string", desc: "Optional supporting copy inside BentoCard." },
      { name: "eyebrow", type: "string", desc: "Small uppercase category cue above title." },
      { name: "colSpan", type: "1 | 2", def: "1", desc: "Horizontal column span on desktop." },
      { name: "rowSpan", type: "1 | 2", def: "1", desc: "Vertical row span on desktop." },
      { name: "href", type: "string", desc: "Optional link turning the tile into an interactive anchor." },
      { name: "highlight", type: "boolean", def: "false", desc: "Full accent gradient background for CTA tiles." },
    ],
    usage: `import { BentoGrid, BentoCard } from "@/components/ui/bento-grid"

export function Features() {
  return (
    <BentoGrid columns={2}>
      <BentoCard colSpan={2} eyebrow="Architecture" title="Zero primitives" description="Self-contained TSX + CSS files." />
      <BentoCard title="Accessible" description="Keyboard and reduced-motion ready." />
      <BentoCard title="Explore all" href="/components" highlight />
    </BentoGrid>
  )
}`,
  },
  {
    slug: "testimonial-wall",
    title: "Testimonial Wall",
    category: "Marketing",
    drop: "09",
    tagline: "Masonry grid or smooth dual-lane marquee of customer quotes with verified badges and sources.",
    why: "Landing pages usually ship static three-column quote boxes or sluggish carousels. Switching seamlessly between a responsive grid and pause-on-hover marquee lanes turns customer proof into an edge-faded tactile wall.",
    interaction:
      "Supports marquee mode in horizontal or parallel opposing vertical columns (one scrolling up, one down) with edge gradient masks, automatic hover/focus pause, and a staggered blur-to-focus grid mode. Renders initials monograms or avatars alongside verified check badges and source tags.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI marketing wall component",
      {"label":"Magic UI","href":"https://magicui.design","note":"Edge-faded marquee social proof pattern popularized by"},
    ],
    props: [
      { name: "items", type: "TestimonialItem[]", desc: "Array of { id, quote, author, role, source?, avatar?, verified? }." },
      { name: "variant", type: '"marquee" | "grid"', def: '"marquee"', desc: "Infinite marquee lanes or responsive multi-column grid." },
      { name: "direction", type: '"horizontal" | "vertical"', def: '"horizontal"', desc: "Horizontal marquee rows or 2 opposing vertical columns (1 up, 1 down)." },
      { name: "height", type: "number | string", def: "280", desc: "Viewport height when direction=\"vertical\"." },
      { name: "columns", type: "2 | 3", def: "3", desc: "Desktop columns when variant=\"grid\"." },
      { name: "rows", type: "1 | 2", def: "1", desc: "Scrolling lanes when direction=\"horizontal\" (2nd lane reverses direction)." },
      { name: "speed", type: "number", def: "28", desc: "Duration in seconds for one full marquee cycle." },
      { name: "pauseOnHover", type: "boolean", def: "true", desc: "Pause marquee scroll on hover or keyboard focus." },
      { name: "onSelect", type: "(item: TestimonialItem) => void", desc: "Optional click handler making quote cards interactive." },
    ],
    usage: `import { TestimonialWall } from "@/components/ui/testimonial-wall"

export function SocialProof() {
  return (
    <TestimonialWall
      variant="grid"
      columns={2}
      items={[
        { id: "1", author: "Maya Lin", role: "Staff Engineer", source: "X", verified: true, quote: "Replaced four UI wrappers with one clean file." },
        { id: "2", author: "Devon Patel", role: "Founder", source: "GitHub", verified: true, quote: "Light and dark mode tokens worked out of the box." },
      ]}
    />
  )
}`,
  },
  {
    slug: "feature-comparison",
    title: "Feature Comparison",
    category: "Marketing",
    drop: "09",
    tagline: "Product-vs-competitor matrix with animated checkmarks, partial pills, and row-advantage filtering.",
    why: "Comparison tables on pricing pages often dump flat rows of static icons that hide where a product actually wins. Adding an interactive Advantages filter and pointer-tracked row highlights helps buyers scan key differences in seconds.",
    interaction:
      "Switches smoothly between All and Advantages via a spring segmented control, animates SVG checkmarks along pathLength, renders cross or partial pills for gaps, and tracks hovered rows with a glides-in-place obsidian backdrop.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI comparison matrix",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card layering & gliding row-highlight aesthetic inspired by"},
    ],
    props: [
      { name: "productLabel", type: "string", def: '"Garnet"', desc: "Primary highlighted product column label." },
      { name: "productBadge", type: "string", def: '"Included"', desc: "Accent pill rendered under productLabel." },
      { name: "competitorLabel", type: "string", def: '"Others"', desc: "Comparison baseline column label." },
      { name: "rows", type: "FeatureComparisonRow[]", desc: "Array of { id, feature, hint?, primary, competitor } using boolean | \"partial\" | string." },
      { name: "filterable", type: "boolean", def: "true", desc: "Show the All / Advantages segmented filter tablist." },
    ],
    usage: `import { FeatureComparison } from "@/components/ui/feature-comparison"

export function Matrix() {
  return (
    <FeatureComparison
      productLabel="Garnet"
      competitorLabel="Legacy UI"
      rows={[
        { id: "zero", feature: "Zero Radix / Aria primitives", primary: true, competitor: false },
        { id: "jsx", feature: "TypeScript & JSX output", primary: true, competitor: "partial" },
        { id: "motion", feature: "Reduced motion presets", primary: "Built-in", competitor: "Manual" },
      ]}
    />
  )
}`,
  },
  {
    slug: "footer-blocks",
    title: "Footer Blocks",
    category: "Marketing",
    drop: "09",
    tagline: "Multi-column obsidian footer with live status pill, social icons, and stateful newsletter capture.",
    why: "Every marketing site rebuilds the same multi-column footer plus an inline email form with missing feedback states. Bundling clean link columns, status indicator, social pills, and an animated newsletter bar gives every site a ready footer.",
    interaction:
      "Validates the newsletter email inline — shaking horizontally on invalid input and morphing the Subscribe button via blur-to-focus into an SVG drawn checkmark on submission — while keeping link columns and social buttons keyboard-accessible.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI marketing footer block",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian well, hairline rim & blur-swap aesthetic inspired by"},
    ],
    props: [
      { name: "brandName", type: "string", def: '"Acme Cloud"', desc: "Organization or product title shown beside the mark." },
      { name: "tagline", type: "string", desc: "Short positioning sentence above the newsletter form." },
      { name: "statusText", type: "string", def: '"All systems operational"', desc: "Live status pill shown next to the brand name." },
      { name: "columns", type: "FooterColumn[]", desc: "Array of { heading, links: { label, href }[] } navigation groups." },
      { name: "newsletter", type: "boolean", def: "true", desc: "Show or hide the embedded newsletter capture bar." },
      { name: "onSubscribe", type: "(email: string) => void | Promise<void>", desc: "Async or sync callback fired on valid email submit." },
      { name: "socials", type: "FooterSocialItem[]", desc: "Optional social icon pills ({ platform, label, href })." },
      { name: "compact", type: "boolean", def: "false", desc: "Tighter vertical density for cards and previews." },
    ],
    usage: `import { FooterBlocks } from "@/components/ui/footer-blocks"

export function SiteBottom() {
  return (
    <FooterBlocks
      brandName="Northstar AI"
      columns={[
        { heading: "Product", links: [{ label: "Changelog", href: "#changelog" }, { label: "Pricing", href: "#pricing" }] },
        { heading: "Company", links: [{ label: "Security", href: "#security" }, { label: "Contact", href: "#contact" }] },
      ]}
      onSubscribe={(email) => console.log("Subscribed:", email)}
    />
  )
}`,
  },
  {
    slug: "prompt-version-history",
    title: "Prompt Version History",
    category: "Agent",
    drop: "10",
    tagline: "Prompt revision switcher with automatic line diffing, author metadata, and one-click rollback.",
    why: "System prompts change continuously in production, yet most teams inspect diffs in raw git logs with no way to restore an earlier revision from inside their eval console. Putting version selection, LCS diffing, and rollback in one surface treats prompts like real production config.",
    interaction:
      "Select any revision in the spring tablist to compute an inline LCS line diff against its parent revision, view author, timestamp, and line-count deltas, and restore any prior version with a blur-to-focus confirmation badge.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI prompt management component",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian well, hairline rim & blur-swap aesthetic inspired by"},
    ],
    props: [
      { name: "versions", type: "PromptVersion[]", desc: "Ordered array of { id, version, author, timestamp, summary?, prompt }." },
      { name: "liveId", type: "string", desc: "Controlled ID of the active production revision." },
      { name: "onRollback", type: "(version: PromptVersion) => void | Promise<void>", desc: "Callback triggered when rolling back to a prior version." },
    ],
    usage: `import { PromptVersionHistory } from "@/components/ui/prompt-version-history"

export function PromptAudit() {
  return (
    <PromptVersionHistory
      versions={[
        { id: "v3", version: "v1.4", author: "Maya", timestamp: "12m ago", summary: "Tighten JSON guardrails", prompt: "Always return valid JSON.\\nVerify tool schema before replying." },
        { id: "v2", version: "v1.3", author: "Devon", timestamp: "2h ago", summary: "Cite tools inline", prompt: "Always return valid JSON.\\nInclude source IDs when available." },
      ]}
    />
  )
}`,
  },
  {
    slug: "data-grid",
    title: "Data Grid",
    category: "Interaction",
    drop: "10",
    tagline: "Virtualized large-dataset table with row grouping, pivot summary matrix, column resize, and CSV export.",
    why: "Large datasets quickly lock up the DOM when rendered inside naive tables, forcing teams onto heavy commercial grids just for virtualization, grouping, and CSV exports. A self-contained windowing grid delivers thousands of smooth rows without external table runtime bloat.",
    interaction:
      "Windows only visible rows inside a fixed viewport height while supporting pointer-drag column resizing, tri-state sorting, collapsible virtualized row groups, an instant pivot aggregation table, and RFC-4180 CSV download.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI virtualized grid component",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian toolbar, segmented pill & hairline rim aesthetic inspired by"},
    ],
    props: [
      { name: "rows", type: "T[]", desc: "Array of flat record objects to virtualize, group, pivot, and export." },
      { name: "columns", type: "DataGridColumn<T>[]", desc: "Column definitions ({ key, label, width?, align?, sortable? })." },
      { name: "groupBy", type: "keyof T & string", desc: "Enables collapsible row grouping and pivot rows." },
      { name: "pivotBy", type: "keyof T & string", desc: "Enables cross-tab pivot mode paired with groupBy." },
      { name: "metricKey", type: "keyof T & string", desc: "Optional numeric field summed inside pivot cells (defaults to row count)." },
      { name: "height", type: "number", def: "160", desc: "Viewport height in pixels for the virtualized scroll body." },
      { name: "onExport", type: "(csv: string) => void", desc: "Optional callback receiving the generated CSV string on export." },
    ],
    usage: `import { DataGrid } from "@/components/ui/data-grid"

export function UsageTable({ rows }: { rows: { id: string; region: string; tier: string; calls: number }[] }) {
  return (
    <DataGrid
      rows={rows}
      groupBy="region"
      pivotBy="tier"
      metricKey="calls"
      columns={[
        { key: "id", label: "Run", width: 92 },
        { key: "region", label: "Region", width: 120 },
        { key: "tier", label: "Tier", width: 96 },
        { key: "calls", label: "Calls", width: 88, align: "right" },
      ]}
    />
  )
}`,
  },
  {
    slug: "button",
    title: "Button",
    category: "Interaction",
    drop: "11",
    tagline: "Core click target with five variants, four sizes, 2D cursor spotlight, click waves, and loading/success morphing.",
    why: "Buttons are table stakes in every UI library, so they have to win on motion rather than mere existence. Adding 2D cursor spotlight tracking, click-origin gloss waves, icon spring physics, ResizeObserver width gliding, and loading-to-checkmark morphs makes every everyday click feel crafted.",
    interaction:
      "Tracks pointer (X, Y) inside each button with bounceless springs, emits radial click pulses from pointer coordinates, nudges leading/trailing icon slots dynamically on hover, and blur-swaps between idle, spinning loading, and SVG-drawn checkmark success states.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI core click target built to win on motion",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian rim hierarchy & blur-swap label transitions inspired by"},
    ],
    props: [
      { name: "variant", type: '"primary" | "secondary" | "outline" | "ghost" | "destructive"', def: '"primary"', desc: "Surface hierarchy and visual emphasis treatment." },
      { name: "size", type: '"sm" | "md" | "lg" | "icon"', def: '"md"', desc: "Height preset (32px, 38px, 44px) or square 38x38px icon button." },
      { name: "leftIcon", type: "ReactNode", desc: "Leading icon slot with hover micro-pop motion." },
      { name: "rightIcon", type: "ReactNode", desc: "Trailing icon slot with spring forward hover nudge." },
      { name: "loading", type: "boolean", def: "false", desc: "Disables clicks and morphs smoothly into an inline spinner state." },
      { name: "loadingLabel", type: "ReactNode", desc: "Optional label shown beside the spinner while loading." },
      { name: "success", type: "boolean", def: "false", desc: "Morphs smoothly into an animated SVG drawn checkmark state." },
      { name: "successLabel", type: "ReactNode", desc: "Optional label shown beside the checkmark when success=true." },
      { name: "fullWidth", type: "boolean", def: "false", desc: "Stretches the button to 100% of its parent width." },
      { name: "disabled", type: "boolean", def: "false", desc: "Locks pointer interaction and lowers surface opacity." },
    ],
    usage: `import { Button } from "@/components/ui/button"

export function ToolbarActions() {
  return (
    <div style={{ display: "flex", gap: 10 }}>
      <Button variant="primary">Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="outline" size="sm">Cancel</Button>
    </div>
  )
}`,
  },
  {
    slug: "date-range-picker",
    title: "Date Range Picker",
    category: "Interaction",
    drop: "12",
    tagline: "Single-month date picker and dual-calendar range selector with presets and comparison periods.",
    why: "Forms often need a compact single-month date picker while analytics filters need side-by-side dual calendars, window presets, and prior-period comparison. Supporting both modes cleanly behind one component lets teams pick either option without two libraries.",
    interaction:
      "Switch between variant=\"single\" (compact single-month calendar supporting both single Date picking and Range selection via a built-in toggle) and variant=\"dual\" (two consecutive months, quick-preset rail, hover range preview, and Compare toggle with prior-period highlights).",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI enterprise dashboard range & single date picker",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian surface layering & segmented rail aesthetic inspired by"},
    ],
    props: [
      { name: "variant", type: '"dual" | "single"', def: '"dual"', desc: "Two-month range picker or compact single-month picker." },
      { name: "selection", type: '"range" | "single"', desc: "Lock clicks to single date or start–end range (when omitted on single, users can toggle Date | Range)." },
      { name: "defaultSelection", type: '"single" | "range"', def: '"single"', desc: "Initial mode when variant=\"single\" is uncontrolled." },
      { name: "date", type: "string", desc: "Controlled single date in YYYY-MM-DD format (selection=\"single\")." },
      { name: "value", type: "DateRangeValue", desc: "Controlled { start, end } range in YYYY-MM-DD format (selection=\"range\")." },
      { name: "defaultValue", type: "DateRangeValue", desc: "Initial date range when uncontrolled." },
      { name: "mode", type: '"inline" | "popover"', def: '"inline"', desc: "Render calendar inline or inside an expandable dropdown trigger." },
      { name: "compare", type: "boolean", desc: "Controlled state for showing the prior comparison period." },
      { name: "presets", type: "DateRangePreset[]", desc: "Array of quick-select { id, label, days } window presets." },
      { name: "onChange", type: "(range: DateRangeValue) => void", desc: "Called when a start/end range or preset is selected." },
    ],
    usage: `import { DateRangePicker } from "@/components/ui/date-range-picker"

export function DatePickers() {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "start" }}>
      <DateRangePicker variant="single" onDateChange={(iso) => console.log("date:", iso)} />
      <DateRangePicker variant="dual" onChange={(range) => console.log("range:", range)} />
    </div>
  )
}`,
  },
  {
    slug: "tree-view",
    title: "Tree View",
    category: "Interaction",
    drop: "12",
    tagline: "Hierarchical tree with drag-and-drop reorder, async lazy loading, and multi-select checkboxes.",
    why: "File browsers and permission editors need nested reorderable hierarchies, lazy branch fetching, and multi-selection without pulling in heavy commercial tree runtimes.",
    interaction:
      "Supports dragging items before, inside, or after any sibling/folder with live drop indicators, async onLoadChildren branch expansion with an inline orbital spinner, SVG-drawn multi-select checkboxes, and spring height disclosure.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI hierarchical tree & permission editor",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian well & spring height disclosure aesthetic inspired by"},
    ],
    props: [
      { name: "nodes", type: "TreeNode[]", desc: "Nested array of { id, label, meta?, lazy?, children? } nodes." },
      { name: "defaultExpandedIds", type: "string[]", desc: "Initial expanded branch IDs." },
      { name: "selectedIds", type: "string[]", desc: "Controlled multi-selected node IDs." },
      { name: "onSelectionChange", type: "(ids: string[]) => void", desc: "Called when selected checkboxes change." },
      { name: "onNodesChange", type: "(nodes: TreeNode[]) => void", desc: "Called after drag-and-drop reorder or lazy child insertion." },
      { name: "onLoadChildren", type: "(node: TreeNode) => Promise<TreeNode[]>", desc: "Async loader called on expanding a node with lazy=true." },
    ],
    usage: `import { TreeView } from "@/components/ui/tree-view"

export function PermissionTree() {
  return (
    <TreeView
      defaultExpandedIds={["org"]}
      nodes={[
        { id: "org", label: "Workspace", children: [{ id: "billing", label: "Billing", meta: "Admin" }] },
      ]}
    />
  )
}`,
  },
  {
    slug: "combobox",
    title: "Combobox",
    category: "Interaction",
    drop: "13",
    tagline: "Searchable typeahead select with async loading, multi-select chips, and full keyboard navigation.",
    why: "Typeahead selects with async search, multi-select pill tags, and clean Arrow/Enter/Backspace keyboard navigation are notoriously fiddly to assemble reliably from scratch.",
    interaction:
      "Filters locally or via debounced async onSearch queries with an orbital loading indicator, slides an active highlight bar across rows with TRACK spring physics, and supports multi-select chips with blur-scale transitions.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI searchable combobox primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian chip surface & sliding row tracker aesthetic inspired by"},
    ],
    props: [
      { name: "options", type: "ComboboxOption[]", desc: "Array of { value, label, hint? } selectable items." },
      { name: "multiple", type: "boolean", def: "false", desc: "Enable multi-select mode with dismissible pill chips." },
      { name: "onSearch", type: "(query: string) => Promise<ComboboxOption[]>", desc: "Optional async search loader debounced per keystroke." },
      { name: "inline", type: "boolean", def: "false", desc: "Render the listbox inline below the input rather than floating." },
      { name: "defaultOpen", type: "boolean", def: "false", desc: "Start with the dropdown list expanded." },
      { name: "onChange", type: "(value: string | string[]) => void", desc: "Called whenever selection changes." },
    ],
    usage: `import { Combobox } from "@/components/ui/combobox"

export function ModelSelect() {
  return (
    <Combobox
      multiple
      defaultValue={["claude-sonnet"]}
      options={[
        { value: "claude-sonnet", label: "Claude Sonnet", hint: "Balanced" },
        { value: "gpt-4.1", label: "GPT-4.1", hint: "Reasoning" },
      ]}
    />
  )
}`,
  },
  {
    slug: "command-palette",
    title: "Command Palette",
    category: "Interaction",
    drop: "13",
    tagline: "Cmd-K search over actions, pages, and records with grouped results and keyboard navigation.",
    why: "Modern SaaS apps expect instant Cmd-K command access across actions, pages, and records, yet teams constantly re-implement grouped search filters and keyboard focus loops.",
    interaction:
      "Supports both inline embedded palettes and global Cmd/Ctrl+K modal overlays, dynamically groups matching results, glides a highlight backdrop on ArrowUp/ArrowDown/hover, and echoes executed actions inline.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI Cmd-K command palette primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian modal depth & gliding row tracker aesthetic inspired by"},
    ],
    props: [
      { name: "items", type: "CommandItem[]", desc: "Array of { id, label, group, shortcut?, hint?, onSelect? } entries." },
      { name: "mode", type: '"inline" | "modal"', def: '"inline"', desc: "Render embedded inline or inside a global Cmd+K backdrop overlay." },
      { name: "bindShortcut", type: "boolean", def: "true", desc: "Bind global Cmd+K / Ctrl+K shortcut when mode=\"modal\"." },
      { name: "onAction", type: "(item: CommandItem) => void", desc: "Callback triggered when an item is clicked or activated via Enter." },
    ],
    usage: `import { CommandPalette } from "@/components/ui/command-palette"

export function QuickCommands() {
  return (
    <CommandPalette
      mode="inline"
      items={[
        { id: "new", label: "Create API token", group: "Actions", shortcut: "⌘T" },
        { id: "docs", label: "Components Index", group: "Pages", shortcut: "G C" },
      ]}
    />
  )
}`,
  },
  {
    slug: "file-upload-dropzone",
    title: "File Upload Dropzone",
    category: "Interaction",
    drop: "13",
    tagline: "Drag-and-drop file uploader with per-file progress bars, type/size validation, and instant retry.",
    why: "File dropzones are almost always hand-rolled poorly — dropping files silently, skipping validation feedback, or lacking per-file progress and error recovery.",
    interaction:
      "Validates accepted extensions and max byte sizes with horizontal error shake feedback, streams per-file upload progress bars via custom async uploader or built-in simulation, draws completion checkmarks, and lets users retry failed files.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI file upload & retry queue primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian well, hairline rim & shake validation aesthetic inspired by"},
    ],
    props: [
      { name: "accept", type: "string[]", def: '[".png", ".jpg", ".pdf", ".json"]', desc: "Allowed extensions or MIME prefixes." },
      { name: "maxSizeBytes", type: "number", def: "5242880", desc: "Per-file byte limit enforced before enqueueing." },
      { name: "initialFiles", type: "UploadFileItem[]", desc: "Optional pre-populated file progress rows." },
      { name: "onUpload", type: "(file: File, onProgress: (pct: number) => void) => Promise<void>", desc: "Custom async uploader callback driving live progress." },
    ],
    usage: `import { FileUploadDropzone } from "@/components/ui/file-upload-dropzone"

export function AssetUploader() {
  return <FileUploadDropzone accept={[".png", ".pdf"]} maxSizeBytes={5 * 1024 * 1024} />
}`,
  },
  {
    slug: "form-wizard",
    title: "Form Wizard",
    category: "Interaction",
    drop: "13",
    tagline: "Multi-step onboarding and checkout wizard with per-step validation, draft persistence, and back navigation.",
    why: "Multi-step onboarding and checkout flows break quickly when back navigation loses state or partial drafts disappear on reload.",
    interaction:
      "Tracks step completion across an animated progress bar, shakes invalid fields with inline messages on Continue, persists field values and current step safely post-mount via localStorage, and transitions panes directionally with blur-to-focus motion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI persistent multi-step form wizard",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian shell & directional blur-swap pane aesthetic inspired by"},
    ],
    props: [
      { name: "steps", type: "WizardStep[]", desc: "Ordered array of { id, title, description?, fields? } step objects." },
      { name: "storageKey", type: "string", desc: "Optional localStorage key for saving and restoring in-progress drafts." },
      { name: "initialValues", type: "Record<string, string>", desc: "Optional seed values keyed by field name." },
      { name: "onComplete", type: "(values: Record<string, string>) => void", desc: "Fired when the final step passes validation." },
    ],
    usage: `import { FormWizard } from "@/components/ui/form-wizard"

export function OnboardingFlow() {
  return (
    <FormWizard
      storageKey="garnet-onboarding-draft"
      steps={[
        { id: "org", title: "Workspace", fields: [{ name: "org", label: "Name", required: true }] },
        { id: "owner", title: "Owner", fields: [{ name: "email", label: "Work email", type: "email", required: true }] },
      ]}
    />
  )
}`,
  },
  {
    slug: "pricing-table",
    title: "Pricing Table",
    category: "Marketing",
    drop: "14",
    tagline: "Tiered SaaS pricing cards with animated monthly/yearly toggle, highlighted tier, and feature checklists.",
    why: "Every SaaS product needs tiered pricing with billing interval discounts and a highlighted recommended plan — almost always gated inside paid template suites.",
    interaction:
      "Switches Monthly and Yearly pricing smoothly via a TRACK spring segmented toggle, morphs dollar figures using blur-to-focus vertical transitions, highlights the featured tier with accent hairline depth, and tracks CTA selection.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI tiered pricing table block",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card layering & blur-swap price transition aesthetic inspired by"},
    ],
    props: [
      { name: "tiers", type: "PricingTier[]", desc: "Array of { id, name, monthlyPrice, yearlyPrice, badge?, highlighted?, features }." },
      { name: "defaultBilling", type: '"monthly" | "yearly"', def: '"yearly"', desc: "Initial selected billing interval." },
      { name: "yearlyDiscountLabel", type: "string", def: '"-20%"', desc: "Optional discount pill shown inside the Yearly tab." },
      { name: "onSelectTier", type: "(tier: PricingTier, billing: string) => void", desc: "Triggered when a tier CTA button is clicked." },
    ],
    usage: `import { PricingTable } from "@/components/ui/pricing-table"

export function Plans() {
  return (
    <PricingTable
      tiers={[
        { id: "pro", name: "Pro", monthlyPrice: 29, yearlyPrice: 24, badge: "Popular", highlighted: true, features: ["Unlimited tokens", "Audit exports"] },
        { id: "team", name: "Team", monthlyPrice: 79, yearlyPrice: 64, features: ["SSO & SAML", "Priority support"] },
      ]}
    />
  )
}`,
  },
  {
    slug: "hero-sections",
    title: "Hero Sections",
    category: "Marketing",
    drop: "14",
    tagline: "Composed centered and split SaaS hero layouts with staggered blur-rise entrance and peer-push CTAs.",
    why: "Hero sections are the first thing every site builds and the core of paid template packs — pairing sequential blur-rise reveals with coordinated CTA peer-push physics sets the quality bar immediately.",
    interaction:
      "Staggers eyebrow, headline, subtitle, and action buttons on HERO_SPRING blur-to-focus curves while pushing adjacent CTA buttons slightly outward on hover; supports centered or split telemetry card layouts.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI composed marketing hero block",
      {"label":"Rare UI","href":"https://rareui.com","note":"Staggered HeroIntro blur-rise & coordinated CTA peer-push inspired by"},
    ],
    props: [
      { name: "variant", type: '"centered" | "split"', def: '"centered"', desc: "Centered editorial hero or split hero with right telemetry card." },
      { name: "eyebrow", type: "string", def: '"New release"', desc: "Top capsule eyebrow label with live accent dot." },
      { name: "title", type: "string", desc: "Primary display headline." },
      { name: "subtitle", type: "string", desc: "Supporting positioning paragraph below headline." },
      { name: "primaryLabel", type: "string", def: '"Get started"', desc: "Primary CTA button text." },
      { name: "secondaryLabel", type: "string", def: '"Documentation"', desc: "Secondary CTA button text." },
    ],
    usage: `import { HeroSections } from "@/components/ui/hero-sections"

export function LandingHero() {
  return (
    <HeroSections
      variant="split"
      eyebrow="Garnet Cloud"
      title="Ship trustworthy AI faster"
      subtitle="Zero-primitive UI components with built-in governance and telemetry."
    />
  )
}`,
  },
  {
    slug: "cost-usage-dashboard",
    title: "Cost and Usage Dashboard",
    category: "Governance",
    drop: "14",
    tagline: "FinOps AI spend breakdown by team, model, and user across 7d/30d windows with budget threshold alerts.",
    why: "AI and cloud token spend has become a scrutinized board-level metric, yet FinOps cost breakdowns with threshold markers and period toggles only exist in heavy paid templates.",
    interaction:
      "Filters spend cleanly across Team, Model, and User dimensions and 7d/30d windows with animated breakdown bars, live total spend transitions, and automatic Amber/Critical alerts when spending passes budget thresholds.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI FinOps cost & budget governance widget",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card depth, sliding pills & blur-swap metric aesthetic inspired by"},
    ],
    props: [
      { name: "items", type: "CostBreakdownItem[]", desc: "Array of { id, label, dimension: 'team'|'model'|'user', spend7d, spend30d, calls? }." },
      { name: "budget7d", type: "number", def: "650", desc: "7-day USD budget cap used for alert calculation." },
      { name: "budget30d", type: "number", def: "2000", desc: "30-day USD budget cap used for alert calculation." },
      { name: "alertThresholdPct", type: "number", def: "80", desc: "Percentage threshold displaying the budget marker and warning badge." },
    ],
    usage: `import { CostUsageDashboard } from "@/components/ui/cost-usage-dashboard"

export function SpendPanel() {
  return (
    <CostUsageDashboard
      items={[
        { id: "eng", label: "Core Agents", dimension: "team", spend7d: 310, spend30d: 1180, calls: 48200 },
        { id: "ops", label: "Support Bot", dimension: "team", spend7d: 190, spend30d: 640, calls: 21400 },
      ]}
    />
  )
}`,
  },
  {
    slug: "quota-rate-limit",
    title: "Quota and Rate Limit Indicator",
    category: "Governance",
    drop: "14",
    tagline: "Live remaining API quota meter, window reset countdown timer, and graceful fallback degradation banner.",
    why: "Shared API keys hit rate limits constantly, and users need live visibility into remaining capacity, exact reset countdowns, and confirmation when fallback models take over.",
    interaction:
      "Animates remaining request counts and capsule meter widths smoothly across healthy, low-quota warning, and 0-remaining degraded states with a client-safe live countdown timer and interactive burst/reset testing.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI quota & graceful degradation indicator",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian capsule surface, status dot & blur-swap number aesthetic inspired by"},
    ],
    props: [
      { name: "limit", type: "number", def: "100", desc: "Total request allowance per rate-limit window." },
      { name: "defaultRemaining", type: "number", def: "28", desc: "Initial remaining request count when uncontrolled." },
      { name: "remaining", type: "number", desc: "Controlled remaining request count." },
      { name: "resetSeconds", type: "number", def: "45", desc: "Seconds remaining until window resets." },
      { name: "scopeLabel", type: "string", def: '"prod-shared-key"', desc: "Identifier shown in the indicator header." },
      { name: "fallbackRoute", type: "string", def: '"Cached + Mini model"', desc: "Route named inside the graceful degradation banner at 0 quota." },
    ],
    usage: `import { QuotaRateLimit } from "@/components/ui/quota-rate-limit"

export function ApiQuota() {
  return <QuotaRateLimit limit={100} resetSeconds={45} scopeLabel="prod-shared-key" />
}`,
  },
  {
    slug: "retry-backoff-banner",
    title: "Retry with Backoff Banner",
    category: "AI Kit",
    drop: "15",
    tagline: "Exponential backoff retry banner showing attempt count, live SVG countdown ring, and manual cancel.",
    why: "Silent retries look like a frozen app. Exposing attempt numbers, backoff countdown timers, and an immediate Retry now / Cancel escape hatch turns transient 429s into transparent recovery.",
    interaction:
      "Counts down visually around an SVG ring toward the next backoff attempt, updates attempt counters smoothly with blur-to-focus text swaps, and lets users trigger an immediate retry or cancel manually.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI streaming recovery banner",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card surface & blur-swap status aesthetic inspired by"},
    ],
    props: [
      { name: "attempt", type: "number", def: "2", desc: "Starting retry attempt index." },
      { name: "maxAttempts", type: "number", def: "4", desc: "Maximum retry attempts before restoring/completing." },
      { name: "delaySeconds", type: "number", def: "4", desc: "Base countdown interval before the next automatic retry." },
      { name: "reason", type: "string", desc: "Short status description explaining why the retry started." },
    ],
    usage: `import { RetryBackoffBanner } from "@/components/ui/retry-backoff-banner"

export function StreamRecovery() {
  return <RetryBackoffBanner attempt={2} maxAttempts={4} delaySeconds={4} />
}`,
  },
  {
    slug: "chat-autoscroll",
    title: "Chat Autoscroll",
    category: "AI Kit",
    drop: "15",
    tagline: "Sticky streaming feed that releases cleanly on manual scroll up and offers a Jump to latest pill.",
    why: "Fighting the user's scrollbar during long streaming outputs makes messages unreadable; tracking bottom proximity releases sticky scrolling automatically until they click Jump to latest.",
    interaction:
      "Pins scroll to the bottom whenever new chunks stream while grounded, immediately yields control on upward scroll, tracks unread updates, and animates a spring Jump to latest button into view.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI sticky chat viewport primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian feed container & spring pill arrival aesthetic inspired by"},
    ],
    props: [
      { name: "messages", type: "ChatMessageItem[]", desc: "Array of { id, role: 'user'|'assistant', text } messages." },
      { name: "height", type: "number", def: "154", desc: "Scrollable feed height in pixels." },
      { name: "streaming", type: "boolean", def: "false", desc: "Indicates live incoming token activity in the header status." },
    ],
    usage: `import { ChatAutoscroll } from "@/components/ui/chat-autoscroll"

export function StreamTranscript({ messages }: { messages: { id: string; role: "user" | "assistant"; text: string }[] }) {
  return <ChatAutoscroll messages={messages} streaming />
}`,
  },
  {
    slug: "slash-command",
    title: "Slash Command Palette",
    category: "AI Kit",
    drop: "15",
    tagline: "Discoverable /command popup menu embedded cleanly inside a chat prompt composer.",
    why: "Power users rely on /summarize, /cite, or /diff shortcuts right inside their chat composer instead of hunting separate toolbars.",
    interaction:
      "Detects trailing /command queries at the cursor, reveals matching slash actions with TRACK sliding row highlights and Arrow/Tab/Enter selection, inserts command templates inline, and confirms submission.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI composer slash-command menu",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian floating menu & gliding highlight aesthetic inspired by"},
    ],
    props: [
      { name: "commands", type: "SlashCommandOption[]", desc: "Array of { command, label, description, template? } options." },
      { name: "initialValue", type: "string", def: '"/"', desc: "Seed input text shown on mount." },
      { name: "onSubmit", type: "(text: string, command?: SlashCommandOption) => void", desc: "Fired when submitting the prompt composer." },
    ],
    usage: `import { SlashCommand } from "@/components/ui/slash-command"

export function Composer() {
  return (
    <SlashCommand
      commands={[
        { command: "summarize", label: "Summarize", description: "Condense active thread" },
        { command: "cite", label: "Cite sources", description: "Attach verified references" },
      ]}
    />
  )
}`,
  },
  {
    slug: "session-handoff",
    title: "Session Handoff Card",
    category: "Agent",
    drop: "15",
    tagline: "Human-agent escalation card carrying conversation context, stated reason, queue ETA, and transfer state.",
    why: "Production support bots always need clean escalation to human specialists without losing conversation state or forcing customers to re-explain their issue.",
    interaction:
      "Displays the escalation reason, carried context pills, toggleable bundle details, and an Escalate session trigger that transitions into an SVG-checked agent assignment pill.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI support escalation primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian card surface & blur-swap transfer badge aesthetic inspired by"},
    ],
    props: [
      { name: "reason", type: "string", desc: "Human-readable explanation for why the bot escalated the session." },
      { name: "contextSummary", type: "string[]", desc: "Short pills summarizing carried session metadata." },
      { name: "targetTeam", type: "string", def: '"Tier-2 Support"', desc: "Receiving human queue name." },
      { name: "assigneeName", type: "string", def: '"Maya Chen"', desc: "Specialist name displayed once transferred." },
    ],
    usage: `import { SessionHandoff } from "@/components/ui/session-handoff"

export function SupportEscalation() {
  return (
    <SessionHandoff
      reason="Customer requested contractual SLA exception beyond automated policy."
      contextSummary={["Enterprise", "4 turns", "Ticket #4921"]}
    />
  )
}`,
  },
  {
    slug: "confidence-indicator",
    title: "Confidence Indicator",
    category: "AI Kit",
    drop: "15",
    tagline: "Epistemic uncertainty signal pairing numeric confidence bars with a collapsible scoring basis drawer.",
    why: "Fluent language models make uncertain guesses sound authoritative; surfacing the confidence band and concrete basis factors helps reviewers judge when to verify.",
    interaction:
      "Color-codes signal pips cleanly across high, medium, and low bands while letting users expand or collapse the underlying evidence factors on demand.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI epistemic certainty indicator",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian disclosure & tonal badge craft inspired by"},
    ],
    props: [
      { name: "score", type: "number", desc: "Numeric confidence score between 0 and 100." },
      { name: "summary", type: "string", desc: "Optional custom certainty headline." },
      { name: "factors", type: "ConfidenceFactor[]", desc: "Array of { label, status: 'good'|'warn'|'weak' } basis items." },
      { name: "defaultExpanded", type: "boolean", def: "false", desc: "Start with the basis panel open." },
    ],
    usage: `import { ConfidenceIndicator } from "@/components/ui/confidence-indicator"

export function AnswerCertainty() {
  return (
    <ConfidenceIndicator
      score={82}
      factors={[
        { label: "Backed by 3 primary filings", status: "good" },
        { label: "Q4 guidance extrapolated", status: "warn" },
      ]}
    />
  )
}`,
  },
  {
    slug: "streaming-file-drop",
    title: "Streaming File Drop",
    category: "AI Kit",
    drop: "15",
    tagline: "Chat attachment dropzone displaying real-time Uploading, Indexing, Analyzing, and Ready token states.",
    why: "Enterprise AI document workflows don't end when bytes hit S3 — users need live feedback while attachments upload, chunk, and enter model context.",
    interaction:
      "Progresses attached files through four streaming analysis stages with blur-swapped status captions, smooth progress bars, and final Ready token-count indicators.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI streaming document analyzer uploader",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian attachment well & blur-swap stage badge aesthetic inspired by"},
    ],
    props: [
      { name: "initialAttachments", type: "StreamingAttachment[]", desc: "Optional seeded attachment rows with stage metadata." },
      { name: "accept", type: "string[]", def: '[".pdf", ".md", ".csv", ".txt"]', desc: "Allowed file extensions for drag-and-drop." },
    ],
    usage: `import { StreamingFileDrop } from "@/components/ui/streaming-file-drop"

export function ContextDrop() {
  return <StreamingFileDrop accept={[".pdf", ".md", ".csv"]} />
}`,
  },
  {
    slug: "model-comparison-split",
    title: "Model Comparison Split",
    category: "Agent",
    drop: "16",
    tagline: "Evaluate one prompt across multiple models side by side with latency, token, and cost telemetry.",
    why: "Model selection and procurement decisions require honest side-by-side output quality alongside exact latency and per-call cost — without building custom eval split panes from scratch.",
    interaction:
      "Renders parallel output panes under one shared prompt bar, highlights fastest latency and lowest cost badges automatically, supports Pick winner selection, and offers Re-run transitions.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI side-by-side model comparison widget",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian pane elevation & blur-swap output refresh inspired by"},
    ],
    props: [
      { name: "prompt", type: "string", desc: "Shared prompt evaluated across the comparison panes." },
      { name: "panes", type: "ModelComparisonPane[]", desc: "Array of { id, model, provider?, latencyMs, costUsd, tokens?, output }." },
      { name: "defaultWinnerId", type: "string", desc: "Optional pre-selected winning pane ID." },
      { name: "onPickWinner", type: "(pane: ModelComparisonPane) => void", desc: "Called when a reviewer marks a winning model." },
    ],
    usage: `import { ModelComparisonSplit } from "@/components/ui/model-comparison-split"

export function EvalSplit() {
  return (
    <ModelComparisonSplit
      prompt="Summarize SLA penalties in one sentence."
      panes={[
        { id: "sonnet", model: "Claude Sonnet", latencyMs: 410, costUsd: 0.0024, output: "Credits 10% below 99.9% uptime." },
        { id: "flash", model: "Gemini Flash", latencyMs: 185, costUsd: 0.0005, output: "Automatic 10% invoice credit under 99.9% SLA." },
      ]}
    />
  )
}`,
  },
  {
    slug: "rag-source-inspector",
    title: "RAG Source Inspector",
    category: "AI Kit",
    drop: "16",
    tagline: "Traceable RAG panel inspecting retrieved documents, relevance scores, chunk excerpts, and source links.",
    why: "Nobody trusts a retrieved answer they cannot trace back to the exact chunk text, similarity score, and canonical document link.",
    interaction:
      "Glides a TRACK spring selector across retrieved documents ranked by relevance score, swaps chunk previews and metadata with blur-to-focus motion, and animates a diagonal arrow on the source link.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI retrieval traceability inspector",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian rail selector & hover-arrow craft inspired by"},
    ],
    props: [
      { name: "documents", type: "RagDocument[]", desc: "Array of { id, title, sourceLabel, href, score, chunkId, excerpt } items." },
      { name: "defaultActiveId", type: "string", desc: "Initial inspected document ID." },
    ],
    usage: `import { RagSourceInspector } from "@/components/ui/rag-source-inspector"

export function RetrievalTrace() {
  return (
    <RagSourceInspector
      documents={[
        { id: "d1", title: "SOC2 Retention", sourceLabel: "docs/security.md", href: "https://example.com", score: 0.94, chunkId: "chunk #14", excerpt: "Audit logs are retained for 365 days." },
      ]}
    />
  )
}`,
  },
  {
    slug: "faq-accordion",
    title: "FAQ Accordion",
    category: "Marketing",
    drop: "17",
    tagline: "Grouped FAQ disclosure with live search filtering, category tabs, and spring height reveals.",
    why: "Landing pages stall when buyers have to hunt through unsearchable help walls — instant filtering and grouped disclosures surface answers in one click.",
    interaction:
      "Glides a TRACK spring pill across FAQ category filters, narrows matching questions as you type, and unfolds answers with spring height and optical blur-to-focus motion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI marketing disclosure component",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian accordion well & category pill glide inspired by"},
    ],
    props: [
      { name: "items", type: "FaqItem[]", desc: "Array of { id, group, question, answer } entries." },
      { name: "defaultOpenId", type: "string | null", desc: "Initially expanded item ID." },
      { name: "allowMultiple", type: "boolean", def: "false", desc: "Allow multiple answers open simultaneously." },
      { name: "searchPlaceholder", type: "string", def: '"Search questions…"', desc: "Placeholder text inside the filter input." },
    ],
    usage: `import { FaqAccordion } from "@/components/ui/faq-accordion"

export function HelpSection() {
  return (
    <FaqAccordion
      items={[
        { id: "f1", group: "Billing", question: "Can we switch annual plans?", answer: "Yes, prorated credits apply automatically." },
      ]}
    />
  )
}`,
  },
  {
    slug: "consent-cookie-manager",
    title: "Consent / Cookie Manager",
    category: "Governance",
    drop: "17",
    tagline: "Granular cookie consent preferences with local persistence and timestamped policy audit trail.",
    why: "EU and enterprise deployments require more than a dismiss banner — teams need per-category consent persistence and an inspectable audit receipt.",
    interaction:
      "Switches smoothly between granular category toggles and a live Audit log via a TRACK pill, animates switch thumbs on springs, and stamps receipt entries upon saving.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI GDPR consent & audit receipt surface",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile switch row & segmented view switcher aesthetic inspired by"},
    ],
    props: [
      { name: "categories", type: "ConsentCategory[]", desc: "Consent categories with required and defaultEnabled flags." },
      { name: "policyVersion", type: "string", def: '"v2.4"', desc: "Policy revision tag stamped into each audit record." },
      { name: "storageKey", type: "string", desc: "Optional localStorage key for persisting preferences and audit log." },
      { name: "onSave", type: "(consent, entry) => void", desc: "Callback triggered with updated map and audit receipt." },
    ],
    usage: `import { ConsentCookieManager } from "@/components/ui/consent-cookie-manager"

export function PrivacyCenter() {
  return (
    <ConsentCookieManager
      categories={[
        { id: "necessary", label: "Strictly Necessary", description: "Session security & auth", required: true },
        { id: "analytics", label: "Analytics", description: "Aggregated usage telemetry", defaultEnabled: true },
      ]}
    />
  )
}`,
  },
  {
    slug: "conversation-branch-tree",
    title: "Conversation Branch Tree",
    category: "AI Kit",
    drop: "17",
    tagline: "Fork a conversation at any turn, trace tree lineage, and compare sibling branches side by side.",
    why: "Analysts and prompt engineers explore counterfactual paths rather than overwriting one linear thread.",
    interaction:
      "Connects child turns along visual tree rails with TRACK active selection, supports one-click Fork creation from any turn, and swaps Focus vs side-by-side Compare views.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI branched conversation explorer",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian split tree rail & blur-swap comparison cards inspired by"},
    ],
    props: [
      { name: "nodes", type: "ConversationBranchNode[]", desc: "Initial turn tree nodes with optional parentId references." },
      { name: "defaultActiveId", type: "string", desc: "Initially selected branch node ID." },
      { name: "onFork", type: "(created, parent) => void", desc: "Fired whenever the user forks a new child branch." },
    ],
    usage: `import { ConversationBranchTree } from "@/components/ui/conversation-branch-tree"

export function ThreadForks() {
  return (
    <ConversationBranchTree
      nodes={[
        { id: "root", label: "Root T1", turnLabel: "T1", strategy: "Baseline", tokens: 64, summary: "Initial Q4 forecast prompt." },
        { id: "br-a", parentId: "root", label: "Branch A", turnLabel: "T2.1", strategy: "Conservative", tokens: 82, summary: "Lower churn assumption." },
      ]}
    />
  )
}`,
  },
  {
    slug: "evaluation-scorecard",
    title: "Evaluation Scorecard",
    category: "Agent",
    drop: "17",
    tagline: "Rate outputs against weighted rubric criteria, compute live aggregates, and compare version deltas.",
    why: "AI engineering teams have to prove a prompt or model change improved quality over baseline rather than eyeballing examples.",
    interaction:
      "Lets reviewers adjust 1–5 ratings per criterion live, glides weighted score bars past baseline markers, and recomputes aggregate percentage and version delta in place.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI rubric evaluation scorecard",
      {"label":"Rare UI","href":"https://rareui.com","note":"Version switcher pills & telemetry badge hierarchy inspired by"},
    ],
    props: [
      { name: "criteria", type: "EvalCriterion[]", desc: "Rubric criteria with relative weights." },
      { name: "versions", type: "EvalVersionData[]", desc: "Candidate and baseline version maps of criterion scores." },
      { name: "defaultVersionId", type: "string", desc: "Initially selected version tab ID." },
      { name: "passThreshold", type: "number", def: "80", desc: "Minimum weighted aggregate percentage for Ship verdict." },
    ],
    usage: `import { EvaluationScorecard } from "@/components/ui/evaluation-scorecard"

export function RubricEval() {
  return (
    <EvaluationScorecard
      criteria={[
        { id: "ground", label: "Groundedness", weight: 40 },
        { id: "clarity", label: "Conciseness", weight: 30 },
      ]}
      versions={[
        { id: "v1", label: "v1.3", scores: { ground: 4, clarity: 3 } },
        { id: "v2", label: "v1.4", scores: { ground: 5, clarity: 4 } },
      ]}
    />
  )
}`,
  },
  {
    slug: "input-field",
    title: "Input Field",
    category: "Interaction",
    drop: "18",
    tagline: "Text input with floating label, prefix/suffix chips, validation path-draw, and error shake.",
    why: "Every form needs clear floating-label geometry, affix slots, and unmistakable validation feedback without pulling in heavy form primitives.",
    interaction:
      "Floats the label upward cleanly on focus or text entry, draws an SVG checkmark for valid states, shakes horizontally on errors, and blur-swaps status messages.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI form input primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed obsidian input well & ring halo inspired by"},
    ],
    props: [
      { name: "label", type: "string", desc: "Floating input label text." },
      { name: "prefix", type: "string", desc: "Optional leading monospace affix chip." },
      { name: "suffix", type: "string", desc: "Optional trailing monospace affix chip." },
      { name: "state", type: '"default" | "valid" | "error"', def: '"default"', desc: "Validation state driving border ring, check icon, and error shake." },
      { name: "errorText", type: "string", desc: "Displayed when state is error." },
    ],
    usage: `import { InputField } from "@/components/ui/input-field"

export function SlugField() {
  return <InputField label="Workspace slug" prefix="https://" suffix=".garnet.dev" state="valid" defaultValue="acme" />
}`,
  },
  {
    slug: "modal-dialog",
    title: "Modal / Dialog",
    category: "Interaction",
    drop: "18",
    tagline: "Accessible dialog overlay with focus trapping, body scroll lock, Escape dismiss, and POP spring.",
    why: "Confirmation and configuration overlays need keyboard focus trapping, scroll lock, and concentric motion instead of unstyled browser prompts.",
    interaction:
      "Enters with concentric POP scale and blur clarity, traps Tab cycling within the dialog panel, restores focus to the trigger on Escape or close, and optionally renders contained inside previews.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI accessible modal dialog",
      {"label":"Rare UI","href":"https://rareui.com","note":"Backdrop blur & obsidian elevation shell inspired by"},
    ],
    props: [
      { name: "title", type: "string", desc: "Dialog heading bound via aria-labelledby." },
      { name: "description", type: "string", desc: "Supporting explanation below the heading." },
      { name: "open", type: "boolean", desc: "Controlled open state." },
      { name: "contained", type: "boolean", def: "false", desc: "Contain backdrop inside parent container instead of fixed viewport." },
    ],
    usage: `import { ModalDialog } from "@/components/ui/modal-dialog"

export function DeployModal() {
  return <ModalDialog title="Promote build?" description="Routes 100% of production traffic to revision #42." />
}`,
  },
  {
    slug: "toast-stack",
    title: "Toast / Notification Stack",
    category: "Interaction",
    drop: "18",
    tagline: "Stacked notification queue with progressive depth layering, hover fan-out, and swipe-to-dismiss.",
    why: "Real apps emit bursts of async events — stacking and fanning keeps notifications legible without covering the workspace.",
    interaction:
      "Layers up to three visible cards in perspective depth, expands vertically on hover or toggle, and lets users drag cards horizontally to dismiss.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI stacked notification queue",
      {"label":"Rare UI","href":"https://rareui.com","note":"Depth card stacking & tone dots inspired by"},
    ],
    props: [
      { name: "items", type: "ToastItem[]", desc: "Queued toast records with tone and optional description." },
      { name: "onDismiss", type: "(id: string) => void", desc: "Triggered when swiped or closed." },
      { name: "maxVisible", type: "number", def: "3", desc: "Maximum stacked cards shown simultaneously." },
    ],
    usage: `import { ToastStack } from "@/components/ui/toast-stack"

export function Alerts() {
  return <ToastStack items={[{ id: "1", title: "Deployed", tone: "success" }]} />
}`,
  },
  {
    slug: "accordion",
    title: "Accordion",
    category: "Interaction",
    drop: "18",
    tagline: "Collapsible content sections with active accent rails, rotating chevrons, and spring height disclosure.",
    why: "Progressive disclosure keeps dense settings and documentation scannable without layout snaps.",
    interaction:
      "Toggles single or multiple panels with EASE_OUT height expansion, optical blur reveal, and a highlighted vertical accent indicator.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI accordion disclosure primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian row wells & left accent rail inspired by"},
    ],
    props: [
      { name: "items", type: "AccordionItemData[]", desc: "Sections with id, title, optional subtitle, and content." },
      { name: "multiple", type: "boolean", def: "false", desc: "Allow multiple sections open concurrently." },
    ],
    usage: `import { Accordion } from "@/components/ui/accordion"

export function SpecSections() {
  return <Accordion items={[{ id: "s1", title: "Architecture", content: "Self-contained TSX + CSS." }]} />
}`,
  },
  {
    slug: "dropdown-menu",
    title: "Dropdown Menu",
    category: "Interaction",
    drop: "18",
    tagline: "Nested action menu with arrow-key navigation, checkbox items, and keyboard shortcut badges.",
    why: "Toolbars and row actions outgrow flat selects — teams need nested submenus, checkable toggles, and discoverable shortcuts.",
    interaction:
      "Glides a TRACK hover highlight across rows, toggles checkbox items in place, expands nested submenus with ArrowRight or hover, and supports Escape navigation.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI nested dropdown menu",
      {"label":"Rare UI","href":"https://rareui.com","note":"Floating obsidian panel & keyboard shortcut pills inspired by"},
    ],
    props: [
      { name: "triggerLabel", type: "string", def: '"Actions"', desc: "Button label opening the menu." },
      { name: "items", type: "DropdownMenuItem[]", desc: "Menu actions, checkboxes, and nested submenu entries." },
      { name: "defaultOpen", type: "boolean", def: "false", desc: "Start open for inline previews." },
    ],
    usage: `import { DropdownMenu } from "@/components/ui/dropdown-menu"

export function RowActions() {
  return <DropdownMenu items={[{ id: "save", label: "Save draft", shortcut: "⌘S" }]} />
}`,
  },
  {
    slug: "switch-toggle",
    title: "Switch / Toggle",
    category: "Interaction",
    drop: "18",
    tagline: "Binary switch control with tactile spring thumb travel and built-in async loading spinner.",
    why: "Settings toggles often wait on API persistence — showing loading directly inside the thumb prevents double-toggles.",
    interaction:
      "Glides the thumb horizontally via spring layout motion, accents the track when enabled, and spins inside the thumb during loading state.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI switch primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile pill geometry & hairline well inspired by"},
    ],
    props: [
      { name: "label", type: "string", desc: "Setting label shown beside the switch." },
      { name: "checked", type: "boolean", desc: "Controlled checked state." },
      { name: "loading", type: "boolean", def: "false", desc: "Locks interaction and renders spinner in thumb." },
      { name: "size", type: '"sm" | "md"', def: '"md"', desc: "Control scale." },
    ],
    usage: `import { SwitchToggle } from "@/components/ui/switch-toggle"

export function SyncSwitch() {
  return <SwitchToggle label="Live telemetry" defaultChecked />
}`,
  },
  {
    slug: "slider-range",
    title: "Slider / Range",
    category: "Interaction",
    drop: "18",
    tagline: "Single and dual-handle range slider with step ticks, arrow-key nudging, and live drag tooltips.",
    why: "Filter drawers and threshold controls frequently need min–max range bounds with exact feedback during pointer dragging.",
    interaction:
      "Supports pointer-capture dragging on either handle or clicking anywhere along the track, pops up a live value tooltip during drag, and steps on Arrow keys.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI single & dual-handle range slider",
      {"label":"Rare UI","href":"https://rareui.com","note":"Tactile track & floating dark badge styling inspired by"},
    ],
    props: [
      { name: "mode", type: '"single" | "range"', def: '"range"', desc: "Switch between single thumb and min–max dual range." },
      { name: "min", type: "number", def: "0", desc: "Minimum slider value." },
      { name: "max", type: "number", def: "100", desc: "Maximum slider value." },
      { name: "step", type: "number", def: "5", desc: "Step increment." },
    ],
    usage: `import { SliderRange } from "@/components/ui/slider-range"

export function BudgetRange() {
  return <SliderRange label="Latency budget" defaultValue={[20, 75]} unit="ms" />
}`,
  },
  {
    slug: "stepper-progress",
    title: "Stepper / Progress",
    category: "Interaction",
    drop: "18",
    tagline: "Multi-step pipeline stepper with animated checkmarks, connector fills, and error-branch recovery.",
    why: "Real onboarding and deployment workflows fail mid-flight — users need clear error branches and one-click retry without restarting from zero.",
    interaction:
      "Draws checkmarks on completed steps, animates connector widths cleanly, and reveals an inline error-branch alert with a Retry action whenever a step fails.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI workflow stepper with error branches",
      {"label":"Rare UI","href":"https://rareui.com","note":"Node state rings & recessed alert bar inspired by"},
    ],
    props: [
      { name: "steps", type: "StepperStep[]", desc: "Ordered workflow steps with done, active, error, or pending status." },
      { name: "onRetryStep", type: "(stepId: string) => void", desc: "Called when clicking Retry on an error branch." },
    ],
    usage: `import { StepperProgress } from "@/components/ui/stepper-progress"

export function DeploySteps() {
  return <StepperProgress steps={[{ id: "1", label: "Build", status: "done" }, { id: "2", label: "Verify", status: "active" }]} />
}`,
  },
  {
    slug: "skeleton-loader",
    title: "Skeleton Loader",
    category: "Interaction",
    drop: "18",
    tagline: "Content-shaped loading placeholders with specular sweep shimmer and smooth reveal handoff.",
    why: "Blank spinners make layouts jump when data arrives; matching skeleton shapes keep visual rhythm steady while loading.",
    interaction:
      "Sweeps a subtle specular highlight across obsidian placeholder bones (suppressed under prefers-reduced-motion) and blur-fades cleanly into loaded children.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI skeleton placeholder kit",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian bone surface & smooth loaded reveal inspired by"},
    ],
    props: [
      { name: "loading", type: "boolean", def: "true", desc: "Toggle between placeholder shimmer and loaded children." },
      { name: "variant", type: '"profile" | "article"', def: '"profile"', desc: "Preset placeholder layout." },
    ],
    usage: `import { SkeletonLoader } from "@/components/ui/skeleton-loader"

export function ProfileLoading({ ready }: { ready: boolean }) {
  return <SkeletonLoader loading={!ready}>Loaded content</SkeletonLoader>
}`,
  },
  {
    slug: "carousel",
    title: "Carousel",
    category: "Marketing",
    drop: "18",
    tagline: "Swipeable showcase deck with hover-paused autoplay, loop wraparound, and TRACK dot indicators.",
    why: "Product tours and feature highlights need touch swipe physics, pause-on-hover autoplay, and keyboard controls without pulling heavy slider libraries.",
    interaction:
      "Supports horizontal swipe dragging, prev/next buttons, play/pause toggle, loop wrapping, and directional blur-slide transitions synced to dot indicators.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI swipeable carousel deck",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian deck framing & TRACK dot strip inspired by"},
    ],
    props: [
      { name: "slides", type: "CarouselSlide[]", desc: "Slides with id, title, caption, optional tag and metric." },
      { name: "autoplay", type: "boolean", def: "true", desc: "Advance automatically when not hovered." },
      { name: "loop", type: "boolean", def: "true", desc: "Wrap smoothly from last slide back to first." },
    ],
    usage: `import { Carousel } from "@/components/ui/carousel"

export function Deck() {
  return <Carousel slides={[{ id: "1", title: "Fast edges", caption: "Zero external primitives." }]} />
}`,
  },
  {
    slug: "avatar-group",
    title: "Avatar Group",
    category: "Interaction",
    drop: "18",
    tagline: "Overlapping collaborator stack with spring hover lift, presence status dots, and +N overflow list.",
    why: "Shared workspaces and review consoles need compact presence awareness without stealing horizontal toolbar space.",
    interaction:
      "Lifts hovered avatars into foreground z-order with POP spring travel, surfaces name and role in an animated pill, and expands hidden members on +N click.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI collaborator stack primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Concentric ring cutouts & hover presence pill inspired by"},
    ],
    props: [
      { name: "members", type: "AvatarMember[]", desc: "Collaborator items with initials, role, color, and presence." },
      { name: "maxVisible", type: "number", def: "4", desc: "Maximum avatars shown before +N overflow badge." },
    ],
    usage: `import { AvatarGroup } from "@/components/ui/avatar-group"

export function Reviewers() {
  return <AvatarGroup members={[{ id: "1", name: "Maya Lin", initials: "ML", presence: "online" }]} />
}`,
  },
  {
    slug: "badge-pill",
    title: "Badge / Status Pill",
    category: "Interaction",
    drop: "18",
    tagline: "Tactile status pill supporting pulsing live dots, inline icons, six semantic tones, and dismissible chips.",
    why: "Status labels carry release health, compliance state, and live streams across every surface — consistent tone contrast prevents visual noise.",
    interaction:
      "Applies hairline tinted surfaces across neutral, accent, success, warning, danger, and info tones with optional pulsing activity dot and dismiss action.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI status pill kit",
      {"label":"Rare UI","href":"https://rareui.com","note":"Translucent tinted pill contrast inspired by"},
    ],
    props: [
      { name: "label", type: "string", desc: "Status pill caption." },
      { name: "tone", type: '"neutral" | "accent" | "success" | "warning" | "danger" | "info"', def: '"neutral"', desc: "Semantic palette tone." },
      { name: "dot", type: "boolean", def: "false", desc: "Show leading status indicator dot." },
      { name: "pulse", type: "boolean", def: "false", desc: "Animate live dot pulse (disabled under reduced motion)." },
      { name: "icon", type: '"shield" | "spark" | "clock" | "check"', desc: "Optional inline SVG icon." },
    ],
    usage: `import { BadgePill } from "@/components/ui/badge-pill"

export function StatusPills() {
  return <BadgePill label="Operational" tone="success" dot pulse />
}`,
  },
  {
    slug: "pivot-table",
    title: "Pivot Table",
    category: "Interaction",
    drop: "19",
    tagline: "Multi-dimension pivot grid with drag-or-swap axis wells, Sum/Avg rollups, and live subtotals.",
    why: "Operational teams constantly export CSVs to Excel just to slice metrics by region or model — inline pivot wells keep exploration inside the product.",
    interaction:
      "Lets analysts drag or swap row and column dimensions, toggle Spend ($) vs Runs and Sum vs Avg aggregation, and recomputes every matrix cell and grand total live.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI in-app pivot matrix",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian dimension wells & tabular alignment inspired by"},
    ],
    props: [
      { name: "records", type: "PivotRecord[]", desc: "Flat metric records containing region, team, model, spend, and runs." },
      { name: "defaultRowDim", type: '"region" | "team" | "model"', def: '"region"', desc: "Initial row dimension." },
      { name: "defaultColDim", type: '"region" | "team" | "model"', def: '"model"', desc: "Initial column dimension." },
    ],
    usage: `import { PivotTable } from "@/components/ui/pivot-table"

export function UsagePivot() {
  return <PivotTable records={[{ region: "US", team: "AI", model: "Sonnet", spend: 420, runs: 880 }]} />
}`,
  },
  {
    slug: "gantt-scheduler",
    title: "Gantt / Scheduler",
    category: "Interaction",
    drop: "19",
    tagline: "Resource timeline grid with spring-animated task bars, schedule shifting, and dependency cues.",
    why: "Engineering and ops planners need to inspect parallel workstreams, move start days, and spot downstream dependencies on one timeline.",
    interaction:
      "Selects any resource task bar to shift its start day earlier or later on spring tracks while flagging chained dependency tasks.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI resource scheduling timeline",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed lane grid & semantic task bars inspired by"},
    ],
    props: [
      { name: "days", type: "string[]", def: '["Mon", "Tue", "Wed", "Thu", "Fri"]', desc: "Timeline column headings." },
      { name: "tasks", type: "GanttTask[]", desc: "Scheduled tasks with resource, startDay, duration, and optional dependsOn." },
    ],
    usage: `import { GanttScheduler } from "@/components/ui/gantt-scheduler"

export function SprintPlan() {
  return <GanttScheduler tasks={[{ id: "t1", resource: "API", title: "Auth v2", startDay: 0, duration: 2 }]} />
}`,
  },
  {
    slug: "rich-text-editor",
    title: "Rich Text Editor",
    category: "Interaction",
    drop: "19",
    tagline: "WYSIWYG document canvas with inline tables, margin comments, and clickable tracked revisions.",
    why: "Policy and spec workflows need tables, tracked insertions/deletions, and reviewer comments in one lightweight component.",
    interaction:
      "Toggles bold, italic, inline table blocks, reviewer margin notes, paragraph editing, and one-click revision acceptance in place.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI document workflow editor",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian toolbar pill & recessed doc pane inspired by"},
    ],
    props: [
      { name: "defaultTitle", type: "string", desc: "Document heading." },
      { name: "defaultBody", type: "string", desc: "Initial paragraph text." },
      { name: "comment", type: "{ author: string; note: string }", desc: "Margin review note beside the document." },
    ],
    usage: `import { RichTextEditor } from "@/components/ui/rich-text-editor"

export function PolicyDoc() {
  return <RichTextEditor defaultTitle="Retention Spec" />
}`,
  },
  {
    slug: "org-chart",
    title: "Org Chart",
    category: "Interaction",
    drop: "19",
    tagline: "Collapsible organizational hierarchy tree with active node selection and one-click JSON export.",
    why: "Admin consoles and access-review tools need an interactive hierarchy chart with fast subtree folding and JSON export.",
    interaction:
      "Renders multi-tier reporting stems, folds and unfolds branches via spring disclosure badges, and copies structured hierarchy JSON on export.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI admin hierarchy chart",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed canvas stems & obsidian card elevation inspired by"},
    ],
    props: [
      { name: "root", type: "OrgNode", desc: "Tree root with id, name, role, and nested children." },
    ],
    usage: `import { OrgChart } from "@/components/ui/org-chart"

export function Directory() {
  return <OrgChart root={{ id: "ceo", name: "R. Patel", role: "CEO", children: [{ id: "eng", name: "M. Lin", role: "VP Eng" }] }} />
}`,
  },
  {
    slug: "kanban-board",
    title: "Kanban Board",
    category: "Interaction",
    drop: "19",
    tagline: "Draggable workflow columns with swimlane filtering, card movement, and live WIP limit indicators.",
    why: "Delivery boards fail when teams overload In Progress — live WIP limit badges and swimlane filters surface bottlenecks instantly.",
    interaction:
      "Supports dragging cards across columns or nudging via quick arrows, filters cards by swimlane pill, and highlights columns at or over WIP capacity.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI workflow board with WIP guards",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian lane trays & WIP badge contrast inspired by"},
    ],
    props: [
      { name: "columns", type: "KanbanColumnDef[]", desc: "Column definitions with optional wipLimit." },
      { name: "cards", type: "KanbanCardItem[]", desc: "Workflow cards assigned to columnId and swimlane." },
    ],
    usage: `import { KanbanBoard } from "@/components/ui/kanban-board"

export function SprintBoard() {
  return <KanbanBoard columns={[{ id: "todo", title: "Todo" }]} cards={[{ id: "1", columnId: "todo", swimlane: "AI", title: "Audit logs", points: 3 }]} />
}`,
  },
  {
    slug: "agent-run-replay",
    title: "Agent Run Replay",
    category: "Agent",
    drop: "20",
    tagline: "Deterministic timeline scrubber inspecting state transitions and tool payloads of a completed run.",
    why: "Debugging non-deterministic agent trajectories requires stepping backward and forward across exact tool arguments and state snapshots.",
    interaction:
      "Glides a TRACK pill across recorded execution steps, swaps state notes and tool JSON payloads with blur-to-focus motion, and supports auto-play Replay.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI deterministic run debugger",
      {"label":"Rare UI","href":"https://rareui.com","note":"Obsidian scrubber track & recessed payload pane inspired by"},
    ],
    props: [
      { name: "runId", type: "string", def: '"run_9f3a"', desc: "Execution run identifier shown in the header." },
      { name: "steps", type: "ReplayStep[]", desc: "Recorded step trajectory with timing, stateSummary, and payload." },
      { name: "defaultStepIndex", type: "number", def: "1", desc: "Initial active step index." },
    ],
    usage: `import { AgentRunReplay } from "@/components/ui/agent-run-replay"

export function RunInspector() {
  return (
    <AgentRunReplay
      steps={[
        { id: "s1", label: "Plan", kind: "thought", status: "ok", elapsedMs: 120, stateSummary: "Routed query to RAG", payload: '{ "route": "docs" }' },
      ]}
    />
  )
}`,
  },
  {
    slug: "latency-breakdown-waterfall",
    title: "Latency Breakdown Waterfall",
    category: "AI Kit",
    drop: "20",
    tagline: "Pipeline latency waterfall splitting end-to-end duration across retrieval, tools, inference, and post-processing.",
    why: "Performance complaints stall when teams only see total request time — offset waterfall bars isolate the exact bottleneck stage at a glance.",
    interaction:
      "Draws proportional offset bars across total duration, flags the highest-overhead peak stage automatically, and reveals exact timestamps on stage click.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI stage latency trace waterfall",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed span tracks & telemetry badge hierarchy inspired by"},
    ],
    props: [
      { name: "title", type: "string", def: '"Trace Waterfall"', desc: "Header label." },
      { name: "stages", type: "WaterfallStage[]", desc: "Sequential or overlapping stage timings with startMs, durationMs, tone, and detail." },
    ],
    usage: `import { LatencyBreakdownWaterfall } from "@/components/ui/latency-breakdown-waterfall"

export function TraceLatency() {
  return (
    <LatencyBreakdownWaterfall
      stages={[
        { id: "ret", label: "Retrieval", tone: "retrieval", startMs: 0, durationMs: 140, detail: "Vector top-5 cosine search" },
        { id: "inf", label: "Inference", tone: "inference", startMs: 140, durationMs: 620, detail: "TTFT 180ms + 440ms stream" },
      ]}
    />
  )
}`,
  },
]

export const bySlug = (slug: string) => ENTRIES.find((e) => e.slug === slug)
export const byCategory = (c: string) => ENTRIES.filter((e) => e.category === c)
