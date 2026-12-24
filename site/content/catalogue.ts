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
  /**
   * Catalogue preview height in px. Omitted, the card uses the standard 276.
   *
   * Set once here rather than measured at runtime: a stage that resizes when
   * a component mounts or expands would reflow the whole grid mid-scroll, and
   * layout shift is a worse outcome than a preview that crops.
   */
  stageHeight?: number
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
    tagline: "Eight custom two-tone kinetic loaders tuned for crisp 16px inline buttons and 36px stages.",
    why: "Generic rotating border circles feel lifeless. Garnet's custom loader set spans wave ticks, sonar rings, diagonal squircle matrices, gooey metaballs, twin orbital beads, horizon beams, gyro hairlines, and conic comet trails with full dark/light contrast.",
    interaction:
      "Switch between all eight custom designs—Vernier, Ripple, Matrix, Beads, Orbit Beads, Horizon, Gyro, and Comet—across 18px, 26px, and 36px scales, or click Pause to freeze cleanly.",
    dependencies: ["motion"],
    credits: [
      "Custom two-tone kinetic SVG & CSS loaders built exclusively for Garnet UI",
    ],
    props: [
      { name: "size", type: "number", def: "20", desc: "Pixel diameter of the loader glyph." },
      { name: "variant", type: '"vernier" | "ripple" | "matrix" | "beads" | "orbit-beads" | "horizon" | "gyro" | "comet"', def: '"orbit-beads"', desc: "Custom kinetic loader style." },
      { name: "paused", type: "boolean", def: "false", desc: "Halts animation cleanly when work settles." },
      { name: "label", type: "string", desc: "Accessible screen-reader status label; omit inside buttons that already announce state." },
      { name: "className", type: "string", desc: "Merged onto the root span." },
    ],
    usage: `import { Spinner } from "@/components/ui/spinner"

export function Loading() {
  return <Spinner size={24} variant="orbit-beads" label="Loading" />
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
    tagline: "Mechanical odometer digit wheel with vertical depth mask, Intl formatting, and scroll triggers.",
    why: "Metrics and pricing KPIs feel tactile and alive when digits roll vertically on spring physics inside masked odometer columns instead of snapping statically.",
    interaction:
      "Triggers once via useInView (or immediately when triggerOnView is false), rolls each digit vertically along a masked 0–9 odometer strip with tabular-nums alignment, dynamically animates added/removed digit slots via AnimatePresence, formats via Intl.NumberFormat, and honors reduced motion.",
    dependencies: ["motion"],
    credits: [
      {"label":"Rare UI","href":"https://rareui.com","note":"Odometer digit wheel & vertical depth mask animation inspired by"},
      {"label":"Magic UI","href":"https://magicui.design","note":"Viewport-triggered Number Ticker API pattern inspired by"},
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
    tagline: "Infinite GPU-composited ticker on either axis, with edge fade and hover pause.",
    why: "Customer logos, live event chips, and testimonials need smooth continuous motion that pauses gracefully when users hover or focus an item—without JS layout thrashing.",
    interaction:
      "Duplicates children seamlessly across a translate3d flex track with gradient edge masks, pauses cleanly on pointer hover or keyboard focus-within, supports reverse flow, and halts under reduced motion. Set orientation to vertical and give it a height to run the same loop down a column — two columns at opposing directions read as a moving wall.",
    dependencies: ["motion"],
    credits: [
      {"label":"Magic UI","href":"https://magicui.design","note":"Edge-faded Marquee infinite loop with hover pause popularized by"},
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Items scrolled repeatedly across the track." },
      { name: "speed", type: "number", def: "22", desc: "Loop duration in seconds." },
      { name: "reverse", type: "boolean", def: "false", desc: "Reverse the scroll direction. Vertical mode flips bottom-to-top into top-to-bottom." },
      { name: "orientation", type: '"horizontal" | "vertical"', def: '"horizontal"', desc: "Axis the track travels along." },
      { name: "height", type: "number | string", desc: "Visible height of a vertical marquee. Vertical mode needs a bounded height or there is nothing to scroll within. Ignored when horizontal." },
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
    slug: "marquee-wall",
    title: "Marquee Wall",
    category: "Motion",
    drop: "12",
    tagline: "Columns of tiles scrolling vertically in opposing directions.",
    why: "Integration grids and logo walls go stale as static grids, but a single horizontal ticker cannot show more than a handful of tiles at once. A wall of opposing columns shows depth of ecosystem in a fixed height.",
    interaction:
      "Tiles are dealt round-robin across the columns, each column is a vertical marquee, and every other column runs in reverse so neighbouring lanes drift apart instead of marching in step. The wall owns the hover pause, so hovering anywhere stops every column at once and a tile can actually be read. Containers under 420px collapse to a single lane rather than squeezing every column, and reduced motion holds the whole wall still.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "items", type: "React.ReactNode[]", desc: "Tiles to distribute across the columns, round-robin." },
      { name: "columns", type: "number", def: "2", desc: "Number of lanes." },
      { name: "speed", type: "number", def: "26", desc: "Loop duration in seconds for the first column." },
      { name: "stagger", type: "number", def: "6", desc: "Seconds added to each successive column so lanes drift apart." },
      { name: "height", type: "number | string", def: "360", desc: "Visible height of the wall." },
      { name: "gap", type: "number", def: "16", desc: "Gap between tiles and between columns, in pixels." },
      { name: "pauseOnHover", type: "boolean", def: "true", desc: "Pause every column at once on hover or keyboard focus." },
      { name: "fadeEdges", type: "boolean", def: "true", desc: "Soft gradient fade at the top and bottom edges." },
    ],
    usage: `import { MarqueeWall } from "@/components/ui/marquee-wall"

export function Integrations() {
  return (
    <MarqueeWall
      columns={3}
      height={420}
      items={tools.map((t) => (
        <IntegrationTile key={t.name} {...t} />
      ))}
    />
  )
}`,
  },
  {
    slug: "draggable-sticker-card",
    title: "Draggable Sticker Card",
    category: "Interaction",
    drop: "12",
    tagline: "A hero card the visitor can pick up and throw.",
    why: "Hero canvases scatter product shots around the headline and nothing invites a grab. Drag libraries solve sorting and reordering; none of them solve a card that simply wants to be picked up, leaned into the throw, and settled back without being lost off-screen.",
    interaction:
      "Press and the card lifts on a spring and raises above its neighbours. Travel is clamped to a radius around where it started, so a hard flick can never fling it out of the section. The tilt is taken from horizontal throw velocity rather than a fixed keyframe, so a nudge leans a little and a flick leans a lot, then unwinds on release. A pointer lost to a scroll or a window blur still releases cleanly. Keyboard focus lifts it too. Under reduced motion it still drags, because it is a control, but the lift, lean and overshoot are dropped.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Card contents — a mockup, an image, any node." },
      { name: "range", type: "number", def: "120", desc: "How far the card may travel from where it started, in pixels." },
      { name: "rotate", type: "number", def: "0", desc: "Resting tilt in degrees, so a group looks scattered rather than aligned." },
      { name: "tilt", type: "number", def: "6", desc: "Extra tilt from horizontal throw velocity. Set 0 to keep it flat." },
      { name: "liftScale", type: "number", def: "1.04", desc: "Scale while held." },
      { name: "z", type: "number", def: "1", desc: "Stacking order. Raised automatically while held." },
      { name: "locked", type: "boolean", def: "false", desc: "Disable dragging but keep the resting tilt and styling." },
      { name: "onDragStart", type: "() => void", desc: "Fired when the card is picked up." },
      { name: "onDragEnd", type: "() => void", desc: "Fired when it is released." },
    ],
    usage: `import { DraggableStickerCard } from "@/components/ui/draggable-sticker-card"

export function HeroCanvas() {
  return (
    <DraggableStickerCard range={140} rotate={-4} z={2}>
      <ProfileCard />
    </DraggableStickerCard>
  )
}`,
  },
  {
    slug: "selection-frame",
    title: "Selection Frame",
    category: "Interaction",
    drop: "12",
    tagline: "The design-tool selection rectangle, around any element.",
    why: "Hero mockups that want to look like live design files, and presence UI that needs to outline what a peer has selected, both rebuild the same 1px frame with corner handles every time. Nothing ships it as a wrapper you can put around arbitrary children.",
    interaction:
      "Wraps any child in a 1px accent border with four square corner handles and a size badge pinned to the corner you choose. The badge measures the child through a ResizeObserver, so it stays truthful when the element reflows instead of showing a figure baked in at render. Set active to hover and the frame appears on pointer over or keyboard focus, and it springs in and out rather than blinking.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Element the frame is drawn around." },
      { name: "active", type: 'boolean | "hover"', def: "true", desc: "Show the frame. \"hover\" reveals it on pointer over or keyboard focus." },
      { name: "color", type: "string", desc: "Accent for the border, handles and label. Defaults to the theme accent." },
      { name: "label", type: "string", desc: "Label text. Omit and the live pixel size is shown instead." },
      { name: "labelCorner", type: '"top-left" | "top-right" | "bottom-left" | "bottom-right"', def: '"top-left"', desc: "Which corner the label sits against." },
      { name: "handles", type: "boolean", def: "true", desc: "Draw the four square corner handles." },
      { name: "hideLabel", type: "boolean", def: "false", desc: "Hide the label entirely." },
    ],
    usage: `import { SelectionFrame } from "@/components/ui/selection-frame"

export function Mockup() {
  return (
    <SelectionFrame active="hover" labelCorner="top-left">
      <ProfileCard />
    </SelectionFrame>
  )
}`,
  },
  {
    slug: "keycap-cluster",
    title: "Keycap Cluster",
    category: "Interaction",
    drop: "12",
    tagline: "A keyboard shortcut rendered as physical keys.",
    why: "Shortcut hints are almost always flat grey text that reads as decoration. A cap with a bevel and real travel reads as a key you could hit — and the markup should say so to a screen reader too.",
    interaction:
      "Each key is a kbd with a bright top edge and a dark base, so it sits proud of the surface, and presses down on a spring. Modifier names resolve to their glyphs, so cmd renders ⌘ and shift renders ⇧. Turn on live and the caps light as the real keys go down, with onTrigger firing once the whole combination is held — a window blur clears the held state so it can never stick lit.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "keys", type: "string[]", desc: "Keys in the shortcut, in order, e.g. [\"Shift\", \"Alt\", \"C\"]." },
      { name: "separator", type: "string", desc: "Character between caps. Omit and the caps sit in a plain row." },
      { name: "size", type: '"sm" | "md" | "lg"', def: '"md"', desc: "Cap size." },
      { name: "live", type: "boolean", def: "false", desc: "Light a cap while its real key is held. Only turn on where the shortcut genuinely works on the page." },
      { name: "onTrigger", type: "() => void", desc: "Fired when the full combination is pressed, if live." },
    ],
    usage: `import { KeycapCluster } from "@/components/ui/keycap-cluster"

export function ShortcutHint() {
  return <KeycapCluster keys={["cmd", "K"]} live onTrigger={openPalette} />
}`,
  },
  {
    slug: "marquee-cta",
    title: "Marquee CTA",
    category: "Marketing",
    drop: "12",
    tagline: "One call to action at display size, scrolling edge to edge.",
    why: "A closing block usually ends in a small button that has to be hunted for. Setting the invitation at display size and running it across the full width makes the whole strip the target — there is nothing left to aim at.",
    interaction:
      "The label repeats across a seamless track with a glyph between each pass, and the whole strip is one link or button rather than a row of them. The repeats are marked decorative, so a screen reader announces a single call to action instead of the same words four times over. Hovering tints the label; reduced motion stops the travel and leaves it readable.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "label", type: "string", desc: "The call to action, repeated across the strip." },
      { name: "href", type: "string", desc: "Makes the whole strip a link." },
      { name: "onClick", type: "() => void", desc: "Makes the whole strip a button." },
      { name: "separator", type: "React.ReactNode", desc: "Node between repetitions. Defaults to a four-point star." },
      { name: "speed", type: "number", def: "30", desc: "Loop duration in seconds." },
      { name: "repeat", type: "number", def: "4", desc: "How many times the label repeats per track." },
      { name: "reverse", type: "boolean", def: "false", desc: "Scroll the other way." },
      { name: "size", type: "number | string", def: "clamp(34px, 7vw, 86px)", desc: "Type size of the label. A number is read as pixels." },
    ],
    usage: `import { MarqueeCta } from "@/components/ui/marquee-cta"

export function Closing() {
  return <MarqueeCta label="Try it for free" href="/signup" />
}`,
  },
  {
    slug: "integration-tile",
    stageHeight: 330,
    title: "Integration Tile",
    category: "Marketing",
    drop: "12",
    tagline: "The repeating unit of a partner or ecosystem grid.",
    why: "Integration grids are built from the same tile every time — a logo plate, a name, one line of copy — and it gets rewritten per page because nothing ships it plainly enough to repeat.",
    interaction:
      "Deliberately presentational and stateless, so a marquee wall can stamp out dozens without each one holding its own state. The logo is a node rather than a URL, so consumers hand over their own SVG and it stays crisp at any size, falling back to the first letter when there is none. Give it an href and it becomes a link that lifts on hover and takes a visible focus ring.",
    dependencies: [],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "name", type: "string", desc: "Product name." },
      { name: "description", type: "string", desc: "One line on what the integration does." },
      { name: "logo", type: "React.ReactNode", desc: "Logo node. Falls back to the first letter of the name." },
      { name: "href", type: "string", desc: "Makes the tile a link." },
      { name: "layout", type: '"row" | "stack"', def: '"row"', desc: "Logo beside the text, or above it." },
    ],
    usage: `import { IntegrationTile } from "@/components/ui/integration-tile"

export function Tile() {
  return (
    <IntegrationTile
      name="Figma"
      description="Collaborative interface design."
      logo={<FigmaMark />}
      href="/integrations/figma"
    />
  )
}`,
  },
  {
    slug: "pill-navbar",
    title: "Pill Navbar",
    category: "Marketing",
    drop: "12",
    tagline: "The floating frosted capsule header a marketing page wants.",
    why: "Every landing page rebuilds this in its own stylesheet — a centred capsule, frosted, with a sliding active pill. Shipping it once removes that duplication and the bug that comes with it.",
    interaction:
      "A centred capsule floats over the page, frosted so content reads through it rather than colliding with it, with a shared-layout pill that slides between links as the active route changes. Below 720px the links collapse into a sheet behind a burger that morphs to a cross, and the sheet closes itself if the viewport grows back past the breakpoint. The frosted background declares backdrop-filter without a hand-written -webkit- twin, which is what makes some minifiers drop the standard property and silently lose the blur.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component",
    ],
    props: [
      { name: "brand", type: "React.ReactNode", desc: "Brand lockup — a logo, a wordmark, any node." },
      { name: "links", type: "{ label: string; href: string }[]", desc: "Primary navigation links." },
      { name: "actions", type: "React.ReactNode", desc: "Buttons on the right." },
      { name: "activeHref", type: "string", desc: "Href of the current page, for the sliding active pill." },
      { name: "fixed", type: "boolean", def: "true", desc: "Pin to the top of the viewport." },
      { name: "maxWidth", type: "number", def: "1024", desc: "Max width of the capsule, in pixels." },
      { name: "ariaLabel", type: "string", def: '"Primary"', desc: "Label for the nav landmark." },
    ],
    usage: `import { PillNavbar } from "@/components/ui/pill-navbar"

export function Header() {
  return (
    <PillNavbar
      brand={<Logo />}
      activeHref="/features"
      links={[{ label: "Features", href: "/features" }]}
      actions={<a href="/signup">Sign up</a>}
    />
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
    slug: "event-calendar",
    title: "Event Calendar",
    category: "Interaction",
    drop: "59",
    tagline: "Month grid with multi-day event bars, lane packing, overflow, and full keyboard navigation.",
    why: "A month calendar is the single most common thing component libraries put behind a paid tier, and the free ones get the hard parts wrong: multi-day events rendered once per day instead of as one bar, a grid that changes height as you page through the year, and date maths that loses a day at a daylight-saving boundary.",
    interaction:
      "Multi-day events are packed into lanes so each one draws as a single unbroken bar across the days it covers; events past the lane cap collapse behind a +N more control that expands that week in place rather than opening a dialog. Arrow keys move between days, PageUp and PageDown change month, and stepping off either edge pages the month and follows the date.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI month calendar primitive"],
    props: [
      { name: "events", type: "CalendarEvent[]", def: "[]", desc: "Entries of { id, title, start, end?, tone? }. Dates are \"YYYY-MM-DD\" and end is inclusive." },
      { name: "defaultMonth", type: "string", desc: "Month shown on first render, \"YYYY-MM\". Defaults to the current month." },
      { name: "weekStartsOn", type: "number", def: "0", desc: "0 for Sunday, 1 for Monday." },
      { name: "maxLanes", type: "number", def: "4", desc: "Event rows per week before the rest collapse. One lane is spent on the +N more control." },
      { name: "locale", type: "string", desc: "BCP-47 tag for month, weekday and day-of-month names. Defaults to the browser's." },
      { name: "onSelectDay", type: "(date: string) => void", desc: "Fired when a day is clicked or activated with Enter." },
      { name: "onSelectEvent", type: "(event: CalendarEvent) => void", desc: "Fired when an event bar is clicked." },
    ],
    usage: `import { EventCalendar } from "@/components/ui/event-calendar"

export function TeamMonth() {
  return (
    <EventCalendar
      weekStartsOn={1}
      events={[
        // end is inclusive: this covers four days, the 4th to the 7th.
        { id: "launch", title: "Launch week", start: "2026-03-04", end: "2026-03-07" },
        { id: "retro", title: "Retro", start: "2026-03-11" },
      ]}
      onSelectDay={(date) => console.log(date)}
    />
  )
}`,
  },
  {
    slug: "gantt-chart",
    title: "Gantt Chart",
    category: "Interaction",
    drop: "59",
    tagline: "Date-based project Gantt with dependency ordering, critical path, and conflict detection.",
    why: "Critical-path analysis is the thing project tools charge for and component libraries never ship. Most free Gantt components take an abstract day index, allow one dependency per task, and draw whatever you hand them - so a circular dependency hangs the render and a task scheduled before the one it waits on looks perfectly fine.",
    interaction:
      "Tasks are sorted into dependency order, the longest dependency chain is measured and marked with a stripe and a cap rather than colour alone, and tasks whose dates contradict their dependencies are flagged instead of being silently rescheduled. A circular dependency is reported and the rest of the chart still draws. The whole chart is mirrored as a visually hidden table, because a position on a timeline is not something a screen reader can convey. Reach for this when tasks have real dates and depend on each other; for a resource-row strip driven by day offsets, use Gantt Scheduler instead.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI critical-path Gantt primitive"],
    props: [
      { name: "tasks", type: "GanttTask[]", desc: "Entries of { id, name, start, end?, deps?, progress?, tone? }. Dates are \"YYYY-MM-DD\" and end is inclusive." },
      { name: "padDays", type: "number", def: "1", desc: "Blank days kept either side of the work." },
      { name: "dayWidth", type: "number", def: "26", desc: "Width of one day in pixels." },
      { name: "highlightCritical", type: "boolean", def: "true", desc: "Dim everything that is not on the longest dependency chain." },
      { name: "locale", type: "string", desc: "BCP-47 tag for the date labels. Defaults to the browser's." },
      { name: "onSelectTask", type: "(task: GanttTask) => void", desc: "Fired when a bar is clicked." },
    ],
    usage: `import { GanttChart } from "@/components/ui/gantt-chart"

export function ReleasePlan() {
  return (
    <GanttChart
      tasks={[
        { id: "spec", name: "Spec", start: "2026-03-02", end: "2026-03-06" },
        // end is inclusive, so API build runs twelve days.
        { id: "api", name: "API build", start: "2026-03-09", end: "2026-03-20", deps: ["spec"] },
        { id: "qa", name: "QA", start: "2026-03-23", end: "2026-03-27", deps: ["api"] },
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
      { name: "categories", type: "ConsentCategory[]", desc: "Consent categories. Only required ones start on \u2014 a pre-ticked optional box is not consent." },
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
        { id: "analytics", label: "Analytics", description: "Aggregated usage telemetry" },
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
    tagline: "Accessible text input supporting standard fields, joined prefix/suffix addons, password toggle, and validation feedback.",
    why: "Forms need both a clean everyday text input for names or emails and optional joined addons with validation feedback—without pulling in heavy form primitives.",
    interaction:
      "Crisp external label above a 38px bordered input with subtle focus ring, clear and password-visibility toggles, SVG valid badge, and error shake feedback.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI form input primitive",
      {"label":"Rare UI","href":"https://rareui.com","note":"Recessed obsidian input well & ring halo inspired by"},
    ],
    props: [
      { name: "label", type: "string", desc: "Input label rendered above the field." },
      { name: "prefix", type: "string", desc: "Optional leading monospace addon." },
      { name: "suffix", type: "string", desc: "Optional trailing monospace addon." },
      { name: "state", type: '"default" | "valid" | "error"', def: '"default"', desc: "Validation state driving border ring, check indicator, and error shake." },
      { name: "errorText", type: "string", desc: "Displayed when state is error." },
    ],
    usage: `import { InputField } from "@/components/ui/input-field"

export function AccountFields() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <InputField label="Email address" type="email" placeholder="you@company.com" />
      <InputField label="Workspace slug" prefix="https://" suffix=".garnet.dev" state="valid" defaultValue="acme" />
    </div>
  )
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
  {
    slug: "sticky-card-stack",
    title: "Sticky Card Stack",
    category: "Motion",
    drop: "21",
    tagline: "Cards pin at the viewport and scale down smoothly as later cards slide over them.",
    why: "Pinned layered card stacks are a signature product storytelling pattern, yet most free libraries gate them behind pro templates or rely on jittery scroll listeners.",
    interaction:
      "Scroll through the stack and each card pins at a staggered top offset while Motion's useScroll and useSpring smoothly scale down and dim deeper cards. Honors prefers-reduced-motion by keeping sticky positioning without transform scaling.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI scroll-linked card stack",
      { label: "Rare UI", href: "https://rareui.com", note: "Obsidian shell layering & specular rim elevation inspired by" },
    ],
    props: [
      { name: "items", type: "StickyStackItem[]", desc: "Ordered cards with id, title, description, and optional eyebrow, tag, or metric." },
      { name: "height", type: "number", desc: "Optional scroll viewport height in pixels; omit to bind to page scroll." },
      { name: "scaleStep", type: "number", def: "0.045", desc: "Scale reduction applied per deeper stacked layer." },
      { name: "topOffset", type: "number", def: "10", desc: "Incremental sticky top offset in pixels per card." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { StickyCardStack } from "@/components/ui/sticky-card-stack"

export function RoadmapStack() {
  return (
    <StickyCardStack
      height={240}
      items={[
        { id: "1", eyebrow: "Stage 01", title: "Ingest", description: "Stream and index workspace files." },
        { id: "2", eyebrow: "Stage 02", title: "Verify", description: "Run deterministic policy checks." },
      ]}
    />
  )
}`,
  },
  {
    slug: "pinned-horizontal-scroll",
    title: "Pinned Horizontal Scroll",
    category: "Motion",
    drop: "21",
    tagline: "Pins a stage while vertical scroll scrubs panels sideways, then releases back to vertical flow.",
    why: "Showcasing a multi-step sequence horizontally without forcing users into tiny carousel arrows usually requires custom ResizeObserver math and scroll runway sizing.",
    interaction:
      "Vertical scroll drives an exact ResizeObserver-measured horizontal x-translation on a spring curve, paired with a live progress rail and clickable step dots for instant keyboard or pointer jumps.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI vertical-to-horizontal scroll scrubber",
      { label: "Rare UI", href: "https://rareui.com", note: "Recessed rail track & tactile card contrast inspired by" },
    ],
    props: [
      { name: "items", type: "HorizontalPanelItem[]", desc: "Panels with id, title, and optional step, subtitle, or badge." },
      { name: "height", type: "number", desc: "Optional scroll viewport height in pixels; omit to pin across page scroll." },
      { name: "showProgress", type: "boolean", def: "true", desc: "Display the top progress rail, counter, and jump dots." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { PinnedHorizontalScroll } from "@/components/ui/pinned-horizontal-scroll"

export function ShowcaseTrack() {
  return (
    <PinnedHorizontalScroll
      height={224}
      items={[
        { id: "1", step: "01", title: "Plan", subtitle: "Break intent into typed steps." },
        { id: "2", step: "02", title: "Execute", subtitle: "Invoke tools with guardrails." },
      ]}
    />
  )
}`,
  },
  {
    slug: "shared-element-transition",
    title: "Shared Element Transition",
    category: "Motion",
    drop: "21",
    tagline: "Cards morph seamlessly into their detail view via shared layoutId instead of cutting between views.",
    why: "Spatial continuity keeps users oriented when drilling into cards or records, yet almost no component library ships a self-contained layoutId morph with keyboard focus restoration.",
    interaction:
      "Click any summary card and its shell, title, tag, and metric morph continuously into the expanded detail panel using Motion LayoutGroup and layoutId, while body copy unblurs into focus. Press Escape or Close to morph back and restore focus.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI shared-element layoutId transition",
      { label: "Rare UI", href: "https://rareui.com", note: "Blur-to-focus detail reveal & obsidian surface hierarchy inspired by" },
    ],
    props: [
      { name: "items", type: "SharedCardItem[]", desc: "Cards with id, title, subtitle, details, and optional tag, metric, or specs." },
      { name: "columns", type: "2 | 3", def: "2", desc: "Number of grid columns in the collapsed overview." },
      { name: "defaultActiveId", type: "string | null", def: "null", desc: "Initial expanded card id." },
      { name: "onSelect", type: "(id: string | null) => void", desc: "Callback fired when a card opens or closes." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { SharedElementTransition } from "@/components/ui/shared-element-transition"

export function ModelCards() {
  return (
    <SharedElementTransition
      items={[
        { id: "fast", title: "Flash 4", subtitle: "Low-latency routing", tag: "120ms", details: "Optimized for tool orchestration." },
        { id: "pro", title: "Hydrogen", subtitle: "Deep reasoning", tag: "Reasoning", details: "Built for multi-file synthesis." },
      ]}
    />
  )
}`,
  },
  {
    slug: "flip-list-reorder",
    title: "FLIP List Reorder",
    category: "Motion",
    drop: "21",
    tagline: "Rows glide smoothly to new positions on sort or filter with a pointer-tracked row highlight.",
    why: "Instant DOM jumps when sorting or filtering lists force users to re-scan the table from scratch. FLIP layout motion preserves row identity across every reorder.",
    interaction:
      "Switch sort criteria or filter pills and rows glide into their new order via Motion layout springs while exiting items blur out cleanly. Hovering moves a continuous highlight layer behind the active row.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI FLIP list choreography",
      { label: "Rare UI", href: "https://rareui.com", note: "Pointer-tracked TRACK highlight & recessed pill bar inspired by" },
    ],
    props: [
      { name: "items", type: "FlipRowItem[]", desc: "Rows with id, label, group, score, latencyMs, and optional status." },
      { name: "defaultSort", type: '"score" | "latency" | "name"', def: '"score"', desc: "Initial sort criterion." },
      { name: "showControls", type: "boolean", def: "true", desc: "Show the built-in sort segmented bar and group filter chips." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { FlipListReorder } from "@/components/ui/flip-list-reorder"

export function BenchmarkRows() {
  return (
    <FlipListReorder
      items={[
        { id: "1", label: "Router v4", group: "Fast", score: 96.4, latencyMs: 112, status: "healthy" },
        { id: "2", label: "Planner Pro", group: "Deep", score: 98.1, latencyMs: 420, status: "healthy" },
      ]}
    />
  )
}`,
  },
  {
    slug: "live-value-pulse",
    title: "Live Value Pulse",
    category: "Motion",
    drop: "21",
    tagline: "Streaming numbers count smoothly to each arriving value with a brief pulse ring and delta chip.",
    why: "Live websocket dashboards feel broken when numbers snap silently; a subtle pulse ring and directional delta chip tell the eye immediately what changed and by how much.",
    interaction:
      "When value updates, the readout eases to the new figure in tabular numerals, swaps a blur-to-focus delta badge, and emits a brief pulse ring and specular rim highlight.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI streaming telemetry readout",
      { label: "Rare UI", href: "https://rareui.com", note: "Blurred badge swaps & live indicator pulse inspired by" },
    ],
    props: [
      { name: "label", type: "string", desc: "Metric caption shown above the numeric readout." },
      { name: "value", type: "number", desc: "Current numeric value; updates trigger count-up and pulse." },
      { name: "prefix", type: "string", def: '""', desc: "Optional leading symbol such as '$'." },
      { name: "suffix", type: "string", def: '""', desc: "Optional trailing unit such as '%'." },
      { name: "unit", type: "string", desc: "Secondary unit label displayed next to the readout." },
      { name: "decimals", type: "number", def: "0", desc: "Decimal precision formatted via Intl.NumberFormat." },
      { name: "trendTone", type: '"delta" | "accent"', def: '"delta"', desc: "Color pulses by up/down direction or theme accent." },
    ],
    usage: `import { LiveValuePulse } from "@/components/ui/live-value-pulse"

export function ThroughputTile({ tps }: { tps: number }) {
  return <LiveValuePulse label="Tokens / sec" value={tps} unit="tok/s" />
}`,
  },
  {
    slug: "optimistic-update-flash",
    title: "Optimistic Update Flash",
    category: "Motion",
    drop: "21",
    tagline: "Rows confirm changes immediately on click, sweep a save highlight, or roll back visibly on failure.",
    why: "Optimistic CRUD interactions are standard in fast web apps, yet rolling back failed writes cleanly without confusing the user is repeatedly hand-built.",
    interaction:
      "Toggling a switch updates UI state immediately with a Syncing pill; resolved writes sweep a subtle specular confirmation flash and settle to Saved, while rejected promises revert the toggle, shake the row once, and announce Rolled back.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI optimistic mutation row",
      { label: "Rare UI", href: "https://rareui.com", note: "Specular confirmation sweep & blurred status pill transitions inspired by" },
    ],
    props: [
      { name: "items", type: "OptimisticItem[]", desc: "Rows with id, title, enabled state, and optional detail." },
      { name: "onCommit", type: "(id: string, nextEnabled: boolean) => Promise<void>", desc: "Async persistence handler; throwing or rejecting triggers automatic rollback." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { OptimisticUpdateFlash } from "@/components/ui/optimistic-update-flash"

export function FeatureFlags() {
  return (
    <OptimisticUpdateFlash
      items={[{ id: "audit", title: "Strict PII guard", detail: "Mask before prompt dispatch", enabled: true }]}
      onCommit={async (id, next) => {
        await fetch(\`/api/flags/\${id}\`, { method: "PATCH", body: JSON.stringify({ enabled: next }) })
      }}
    />
  )
}`,
  },
  {
    slug: "animated-chart-draw-in",
    title: "Animated Chart Draw-In",
    category: "Motion",
    drop: "22",
    tagline: "Pure SVG line path draw and baseline-growing bars with interactive hover readout.",
    why: "Paid charting libraries gate smooth draw-in animations behind heavy wrappers; pure Motion + inline SVG keeps bundles tiny while preserving full theme and reduced-motion control.",
    interaction:
      "Line mode draws the stroke via pathLength followed by an area fade and staggered vertex dots; bar mode grows bars from the baseline on spring curves. Hovering or focusing any point swaps a blurred readout pill.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI zero-library animated chart",
      { label: "Rare UI", href: "https://rareui.com", note: "Recessed plot wells & blurred metric readout pills inspired by" },
    ],
    props: [
      { name: "data", type: "ChartPoint[]", desc: "Ordered points with label and numeric value." },
      { name: "variant", type: '"line" | "bar"', def: '"line"', desc: "Switch between SVG path draw-in and baseline bar growth." },
      { name: "title", type: "string", def: '"Throughput"', desc: "Header label above the plot." },
      { name: "unit", type: "string", def: '""', desc: "Unit suffix appended to the readout value." },
      { name: "height", type: "number", def: "116", desc: "SVG plot viewBox height in pixels." },
    ],
    usage: `import { AnimatedChartDrawIn } from "@/components/ui/animated-chart-draw-in"

export function LatencyChart() {
  return (
    <AnimatedChartDrawIn
      title="Token rate"
      unit=" tok/s"
      data={[
        { label: "Mon", value: 92 },
        { label: "Tue", value: 118 },
        { label: "Wed", value: 146 },
      ]}
    />
  )
}`,
  },
  {
    slug: "skeleton-to-content-morph",
    title: "Skeleton to Content Morph",
    category: "Motion",
    drop: "22",
    tagline: "Skeleton bones morph smoothly into live content bounds instead of snapping out.",
    why: "Swapping a static skeleton abruptly for loaded UI makes fast apps feel jumpy; morphing shared layout bounds turns loading resolution into a fluid perceived-performance win.",
    interaction:
      "Toggle loading and each placeholder bone (icon, title, subtitle, tag, metric tiles) morphs into the real element via Motion layoutId and optical blur-to-focus reveal.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI layout-morphed loading state",
      { label: "Rare UI", href: "https://rareui.com", note: "Blur-to-focus content settle & recessed tile geometry inspired by" },
    ],
    props: [
      { name: "loading", type: "boolean", desc: "Controls whether skeleton bones or live content render." },
      { name: "title", type: "string", desc: "Loaded card heading." },
      { name: "subtitle", type: "string", desc: "Loaded card secondary line." },
      { name: "tag", type: "string", desc: "Optional pill badge shown on the right." },
      { name: "metrics", type: "MorphMetric[]", desc: "Optional array of { label, value } summary tiles." },
    ],
    usage: `import { SkeletonToContentMorph } from "@/components/ui/skeleton-to-content-morph"

export function ProfileCard({ isLoading }: { isLoading: boolean }) {
  return (
    <SkeletonToContentMorph
      loading={isLoading}
      title="Hydrogen Router"
      subtitle="99.94% healthy across 6 regions"
      tag="Live"
      metrics={[{ label: "Latency", value: "84ms" }]}
    />
  )
}`,
  },
  {
    slug: "drag-to-reorder-list",
    title: "Drag-to-Reorder List",
    category: "Motion",
    drop: "22",
    tagline: "Pointer drag and full keyboard arrow reordering with spring settle and live announcements.",
    why: "Most drag-to-reorder demos ignore keyboard users completely. Combining Motion Reorder with ArrowUp/ArrowDown controls and aria-live announcements makes priority lists genuinely shippable.",
    interaction:
      "Drag any row by pointer with subtle scale and specular shadow lift, or focus a row and press ArrowUp / ArrowDown (or use the move buttons) to reorder with spring settle.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI accessible reorderable list",
      { label: "Rare UI", href: "https://rareui.com", note: "Recessed tray & raised row tactile controls inspired by" },
    ],
    props: [
      { name: "items", type: "ReorderListItem[]", desc: "Rows with id, label, and optional meta badge." },
      { name: "onReorder", type: "(items: ReorderListItem[]) => void", desc: "Callback invoked whenever row order changes." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { DragToReorderList } from "@/components/ui/drag-to-reorder-list"

export function FallbackOrder() {
  return (
    <DragToReorderList
      items={[
        { id: "1", label: "Primary cache", meta: "12ms" },
        { id: "2", label: "Vector index", meta: "48ms" },
      ]}
    />
  )
}`,
  },
  {
    slug: "interactive-grid-pattern",
    title: "Interactive Grid Pattern",
    category: "Motion",
    drop: "22",
    tagline: "Pure inline-SVG grid matrix where cells glow radially around the cursor and ripple on click.",
    why: "Interactive grid backdrops are one of Magic UI Pro's signature hero effects, yet implementing radial falloff and click ripples cleanly in zero-dep SVG takes careful layout masking.",
    interaction:
      "Hover across the grid to illuminate surrounding cells with a radial accent falloff, and click any cell to emit a brief accent pulse. Motion fades cleanly and disables transitions under reduced motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/interactive-grid-pattern", note: "Interactive SVG grid pattern popularized by" },
    ],
    props: [
      { name: "columns", type: "number", def: "12", desc: "Number of SVG columns." },
      { name: "rows", type: "number", def: "6", desc: "Number of SVG rows." },
      { name: "children", type: "React.ReactNode", desc: "Optional foreground overlay content centered over the grid." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"

export function HeroBackdrop() {
  return (
    <InteractiveGridPattern>
      <span>Move cursor across the matrix</span>
    </InteractiveGridPattern>
  )
}`,
  },
  {
    slug: "magnifier-lens-card",
    title: "Magnifier Lens Card",
    category: "Motion",
    drop: "22",
    tagline: "Circular optical zoom lens tracking pointer movement with a pin-to-center keyboard toggle.",
    why: "Product demos and dense UI snapshots often hide fine details; an optical zoom lens lets visitors inspect micro-typography without opening a separate lightbox.",
    interaction:
      "Move the pointer across the card to steer a circular spring-tracked magnifying glass over the inner content, or click the zoom pill button for keyboard-accessible center inspection.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/lens", note: "Pointer-tracked optical lens effect popularized by" },
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Content rendered inside both base and magnified lens layers." },
      { name: "zoomFactor", type: "number", def: "1.65", desc: "Magnification scale inside the circular lens." },
      { name: "lensSize", type: "number", def: "112", desc: "Lens diameter in pixels." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { MagnifierLensCard } from "@/components/ui/magnifier-lens-card"

export function SpecPreview() {
  return (
    <MagnifierLensCard zoomFactor={1.7}>
      <div>Detailed UI or schema preview</div>
    </MagnifierLensCard>
  )
}`,
  },
  {
    slug: "code-comparison-slider",
    title: "Code Comparison Slider",
    category: "Interaction",
    drop: "22",
    tagline: "Draggable and keyboard-accessible before/after split comparator for code transformations.",
    why: "Side-by-side diffs waste horizontal space on narrow cards; a unified split slider lets users scrub directly between old and refactored code without reflowing lines.",
    interaction:
      "Drag the divider handle across the card or focus the slider and press ArrowLeft / ArrowRight (Home / End) to compare Before and After implementations smoothly.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/code-comparison", note: "Before/after code comparison pattern inspired by" },
    ],
    props: [
      { name: "beforeTitle", type: "string", def: '"Before"', desc: "Badge label for the left/before snippet." },
      { name: "afterTitle", type: "string", def: '"After"', desc: "Badge label for the right/after snippet." },
      { name: "beforeCode", type: "string", desc: "Code string shown on the before side." },
      { name: "afterCode", type: "string", desc: "Code string shown on the after side." },
      { name: "defaultPosition", type: "number", def: "52", desc: "Initial divider percentage (10–90)." },
    ],
    usage: `import { CodeComparisonSlider } from "@/components/ui/code-comparison-slider"

export function RefactorCompare() {
  return (
    <CodeComparisonSlider
      beforeCode={"const res = await fetch(url)\\nreturn res.json()"}
      afterCode={"const res = await safeFetch(url, { retries: 2 })\\nreturn schema.parse(await res.json())"}
    />
  )
}`,
  },
  {
    slug: "morphing-action-bar",
    title: "Morphing Action Bar",
    category: "Interaction",
    drop: "23",
    tagline: "Dynamic Island-style floating pill that morphs smoothly between status, progress, input, and confirmation.",
    why: "Most action toolbars open detached modals or jump width abruptly; measuring bounds via ResizeObserver lets one pill morph smoothly in place.",
    interaction:
      "Switch between Idle, Progress, inline Note input, and Done states—the pill glides to the measured width on a spring while swapping inner controls with blur-to-focus motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Motion Primitives", href: "https://motion-primitives.com/docs/toolbar-dynamic", note: "Dynamic measured-width toolbar pattern inspired by" },
      { label: "Rare UI", href: "https://rareui.com", note: "Dynamic pill geometry & blurred control swaps inspired by" },
    ],
    props: [
      { name: "mode", type: '"idle" | "progress" | "input" | "done"', desc: "Controlled pill state." },
      { name: "defaultMode", type: '"idle" | "progress" | "input" | "done"', def: '"idle"', desc: "Initial uncontrolled state." },
      { name: "onModeChange", type: '(mode: ActionBarMode) => void', desc: "Fired when internal actions transition state." },
      { name: "onSubmitNote", type: "(note: string) => void", desc: "Callback fired when inline note form submits." },
      { name: "statusText", type: "string", def: '"Ready · 3 checks"', desc: "Idle state caption." },
      { name: "progress", type: "number", def: "64", desc: "Progress percentage (0–100) shown in progress mode." },
    ],
    usage: `import { MorphingActionBar } from "@/components/ui/morphing-action-bar"

export function DeployPill() {
  return <MorphingActionBar statusText="Ready · 3 checks" progress={78} />
}`,
  },
  {
    slug: "scroll-driven-image-sequence",
    title: "Scroll-Driven Image Sequence",
    category: "Motion",
    drop: "23",
    tagline: "HiDPI canvas scrubber that plays preloaded image frames or procedural 3D geometry against scroll.",
    why: "AirPods-style frame scrubbing is normally agency-only custom code; packaging canvas preloading, DPR scaling, and reduced-motion fallbacks makes it drop-in ready.",
    interaction:
      "Scroll vertically inside the viewport to scrub across 36 canvas frames smoothly while the top frame counter and progress rail update live. Under prefers-reduced-motion, renders a crisp static keyframe.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI canvas scroll-sequence scrubber",
      { label: "Motion", href: "https://motion.dev/docs/react-use-scroll", note: "Scroll-linked progress choreography powered by" },
    ],
    props: [
      { name: "frames", type: "string[]", desc: "Optional image URLs to preload and scrub across." },
      { name: "frameCount", type: "number", def: "36", desc: "Procedural frame count when frames is omitted." },
      { name: "height", type: "number", def: "196", desc: "Optional scroll container height; omit to bind to page scroll." },
      { name: "title", type: "string", def: '"Hardware Explode"', desc: "HUD header title." },
    ],
    usage: `import { ScrollDrivenImageSequence } from "@/components/ui/scroll-driven-image-sequence"

export function ProductExplode() {
  return <ScrollDrivenImageSequence height={200} frameCount={36} title="Hardware Explode" />
}`,
  },
  {
    slug: "multi-step-onboarding-spotlight",
    title: "Multi-Step Onboarding Spotlight",
    category: "Interaction",
    drop: "23",
    tagline: "Guided product tour with an animated spotlight cutout gliding across workspace targets.",
    why: "First-run product tours usually rely on brittle third-party overlay libs; a self-contained spotlight cutout with keyboard navigation keeps onboarding native to your design system.",
    interaction:
      "Step forward or backward via Next/Back, click any target tab directly, or use ArrowLeft/ArrowRight keys—the spotlight ring glides smoothly to the measured target bounds.",
    dependencies: ["motion"],
    credits: [
      { label: "Cult UI", href: "https://cult-ui.com/docs/components/onboarding", note: "Composable onboarding step pattern inspired by" },
    ],
    props: [
      { name: "steps", type: "OnboardingSpotlightStep[]", desc: "Tour steps with id, targetLabel, title, and description." },
      { name: "defaultStep", type: "number", def: "0", desc: "Initial active step index." },
      { name: "onComplete", type: "() => void", desc: "Callback invoked when Finish is clicked on the final step." },
    ],
    usage: `import { MultiStepOnboardingSpotlight } from "@/components/ui/multi-step-onboarding-spotlight"

export function Tour() {
  return (
    <MultiStepOnboardingSpotlight
      steps={[
        { id: "1", targetLabel: "Search", title: "Command index", description: "Jump to any component with Ctrl+K." },
        { id: "2", targetLabel: "Verify", title: "Live preview", description: "Test dark and light tokens inline." },
      ]}
    />
  )
}`,
  },
  {
    slug: "multi-modal-ai-prompt-composer",
    title: "Multi-Modal AI Prompt Composer",
    category: "AI Kit",
    drop: "23",
    tagline: "Tactile obsidian AI prompt input with sliding model selector, attachment chips, and Send/Stop morph.",
    why: "Every AI chat product rebuilds model switchers, removable file chips, token counters, and Send-to-Stop button morphs from scratch.",
    interaction:
      "Switch models along a TRACK sliding pill, attach or remove file chips with blur transitions, watch estimated tokens update live, and submit via click or Cmd/Ctrl+Enter to morph Send into Stop.",
    dependencies: ["motion"],
    credits: [
      { label: "Cult UI", href: "https://cult-ui.com", note: "AI prompt composer layout & model selector pattern inspired by" },
      { label: "Rare UI", href: "https://rareui.com", note: "Obsidian recessed input well & pill token hierarchy inspired by" },
    ],
    props: [
      { name: "models", type: "string[]", def: '["Flash 4", "Hydrogen", "Audit"]', desc: "Selectable model pills." },
      { name: "initialAttachments", type: "string[]", def: '["schema.ts"]', desc: "Initial attached file chips." },
      { name: "placeholder", type: "string", desc: "Textarea placeholder string." },
      { name: "onSend", type: "(payload: PromptSubmission) => void", desc: "Callback invoked on prompt submit." },
    ],
    usage: `import { MultiModalAiPromptComposer } from "@/components/ui/multi-modal-ai-prompt-composer"

export function ChatBox() {
  return <MultiModalAiPromptComposer onSend={(payload) => console.log(payload)} />
}`,
  },
  {
    slug: "isometric-layered-mockup",
    title: "3D Isometric Layered Mockup",
    category: "Marketing",
    drop: "23",
    tagline: "Stacked translucent architecture planes that fan apart in 3D isometric perspective on hover or toggle.",
    why: "Explaining layered AI stacks or security architectures visually usually requires static PNGs; interactive CSS 3D planes stay sharp at any DPI and link directly to live specs.",
    interaction:
      "Hover or click Fan layers to separate the stacked isometric planes smoothly along the Z-axis, or click any individual plane to inspect its layer summary below.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI Pro", href: "https://pro.aceternity.com/blocks/bento-grids", note: "3D isometric layered product mockups inspired by" },
    ],
    props: [
      { name: "layers", type: "IsometricLayer[]", desc: "Ordered planes with id, title, subtitle, and optional metric." },
      { name: "defaultExpanded", type: "boolean", def: "false", desc: "Start with planes fanned apart." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { IsometricLayeredMockup } from "@/components/ui/isometric-layered-mockup"

export function StackDiagram() {
  return (
    <IsometricLayeredMockup
      layers={[
        { id: "data", title: "Vector Store", subtitle: "Hybrid cosine + BM25", metric: "14ms" },
        { id: "policy", title: "Policy Guard", subtitle: "Deterministic PII filter", metric: "0.4ms" },
      ]}
    />
  )
}`,
  },
  {
    slug: "bento-feature-showcase",
    title: "Bento Feature Showcase",
    category: "Marketing",
    drop: "23",
    tagline: "Marketing bento grid embedding live CLI terminal, radar pulse, and bezier node flow widgets.",
    why: "Pro marketing sections look alive because every bento card contains a tailored micro-visualization instead of static icons; this ships three pure-SVG/Motion widgets out of the box.",
    interaction:
      "Hover or keyboard-focus any bento card to highlight its specular rim and animate its embedded mini-widget (CLI stagger, radar pulse ring, or SVG node path flow).",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI Pro", href: "https://pro.aceternity.com/blocks/feature-sections", note: "Interactive bento feature showcase blocks inspired by" },
    ],
    props: [
      { name: "cards", type: "BentoShowcaseCard[]", desc: "Tiles with id, title, description, kind (terminal | radar | nodes), badge, and colSpan." },
      { name: "className", type: "string", desc: "Merged onto the grid container." },
    ],
    usage: `import { BentoFeatureShowcase } from "@/components/ui/bento-feature-showcase"

export function FeatureSection() {
  return (
    <BentoFeatureShowcase
      cards={[
        { id: "cli", title: "One-command install", description: "Zero runtime wrapper.", kind: "terminal", colSpan: 2 },
        { id: "rad", title: "Edge guardrails", description: "Live policy checks.", kind: "radar" },
      ]}
    />
  )
}`,
  },
  {
    slug: "parallax-layers",
    title: "Parallax Layers",
    category: "Motion",
    drop: "24",
    tagline: "Multi-depth GPU transform bands moving at distinct velocities against scroll progress.",
    why: "Marketing sites routinely break scroll performance using background-attachment or layout properties; GPU-only transform bands stay locked at 60fps.",
    interaction:
      "Scroll vertically to watch background (0.2x), mid-card (0.6x), and foreground badge (1.0x) glide at distinct spring-damped depths. Flattens cleanly under prefers-reduced-motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Motion", href: "https://motion.dev/docs/react-use-scroll", note: "Scroll-linked GPU transform layering powered by" },
    ],
    props: [
      { name: "height", type: "number", def: "196", desc: "Optional scroll viewport height; omit to bind to page scroll." },
      { name: "title", type: "string", def: '"Multi-depth parallax"', desc: "Center card heading." },
      { name: "subtitle", type: "string", def: '"GPU transforms across 3 velocity bands"', desc: "Center card subtitle." },
    ],
    usage: `import { ParallaxLayers } from "@/components/ui/parallax-layers"

export function DepthStage() {
  return <ParallaxLayers height={200} title="Layered Depth" />
}`,
  },
  {
    slug: "reveal-on-enter",
    title: "Reveal on Enter",
    category: "Motion",
    drop: "24",
    tagline: "Viewport-triggered blur-to-focus stagger with configurable direction, distance, and once-only control.",
    why: "Most hand-rolled IntersectionObserver reveals jitter or ignore reduced-motion users; packaging direction, distance, and spring stagger keeps section reveals consistent.",
    interaction:
      "Enters view via useInView and cascades items in from blur to focus along the selected travel axis (up, down, left, right).",
    dependencies: ["motion"],
    credits: [
      { label: "Motion Primitives", href: "https://motion-primitives.com", note: "Viewport blur-rise reveal primitive inspired by" },
    ],
    props: [
      { name: "items", type: "RevealItem[]", desc: "Items with id, title, and optional meta." },
      { name: "direction", type: '"up" | "down" | "left" | "right"', def: '"up"', desc: "Entrance travel direction." },
      { name: "distance", type: "number", def: "16", desc: "Initial travel offset in pixels." },
      { name: "stagger", type: "number", def: "0.08", desc: "Per-item stagger delay in seconds." },
      { name: "once", type: "boolean", def: "true", desc: "Animate only on first intersection." },
    ],
    usage: `import { RevealOnEnter } from "@/components/ui/reveal-on-enter"

export function FeatureReveal() {
  return (
    <RevealOnEnter
      direction="up"
      items={[
        { id: "1", title: "Zero primitives", meta: "14kb" },
        { id: "2", title: "Dark & light", meta: "CSS tokens" },
      ]}
    />
  )
}`,
  },
  {
    slug: "dotted-world-map",
    title: "Dotted World Map",
    category: "Marketing",
    drop: "24",
    tagline: "Zero-dependency inline SVG dot matrix world map with animated latency arcs and region hubs.",
    why: "Global infrastructure sections often pull in massive GeoJSON bundles; a deterministic inline SVG dot matrix renders instantaneously with crisp theme tokens.",
    interaction:
      "Click or focus any region marker (San Francisco, Virginia, Frankfurt, Singapore, Tokyo) to animate SVG latency arcs outward and swap the live edge latency badge.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/dotted-map", note: "SVG dotted world latency map inspired by" },
    ],
    props: [
      { name: "hubs", type: "MapHub[]", desc: "Edge markers with id, label, x, y, and latencyMs." },
      { name: "className", type: "string", desc: "Merged onto the root container." },
    ],
    usage: `import { DottedWorldMap } from "@/components/ui/dotted-world-map"

export function EdgeMesh() {
  return <DottedWorldMap />
}`,
  },
  {
    slug: "text-highlighter",
    title: "Text Highlighter",
    category: "Motion",
    drop: "24",
    tagline: "Animated accent marker sweep and hand-drawn SVG underline highlight behind emphasized phrases.",
    why: "Static highlight spans miss editorial rhythm; sweeping a translucent marker band or stroke path draws the reader's eye naturally to key claims.",
    interaction:
      "Enters view and sweeps either a translucent accent marker band (scaleX) or a curved SVG underline stroke (pathLength) behind the highlighted phrase.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/text-highlighter", note: "Animated marker & stroke text highlighter inspired by" },
    ],
    props: [
      { name: "children", type: "React.ReactNode", desc: "Phrase wrapped inside the highlight." },
      { name: "variant", type: '"marker" | "underline"', def: '"marker"', desc: "Marker background band or SVG underline stroke." },
      { name: "delay", type: "number", def: "0.08", desc: "Initial sweep delay in seconds." },
    ],
    usage: `import { TextHighlighter } from "@/components/ui/text-highlighter"

export function Claim() {
  return (
    <p>
      Ship <TextHighlighter variant="marker">zero-dependency UI</TextHighlighter> you actually own.
    </p>
  )
}`,
  },
  {
    slug: "morphing-dialog",
    title: "Morphing Dialog",
    category: "Interaction",
    drop: "24",
    tagline: "Shared layoutId trigger card that morphs smoothly into a focused modal dialog with focus restoration.",
    why: "Standard modals snap open from nowhere; morphing the trigger shell directly into the dialog preserves spatial context and feels effortless.",
    interaction:
      "Click the summary card to morph its shell, badge, and title into the dialog view while description and spec tiles unblur into focus. Press Escape, click Close, or click backdrop to morph back and restore focus.",
    dependencies: ["motion"],
    credits: [
      { label: "Motion Primitives", href: "https://motion-primitives.com/docs/morphing-dialog", note: "Composable layoutId morphing dialog inspired by" },
    ],
    props: [
      { name: "title", type: "string", desc: "Shared title shown on trigger and dialog." },
      { name: "subtitle", type: "string", desc: "Short caption shown on the trigger card." },
      { name: "badge", type: "string", desc: "Optional shared category/status pill." },
      { name: "description", type: "string", desc: "Detailed copy revealed when expanded." },
      { name: "specs", type: "{ label: string; value: string }[]", desc: "Optional key/value spec tiles inside the dialog." },
    ],
    usage: `import { MorphingDialog } from "@/components/ui/morphing-dialog"

export function ArchitectureCard() {
  return (
    <MorphingDialog
      badge="Runtime"
      title="Isolated Sandbox"
      subtitle="Click to inspect policy guarantees"
      description="Executes untrusted tool calls inside deterministic capability bounds."
      specs={[{ label: "Startup", value: "12ms" }]}
    />
  )
}`,
  },
  {
    slug: "swipeable-card-deck",
    title: "Swipeable Card Deck",
    category: "Interaction",
    drop: "24",
    tagline: "Spring-stacked triage cards supporting horizontal drag fling, arrow keys, and single-click undo.",
    why: "Prompt triage, inbox review, and mobile-first approval queues feel twice as fast with velocity-aware card flings and instant undo.",
    interaction:
      "Drag the top card left/right past threshold, press ArrowLeft/ArrowRight, or click Skip / Keep to fling cards cleanly with stack depth cascade and Undo recovery.",
    dependencies: ["motion"],
    credits: [
      { label: "Cult UI", href: "https://cult-ui.com", note: "Spring-stacked triage deck pattern inspired by" },
    ],
    props: [
      { name: "cards", type: "DeckCardItem[]", desc: "Cards with id, title, detail, and optional tag." },
      { name: "onDecision", type: '(card: DeckCardItem, direction: "keep" | "skip") => void', desc: "Callback invoked when a card is kept or skipped." },
    ],
    usage: `import { SwipeableCardDeck } from "@/components/ui/swipeable-card-deck"

export function PromptTriage() {
  return (
    <SwipeableCardDeck
      cards={[
        { id: "1", tag: "Prompt", title: "Strict JSON output", detail: "Enforce schema validation on every reply." },
      ]}
    />
  )
}`,
  },
  {
    slug: "interactive-hero-showcase",
    title: "Interactive Hero Showcase",
    category: "Marketing",
    drop: "24",
    tagline: "Compact hero block with TRACK mode tabs, blurred preview stage, and peer-push CTAs.",
    why: "Pro SaaS hero sections combine interactive mode tabs with tactile CTA choreography; this ships a self-contained drop-in hero showcase.",
    interaction:
      "Switch between Prompt, Preview, and Deploy tabs along a TRACK pill to blur-swap the headline and CLI snippet, and hover either CTA to nudge the adjacent button cleanly.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI Pro", href: "https://pro.aceternity.com/blocks/hero-sections", note: "Interactive hero showcase block inspired by" },
      { label: "Rare UI", href: "https://rareui.com", note: "Peer-push CTA choreography & blur-swap transitions inspired by" },
    ],
    props: [
      { name: "eyebrow", type: "string", def: '"Drop 24 · Registry Ready"', desc: "Top eyebrow badge text." },
      { name: "tabs", type: "HeroModeTab[]", desc: "Mode tabs with id, label, headline, command, and metric." },
    ],
    usage: `import { InteractiveHeroShowcase } from "@/components/ui/interactive-hero-showcase"

export function HeroBlock() {
  return (
    <InteractiveHeroShowcase
      tabs={[
        { id: "p", label: "Prompt", headline: "Ship AI interfaces faster", command: "npx shadcn add garnet-ui/tool-call", metric: "0 deps" },
      ]}
    />
  )
}`,
  },
  {
    slug: "pro-pricing-matrix",
    title: "Pro Pricing Matrix",
    category: "Marketing",
    drop: "24",
    tagline: "Multi-tier pricing grid with TRACK billing toggle, blurred price swaps, and featured rim elevation.",
    why: "Pricing grids are among the highest-converting marketing blocks; smooth billing toggles and focused specular rims elevate perceived product quality immediately.",
    interaction:
      "Switch between Monthly and Annual billing along a TRACK pill to blur-swap prices, and click any tier CTA to select it.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI Pro", href: "https://pro.aceternity.com/blocks", note: "Pro tiered pricing block pattern inspired by" },
    ],
    props: [
      { name: "tiers", type: "PricingTierItem[]", desc: "Tiers with id, name, monthly, annual, features, and optional featured flag." },
      { name: "annualDiscountLabel", type: "string", def: '"-20%"', desc: "Discount badge displayed beside the billing toggle." },
    ],
    usage: `import { ProPricingMatrix } from "@/components/ui/pro-pricing-matrix"

export function Pricing() {
  return (
    <ProPricingMatrix
      tiers={[
        { id: "core", name: "Core", monthly: 19, annual: 15, features: ["96 components", "MIT license"] },
        { id: "pro", name: "Team", monthly: 49, annual: 39, featured: true, features: ["Unlimited seats", "Priority support"] },
      ]}
    />
  )
}`,
  },
  {
    slug: "route-transition-wrapper",
    title: "Route Transition Wrapper",
    category: "Motion",
    drop: "25",
    tagline: "Native View Transitions API wrapper with an automatic Motion blur-fade fallback.",
    why: "Using document.startViewTransition cleanly in React App Router apps requires flushSync coordination and a safe fallback for unsupported browsers or reduced motion.",
    interaction:
      "Click between route tabs to switch views using native View Transitions (when supported) or Motion's blurred fade fallback, displaying the active transition engine badge live.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI dual-engine route transition wrapper",
      { label: "Rare UI", href: "https://rareui.com", note: "Optical blur-to-focus transition choreography inspired by" },
    ],
    props: [
      { name: "routeKey", type: "string", desc: "Controlled route key when wrapping App Router children." },
      { name: "children", type: "React.ReactNode", desc: "Active route subtree rendered when routes prop is omitted." },
      { name: "routes", type: "RouteViewItem[]", desc: "Optional built-in route views with integrated View Transitions switcher." },
      { name: "preferViewTransitions", type: "boolean", def: "true", desc: "Use native document.startViewTransition when supported." },
    ],
    usage: `import { RouteTransitionWrapper } from "@/components/ui/route-transition-wrapper"

export function AppShell({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  return <RouteTransitionWrapper routeKey={pathname}>{children}</RouteTransitionWrapper>
}`,
  },
  {
    slug: "scroll-velocity-skew",
    title: "Scroll Velocity Skew",
    category: "Motion",
    drop: "25",
    tagline: "Elements skew subtly with scroll speed and settle smoothly to rest when scrolling stops.",
    why: "Physical momentum on scroll makes feeds and showcases feel tactile, yet unbounded skew distorts text—spring-damping velocity clamps tilt cleanly.",
    interaction:
      "Scroll inside the list to watch cards tilt proportionally to real-time scroll velocity (px/s) via useVelocity and settle smoothly back to 0deg at rest.",
    dependencies: ["motion"],
    credits: [
      { label: "Motion", href: "https://motion.dev/docs/react-use-velocity", note: "Velocity-driven spring transform pattern powered by" },
    ],
    props: [
      { name: "items", type: "VelocitySkewItem[]", desc: "Cards with id, title, detail, and optional tag." },
      { name: "height", type: "number", def: "196", desc: "Optional scroll viewport height; omit to bind to page scroll." },
      { name: "maxSkew", type: "number", def: "4.5", desc: "Maximum skewY angle in degrees during fast scrolls." },
    ],
    usage: `import { ScrollVelocitySkew } from "@/components/ui/scroll-velocity-skew"

export function VelocityFeed() {
  return (
    <ScrollVelocitySkew
      items={[
        { id: "1", tag: "Motion", title: "Spring Damped", detail: "Clamped ±4.5deg skew." },
        { id: "2", tag: "GPU", title: "Composite Only", detail: "Zero layout thrash on scroll." },
      ]}
    />
  )
}`,
  },
  {
    slug: "magnetic-cursor",
    title: "Magnetic Cursor",
    category: "Motion",
    drop: "25",
    tagline: "Scoped spring pointer that locks onto interactive targets and morphs cleanly around them.",
    why: "Custom cursors often break hit-testing or hijack the entire page; scoping the magnetic ring to a stage container keeps navigation effortless while highlighting targets.",
    interaction:
      "Move the cursor across the stage and hover any target button—the spring-tracked halo smoothly morphs from a pointer dot to wrap the target bounds.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI scoped magnetic pointer",
      { label: "Rare UI", href: "https://rareui.com", note: "Magnetic spring attraction & accent halo aesthetic inspired by" },
    ],
    props: [
      { name: "targets", type: "MagneticTargetItem[]", desc: "Interactive pill targets with id and label." },
      { name: "hint", type: "string", def: '"Move cursor across targets"', desc: "Helper caption above the target buttons." },
      { name: "className", type: "string", desc: "Merged onto the stage container." },
    ],
    usage: `import { MagneticCursor } from "@/components/ui/magnetic-cursor"

export function CursorPlayground() {
  return (
    <MagneticCursor
      targets={[
        { id: "docs", label: "Explore docs" },
        { id: "cli", label: "Copy CLI" },
      ]}
    />
  )
}`,
  },
  {
    slug: "image-trail",
    title: "Image Trail",
    category: "Motion",
    drop: "26",
    tagline: "Pointer-following media cards that spawn on movement and blur-fade out behind the cursor.",
    why: "Editorial showcases and studio portfolios love pointer trails, yet raw DOM listeners spawn too many nodes and lack reduced-motion fallbacks.",
    interaction:
      "Move the pointer across the stage (or click Spawn card) to stamp rotated squircle cards at distance intervals that smoothly scale and blur out. Degrades to a clean card cycler under prefers-reduced-motion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI pointer-trail showcase",
      { label: "Rare UI", href: "https://rareui.com", note: "Squircle card stamps & blur-fade exits inspired by" },
    ],
    props: [
      { name: "items", type: "TrailMediaItem[]", desc: "Cards with id, label, and optional src image URL." },
      { name: "spawnDistance", type: "number", def: "36", desc: "Minimum pointer travel in pixels before spawning the next card." },
      { name: "maxVisible", type: "number", def: "6", desc: "Maximum concurrent stamps rendered in the trail." },
      { name: "fadeAfterMs", type: "number", def: "850", desc: "Milliseconds before each stamp exits." },
    ],
    usage: `import { ImageTrail } from "@/components/ui/image-trail"

export function StudioTrail() {
  return (
    <ImageTrail
      items={[
        { id: "1", label: "01 · Glass" },
        { id: "2", label: "02 · Grid" },
      ]}
    />
  )
}`,
  },
  {
    slug: "gooey-hover",
    title: "Gooey Hover",
    category: "Motion",
    drop: "26",
    tagline: "Liquid SVG metaball blend splitting action satellites cleanly out of a central orb.",
    why: "Gooey metaball filters create unmistakable organic motion when splitting controls out of a single trigger, provided filter IDs are scoped and disabled under reduced motion.",
    interaction:
      "Hover or click the central orb to split three satellite action nodes outward through a scoped SVG feGaussianBlur + alpha color-matrix filter, or select a satellite to update the status line.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI SVG metaball filter interaction",
      { label: "Rare UI", href: "https://rareui.com", note: "Liquid spring separation & tactile orb aesthetic inspired by" },
    ],
    props: [
      { name: "items", type: "GooeyActionItem[]", desc: "Satellite actions with id, label, and short badge text." },
      { name: "centerLabel", type: "string", def: '"Actions"', desc: "Label shown inside the central orb." },
      { name: "onSelect", type: "(id: string) => void", desc: "Callback invoked when a satellite action is clicked." },
    ],
    usage: `import { GooeyHover } from "@/components/ui/gooey-hover"

export function LiquidActions() {
  return (
    <GooeyHover
      items={[
        { id: "copy", label: "Copy source", short: "CP" },
        { id: "theme", label: "Accent token", short: "AC" },
      ]}
    />
  )
}`,
  },
  {
    slug: "animated-globe",
    title: "Animated Globe",
    category: "Motion",
    drop: "27",
    tagline: "Borderless 3D WebGL dotted world globe powered by Cobe with drag inertia, beacons, and latency arcs.",
    why: "Landing heroes and global edge sections need a floating, high-density dotted world sphere without heavy Three.js wrappers or baked-in card chrome.",
    interaction:
      "Drag anywhere on the globe to spin it with momentum inertia, pass focusId to rotate smoothly toward any coordinate beacon while great-circle arcs animate between hubs, and adapt automatically to Light/Dark mode and accent color.",
    dependencies: ["motion", "cobe"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design/docs/components/globe", note: "Cobe WebGL dotted globe pattern inspired by" },
      { label: "Cobe", href: "https://github.com/shuding/cobe", note: "5KB WebGL globe engine by Shu Ding" },
    ],
    props: [
      { name: "markers", type: "GlobeMarker[]", desc: "Location markers with id, label, lat, and lng." },
      { name: "focusId", type: "string", desc: "Optional marker id to rotate toward and connect arcs from." },
      { name: "autoRotate", type: "boolean", def: "true", desc: "Continuously rotate when idle." },
      { name: "autoRotateSpeed", type: "number", def: "0.004", desc: "Auto-spin angular speed in radians per frame." },
      { name: "mapSamples", type: "number", def: "16000", desc: "Number of WebGL world map dot samples." },
      { name: "showArcs", type: "boolean", def: "true", desc: "Draw animated great-circle arcs from the focused marker." },
    ],
    usage: `import { AnimatedGlobe } from "@/components/ui/animated-globe"

export function EdgeGlobe() {
  return (
    <div style={{ width: 420 }}>
      <AnimatedGlobe
        markers={[
          { id: "sfo", label: "San Francisco", lat: 37.77, lng: -122.41 },
          { id: "fra", label: "Frankfurt", lat: 50.11, lng: 8.68 },
          { id: "tyo", label: "Tokyo", lat: 35.68, lng: 139.69 },
        ]}
      />
    </div>
  )
}`,
  },
  {
    slug: "branch-tracker",
    title: "Branch Tracker",
    category: "Interaction",
    drop: "28",
    tagline: "Optical vernier tick ruler with spring-gliding capsule cursor and scroll-activated Standby-to-Live odometer HUD.",
    why: "Section trackers shouldn't feel like boxed cards or a generic table of contents. A calibrated vernier tick ruler whose capsule cursor glides across weighted depth ticks—paired with a HUD pill that morphs from quiet Standby to a live odometer—keeps navigation crisp, tactile, and unmistakable.",
    interaction:
      "At scroll top, the header pill sits in Standby showing the total stop count. Scroll down or select any branch row to morph the capsule into Live prev/next controls and light up the glowing accent vernier cursor as it springs smoothly to the active row while per-row micro-ticks extend to meet it.",
    dependencies: ["motion"],
    credits: [
      { label: "Path to Doomsday", href: "https://pathtodoomsday.com", note: "Scroll-activated branch counter and prev/next stepping concept inspired by" },
      { label: "Rare UI", href: "https://rareui.com", note: "Minimal typographic density and sticky container ergonomics inspired by" },
    ],
    props: [
      { name: "items", type: "BranchTrackerItem[]", desc: "Ordered branch items with id, label, and optional depth (0, 1, 2) indentation." },
      { name: "containerRef", type: "RefObject<HTMLElement | null>", desc: "Scroll container ref to observe. Omit to bind to window scroll." },
      { name: "offset", type: "number", def: "64", desc: "Focal scroll offset from container or window top in pixels." },
      { name: "indent", type: "number", def: "12", desc: "Horizontal pixel indent per depth level." },
      { name: "title", type: "string", def: '"Branch Tracker"', desc: "Compact rail header label." },
      { name: "activateOnScroll", type: "boolean", def: "true", desc: "Keep the HUD pill in quiet Standby at scroll top until scrolled or clicked." },
    ],
    usage: `import { BranchTracker } from "@/components/ui/branch-tracker"

export function PageTracker() {
  return (
    <BranchTracker
      items={[
        { id: "origin", label: "Origin", depth: 0 },
        { id: "tokens", label: "Tokens", depth: 1 },
        { id: "runtime", label: "Runtime", depth: 0 },
      ]}
    />
  )
}`,
  },
  {
    slug: "serpentine-branch-timeline",
    title: "Scroll-Driven Serpentine Branch Timeline",
    category: "Motion",
    drop: "29",
    tagline: "Alternating milestones connected by bifurcating Bezier twigs, rotating faceted diamond gems, and a comet bead.",
    why: "Rather than placing dots directly on a single vertical line, splitting curved twigs off a swaying cubic-Bezier spine into faceted diamond nodes turns a compact timeline into a true branching graph without boxed clutter.",
    interaction:
      "Scroll the tracked container or click any left/right milestone to trace the solid glowing S-curve spine with a luminous comet bead via getPointAtLength. As each fork passes, curved offshoot twigs draw outward, faceted diamond gems rotate 90 degrees into focus with an active halo, and the header pill swaps era tags with blur-to-focus motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Path to Doomsday", href: "https://pathtodoomsday.com", note: "Alternating serpentine branch offshoots inspired by" },
      { label: "Rare UI", href: "https://rareui.com", note: "Compact typographic scale and arc-length spine tracking inspired by" },
    ],
    props: [
      { name: "items", type: "SerpentineBranchItem[]", desc: "Ordered milestones with id, label, and optional concise meta tag (e.g. year)." },
      { name: "containerRef", type: "RefObject<HTMLElement | null>", desc: "Scroll container ref to observe. Omit to bind to window scroll." },
      { name: "offset", type: "number", def: "64", desc: "Focal scroll offset from container or window top in pixels." },
      { name: "title", type: "string", def: '"Branch timeline"', desc: "Compact header label." },
    ],
    usage: `import { SerpentineBranchTimeline } from "@/components/ui/serpentine-branch-timeline"

export function ReleasePath() {
  return (
    <SerpentineBranchTimeline
      items={[
        { id: "tokens", label: "Token Grid", meta: "2024" },
        { id: "motion", label: "Motion Rail", meta: "Q1" },
        { id: "sync", label: "Edge Sync", meta: "2026" },
      ]}
    />
  )
}`,
  },
  {
    slug: "scroll-docking-header",
    title: "Scroll-Docking Header",
    category: "Motion",
    drop: "30",
    tagline: "Minimal sticky hero masthead that blooms a live status and active-section capsule once scrolled past the fold.",
    why: "Crowding every launch countdown, status pill, and section label into the top navbar ruins above-the-fold typography. Keeping the masthead sparse over the hero and docking a frosted capsule only after scroll gives pages clean breathing room and persistent orientation.",
    interaction:
      "Above the scroll threshold, the header displays only the brand mark and primary CTA. Scroll past the threshold (or click Scroll past fold) to dock the frosted masthead, spring-reveal the live center capsule, swap tracked section names via blur-to-focus motion, and fill the bottom hairline progress meter.",
    dependencies: ["motion"],
    credits: [
      { label: "Path to Doomsday", href: "https://pathtodoomsday.com", note: "Hero-to-header compact docking pattern inspired by" },
    ],
    props: [
      { name: "brand", type: "string", def: '"Garnet Cloud"', desc: "Brand label shown on the left side of the masthead." },
      { name: "dockBadge", type: "string", def: '"v3.2 Live"', desc: "Compact metric or release badge inside the docked capsule." },
      { name: "ctaLabel", type: "string", def: '"Deploy"', desc: "Right-side CTA button label." },
      { name: "threshold", type: "number", def: "64", desc: "Scroll offset in pixels required before docking activates." },
      { name: "height", type: "number", desc: "Optional scrollable stage height in pixels. Omit to bind to containerRef or window." },
      { name: "sections", type: "DockingSection[]", desc: "Tracked sections whose active title swaps inside the docked pill." },
      { name: "containerRef", type: "RefObject<HTMLElement | null>", desc: "External scroll container ref when height is omitted." },
    ],
    usage: `import { ScrollDockingHeader } from "@/components/ui/scroll-docking-header"

export function LaunchBar() {
  return (
    <ScrollDockingHeader
      height={320}
      brand="Garnet Cloud"
      dockBadge="v3.2"
      sections={[
        { id: "edge", title: "Edge Routing", metric: "11ms", subtitle: "Low-latency dispatch" },
        { id: "policy", title: "Policy Checks", metric: "0.4ms", subtitle: "Schema verification" },
      ]}
    />
  )
}`,
  },
  {
    slug: "angled-media-wall",
    title: "Angled Media Wall",
    category: "Marketing",
    drop: "31",
    tagline: "Diagonal multi-row continuous poster wall masked behind a radial vignette with pause-backdrop control.",
    why: "Flat horizontal marquees look routine on marketing pages. Tilting counter-scrolling tracks behind a sculpted radial vignette creates depth and showcase energy out of the box—complete with a built-in Pause backdrop control for accessibility.",
    interaction:
      "Multi-row tiles drift diagonally in alternating directions and pause gently when hovered or when Pause backdrop is pressed. Clicking any tile promotes its title and tag into the centerpiece frosted vignette badge with blur-to-focus swap motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Path to Doomsday", href: "https://pathtodoomsday.com", note: "Tilted radial-vignette poster wall and pause-backdrop toggle inspired by" },
    ],
    props: [
      { name: "tiles", type: "MediaWallTile[]", desc: "Showcase tiles with id, title, optional tag, accent color, and optional image URL." },
      { name: "angle", type: "number", def: "-11", desc: "Diagonal tilt rotation in degrees." },
      { name: "rows", type: "2 | 3", def: "3", desc: "Number of counter-scrolling marquee tracks." },
      { name: "durationSec", type: "number", def: "28", desc: "Base animation loop duration in seconds." },
      { name: "eyebrow", type: "string", def: '"Showcase Wall"', desc: "Small uppercase label in the centerpiece badge." },
      { name: "title", type: "string", def: '"112+ Motion Primitives"', desc: "Default centerpiece headline." },
      { name: "onSelectTile", type: "(tile: MediaWallTile) => void", desc: "Called when a wall tile is clicked." },
    ],
    usage: `import { AngledMediaWall } from "@/components/ui/angled-media-wall"

export function ShowcaseWall() {
  return (
    <AngledMediaWall
      tiles={[
        { id: "1", title: "Dock", tag: "Motion", accent: "#38bdf8" },
        { id: "2", title: "Globe", tag: "WebGL", accent: "#e11d48" },
        { id: "3", title: "Tool Call", tag: "AI Kit", accent: "#3fb98a" },
      ]}
    />
  )
}`,
  },
  {
    slug: "signal-callout",
    title: "Signal Callout",
    category: "AI Kit",
    drop: "32",
    tagline: "Inline diegetic anomaly and branch link with faceted hex waveform emblem and morph-in-place trace drawer.",
    why: "Inline prerequisite hints and agent anomalies don't belong in loud full-width alert banners. A quiet pill with a living hex oscilloscope wave keeps secondary branches discoverable while unfolding trace metrics right inside its footprint.",
    interaction:
      "Displays a faceted hex bezel housing a flowing SVG oscilloscope pulse. Click the callout to morph open its recessed trace summary and structured metrics on a smooth height + blur-to-focus reveal, or trigger a deep link with onInspect / href.",
    dependencies: ["motion"],
    credits: [
      { label: "Path to Doomsday", href: "https://pathtodoomsday.com", note: "Diegetic hex-waveform branch signal link inspired by" },
    ],
    props: [
      { name: "eyebrow", type: "string", def: '"Signal detected"', desc: "Small uppercase status label above the prompt." },
      { name: "label", type: "string", desc: "Primary inline callout headline." },
      { name: "detail", type: "string", desc: "Optional expandable description revealed inside the recessed trace well." },
      { name: "metrics", type: "SignalMetric[]", desc: "Key-value telemetry pairs rendered beside the action link." },
      { name: "href", type: "string", desc: "Optional external destination URL." },
      { name: "actionLabel", type: "string", def: '"Open trace"', desc: "CTA button label inside the expanded trace drawer." },
      { name: "tone", type: '"signal" | "trace" | "amber"', def: '"signal"', desc: "Color preset for the hex emblem, pulse wave, and action button." },
      { name: "defaultOpen", type: "boolean", def: "false", desc: "Expand the trace well initially." },
      { name: "onInspect", type: "() => void", desc: "Callback invoked when inspecting or opening the trace." },
    ],
    usage: `import { SignalCallout } from "@/components/ui/signal-callout"

export function BranchHint() {
  return (
    <SignalCallout
      eyebrow="Branch Signal"
      label="Inspect upstream context fork"
      detail="An upstream schema check forked before step 03."
      metrics={[{ label: "Hop", value: "02" }, { label: "Delta", value: "14ms" }]}
    />
  )
}`,
  },
  {
    slug: "animated-node-beam",
    title: "Animated Node Beam",
    category: "Agent",
    drop: "33",
    tagline: "SVG bezier architecture diagram with traveling --accent gradient pulses.",
    why: "AI pipeline and agent topology diagrams look lifeless as static boxes. Measuring node boxes into responsive bezier curves with traveling accent pulses makes Prompt -> Policy -> Model -> Tools routing legible immediately.",
    interaction:
      "Click any source, hub, or target node to highlight all connected edges and filter traveling beam pulses. Toggle flow direction or pause via useReducedMotion() with clean static guides.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design", note: "AnimatedBeam node architecture diagram inspired by" },
    ],
    props: [
      { name: "nodes", type: "BeamNode[]", desc: "Nodes positioned across left, hub, and right diagram columns." },
      { name: "edges", type: "BeamEdge[]", desc: "Directed bezier connections with delay and curvature tuning." },
      { name: "reverse", type: "boolean", def: "false", desc: "Reverse beam pulse travel direction." },
      { name: "activeNodeId", type: "string", desc: "Controlled highlighted node ID." },
      { name: "onSelectNode", type: "(id: string) => void", desc: "Callback fired when a node is selected." },
    ],
    usage: `import { AnimatedNodeBeam } from "@/components/ui/animated-node-beam"

export function Topology() {
  return <AnimatedNodeBeam />
}`,
  },
  {
    slug: "animated-terminal",
    title: "Animated Terminal",
    category: "Marketing",
    drop: "33",
    tagline: "Obsidian CLI window that types commands and streams stepped output lines.",
    why: "Developer hero sections and install docs rely on animated terminals to show SDK and registry ergonomics before users touch a shell.",
    interaction:
      "Types the CLI command character-by-character with a blinking accent cursor, then streams output lines sequentially with blur-to-focus motion. Includes Copy and Replay buttons plus an R keyboard shortcut when focused.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design", note: "Developer CLI hero terminal sequence inspired by" },
    ],
    props: [
      { name: "command", type: "string", desc: "CLI command typed out character by character." },
      { name: "prompt", type: "string", def: '"~"', desc: "Prompt prefix rendered before the command." },
      { name: "title", type: "string", def: '"garnet-cli — zsh"', desc: "Window titlebar text." },
      { name: "lines", type: "TerminalLine[]", desc: "Stepped output lines with optional tone (muted, info, success, accent)." },
      { name: "typeSpeedMs", type: "number", def: "30", desc: "Milliseconds per typed character." },
      { name: "lineDelayMs", type: "number", def: "240", desc: "Delay between sequential output lines." },
      { name: "showControls", type: "boolean", def: "true", desc: "Show Copy and Replay actions in the titlebar." },
    ],
    usage: `import { AnimatedTerminal } from "@/components/ui/animated-terminal"

export function CliPreview() {
  return <AnimatedTerminal command="npx shadcn@latest add @garnet/button" />
}`,
  },
  {
    slug: "holographic-flip-card",
    title: "3D Flip & Holographic Card",
    category: "Motion",
    drop: "33",
    tagline: "Click-to-flip 3D pass with pointer-steered holographic foil sheen and hairline rim.",
    why: "Access passes, membership credentials, and issuing cards feel far more physical when pointer tilt drives prismatic foil reflections and clicking flips smoothly across 180deg Y-axis spring physics.",
    interaction:
      "Hover or drag pointer across the card to steer 3D tilt and prismatic foil gradients. Click or press Enter/Space to flip between the front pass face and back verification signature strip.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI", href: "https://ui.aceternity.com", note: "Pointer-steered 3D card perspective & foil sheen inspired by" },
    ],
    props: [
      { name: "title", type: "string", def: '"GARNET PASS"', desc: "Primary pass headline on front face." },
      { name: "eyebrow", type: "string", def: '"Edge Tier · 2026"', desc: "Small uppercase tier badge." },
      { name: "holder", type: "string", def: '"Ritik Chawla"', desc: "Pass holder name." },
      { name: "serial", type: "string", def: '"GRN •••• 4092"', desc: "Masked serial identifier." },
      { name: "secretCode", type: "string", def: '"KEY-9F4A"', desc: "Back-face verification token badge." },
      { name: "flipped", type: "boolean", desc: "Controlled 3D flipped state." },
      { name: "onFlipChange", type: "(flipped: boolean) => void", desc: "Called when flipped state toggles." },
    ],
    usage: `import { HolographicFlipCard } from "@/components/ui/holographic-flip-card"

export function PassCard() {
  return <HolographicFlipCard title="GARNET PASS" holder="Garnet Labs" />
}`,
  },
  {
    slug: "glyph-matrix-card",
    title: "Canvas Pixel / Glyph Matrix",
    category: "Motion",
    drop: "33",
    tagline: "HiDPI canvas glyph and pixel matrix rippling outward in --accent with floating callout.",
    why: "Security badges, key vaults, and AI compute cards come alive with a lightweight 60fps HTML5 canvas matrix that highlights cells radially around the pointer.",
    interaction:
      "Move the pointer across the matrix to illuminate nearby glyphs or pixels in --accent; click anywhere inside to launch an expanding radial shockwave ripple. Switch between glyphs, pixels, and binary modes cleanly.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI", href: "https://ui.aceternity.com", note: "Evervault-style canvas glyph reveal inspired by" },
    ],
    props: [
      { name: "label", type: "string", def: '"GARNET_SEED"', desc: "Primary callout label inside the frosted center pill." },
      { name: "sublabel", type: "string", def: '"Hover or tap to ripple"', desc: "Secondary helper text beside the badge." },
      { name: "mode", type: '"glyphs" | "pixels" | "binary"', def: '"glyphs"', desc: "Cell rendering style on the HiDPI canvas." },
    ],
    usage: `import { GlyphMatrixCard } from "@/components/ui/glyph-matrix-card"

export function KeyVault() {
  return <GlyphMatrixCard label="SHA-256 VAULT" mode="glyphs" />
}`,
  },
  {
    slug: "voice-waveform",
    title: "Voice & Audio Waveform Visualizer",
    category: "AI Kit",
    drop: "34",
    tagline: "Concentric vocal iris paired with fluid harmonic ribbons and hairline spectrum filaments.",
    why: "Voice agents need fluid, organic acoustic feedback across idle, listening, thinking, and speaking turns — without blocky equalizer bars or heavy external audio libraries.",
    interaction:
      "Switch between listening, thinking, speaking, and standby states to watch the concentric vocal iris and HiDPI canvas smoothly cross-fade envelopes. Toggle between Wave (layered harmonic splines) and Needles (36 hairline filaments with drifting phosphor peak caps) directly in the header, or pass a live Web Audio AnalyserNode.",
    dependencies: ["motion"],
    credits: [
      "Concentric vocal iris & harmonic ribbons inspired by OpenAI Realtime and ElevenLabs voice interfaces",
    ],
    props: [
      { name: "state", type: '"idle" | "listening" | "thinking" | "speaking"', def: '"speaking"', desc: "Controls simulated acoustic cadence, speech envelope, and iris tone." },
      { name: "variant", type: '"wave" | "spectrum"', def: '"wave"', desc: "Renders layered harmonic spline ribbons or 36 hairline spectrum filaments." },
      { name: "analyser", type: "AnalyserNode | null", def: "null", desc: "Optional Web Audio AnalyserNode for live FFT audio input." },
      { name: "barCount", type: "number", def: "36", desc: "Number of hairline filaments rendered in spectrum mode." },
      { name: "caption", type: "string", desc: "Custom status subtitle overriding the default state caption." },
      { name: "onVariantChange", type: '(variant: "wave" | "spectrum") => void', desc: "Called when switching visualization mode." },
    ],
    usage: `import { VoiceWaveform } from "@/components/ui/voice-waveform"

export function VoiceAgent() {
  return <VoiceWaveform state="speaking" />
}`,
  },
  {
    slug: "stacked-notification-pile",
    title: "Stacked Notification / Card Pile",
    category: "Interaction",
    drop: "34",
    tagline: "Depth-stacked 3-card inbox pile that fans open into a scrollable feed with spring physics.",
    why: "Notification centers overwhelm compact surfaces when rendered permanently expanded. Stacking up to three depth-scaled cards keeps noise minimal while still inviting a smooth tactile fan-out.",
    interaction:
      "Click the stacked card deck or Fan out button to expand notifications into a scrollable feed with individual dismiss actions and Reset recovery; click Collapse to fold back into the 3-card depth stack.",
    dependencies: ["motion"],
    credits: [
      "Depth-stacked notification pile interaction inspired by Apple iOS stacks and Linear inbox updates",
    ],
    props: [
      { name: "items", type: "PileNotification[]", desc: "Notifications with id, title, body, time, tag, and unread status." },
      { name: "heading", type: "string", def: '"Inbox"', desc: "Header label beside the notification count pill." },
      { name: "defaultExpanded", type: "boolean", def: "false", desc: "Start fanned out in list view." },
      { name: "onDismiss", type: "(id: string) => void", desc: "Called when a notification is dismissed." },
    ],
    usage: `import { StackedNotificationPile } from "@/components/ui/stacked-notification-pile"

export function Alerts() {
  return <StackedNotificationPile heading="Deploy Alerts" />
}`,
  },
  {
    slug: "resizable-split-panes",
    title: "Resizable Split Panes",
    category: "Interaction",
    drop: "34",
    tagline: "Pointer + keyboard draggable split divider with snap presets and zero external package.",
    why: "IDE previews, artifact viewers, and side-by-side diffs need responsive split panes without pulling heavy allotment dependencies into user bundles.",
    interaction:
      "Drag the center handle smoothly with pointer capture, use ArrowLeft/ArrowRight (or Shift+Arrows, Home, End) for accessible keyboard sizing, double-click the handle to center at 50/50, or pick 30/70, 50/50, and 70/30 quick presets.",
    dependencies: ["motion"],
    credits: [
      "IDE artifact split-pane ergonomics inspired by Cursor and Claude Artifacts",
    ],
    props: [
      { name: "defaultSplit", type: "number", def: "44", desc: "Initial left pane width percentage." },
      { name: "minSplit", type: "number", def: "20", desc: "Minimum left pane percentage." },
      { name: "maxSplit", type: "number", def: "80", desc: "Maximum left pane percentage." },
      { name: "leftTitle", type: "string", def: '"Explorer"', desc: "Header label for left pane." },
      { name: "rightTitle", type: "string", def: '"Preview"', desc: "Header label for right pane." },
      { name: "showPresets", type: "boolean", def: "true", desc: "Show live percentage readout and quick snap preset buttons." },
      { name: "onSplitChange", type: "(percent: number) => void", desc: "Called whenever split width changes." },
    ],
    usage: `import { ResizableSplitPanes } from "@/components/ui/resizable-split-panes"

export function Workspace() {
  return <ResizableSplitPanes defaultSplit={40} />
}`,
  },
  {
    slug: "confetti-burst",
    title: "Confetti / Particle Burst",
    category: "Interaction",
    drop: "34",
    tagline: "Lightweight HiDPI canvas particle burst triggered on action confirmation or state changes.",
    why: "Onboarding milestones, payments, and successful deployments deserve crisp tactile celebration without pulling multi-kilobyte global confetti libraries.",
    interaction:
      "Click the primary action button or increment the trigger prop to emit gravity-driven confetti ribbons in --accent and status hues. Under prefers-reduced-motion, particles are omitted cleanly while preserving the tactile state transition.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — lightweight canvas celebration burst for deploy and payment completion",
    ],
    props: [
      { name: "label", type: "string", def: '"Complete Deploy"', desc: "Default CTA button label." },
      { name: "successLabel", type: "string", def: '"Deployed!"', desc: "Temporary confirmation label shown after burst." },
      { name: "trigger", type: "number", def: "0", desc: "Incrementing counter to fire bursts programmatically." },
      { name: "particleCount", type: "number", def: "44", desc: "Number of particles emitted per burst." },
      { name: "onBurst", type: "() => void", desc: "Callback invoked on every triggered burst." },
    ],
    usage: `import { ConfettiBurst } from "@/components/ui/confetti-burst"

export function ReleaseGate() {
  return <ConfettiBurst label="Ship Release" successLabel="Shipped!" />
}`,
  },
  {
    slug: "scroll-text-reveal",
    title: "Scroll Text Reveal",
    category: "Motion",
    drop: "35",
    tagline: "Paragraph words scrub sequentially from muted 20% opacity to crisp 100% --fg.",
    why: "Product manifestos and narrative sections read far better when typography illuminates progressively with the reader's scroll position instead of dumping a flat block of text.",
    interaction:
      "Scroll inside the viewport (or bind to page scroll with useWindowScroll) to scrub each word smoothly from 20% opacity to 100%. Use the top-right Scrub/Top button for one-click previewing. Add sticky to pin the block to the viewport while the page scrolls through it, so the paragraph holds still and only the words change. Renders fully legible at 100% opacity under prefers-reduced-motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Magic UI", href: "https://magicui.design", note: "Word-by-word scroll opacity scrub inspired by" },
    ],
    props: [
      { name: "text", type: "string", desc: "Narrative paragraph to scrub word-by-word." },
      { name: "eyebrow", type: "string", def: '"Scroll to reveal"', desc: "Small header label above progress track." },
      { name: "height", type: "number", def: "190", desc: "Inner scrollable viewport height in pixels." },
      { name: "useWindowScroll", type: "boolean", def: "false", desc: "Bind scrub progress to window scroll instead of internal container." },
      { name: "sticky", type: "boolean", def: "false", desc: "Pin the paragraph to the viewport while the page scrolls through it. Needs useWindowScroll." },
      { name: "scrubLength", type: "number | string", def: '"180vh"', desc: "How much page scroll the pinned scrub takes." },
      { name: "stickyTop", type: "number", def: "96", desc: "Distance from the top of the viewport while pinned, in px." },
          { name: "granularity", type: '"word" | "char"', desc: "What scrubs in at a time. Defaults to word; char gives the slower editorial reveal, at one element per character." },
    ],
    usage: `import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal"

export function Manifesto() {
  return <ScrollTextReveal text="Interface motion should feel tactile, restrained, and intentional." />
}`,
  },
  {
    slug: "milestone-beam-timeline",
    title: "Scroll Milestone Beam Timeline",
    category: "Motion",
    drop: "35",
    tagline: "Vertical changelog timeline where a glowing --accent beam fills down the rail as milestones enter.",
    why: "Product changelogs and multi-quarter roadmaps benefit from a living vertical spine that tracks reader progress instead of static bullet lists.",
    interaction:
      "Scroll through milestones or click any changelog card to glide the glowing --accent beam smoothly down the vertical rail and activate milestone nodes along the way.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI", href: "https://ui.aceternity.com", note: "Scroll-filled vertical beam roadmap inspired by" },
    ],
    props: [
      { name: "milestones", type: "MilestoneEntry[]", desc: "Ordered milestones with id, version badge, title, and summary." },
      { name: "height", type: "number", def: "204", desc: "Viewport scroll container height in pixels." },
    ],
    usage: `import { MilestoneBeamTimeline } from "@/components/ui/milestone-beam-timeline"

export function Roadmap() {
  return <MilestoneBeamTimeline />
}`,
  },
  {
    slug: "aurora-beams",
    title: "Aurora & Background Beams",
    category: "Marketing",
    drop: "35",
    tagline: "Organic --accent aurora ribbons layered with diagonal SVG beam streaks for hero backdrops.",
    why: "SaaS hero banners need atmospheric depth without heavy WebGL shaders. Pure CSS blurred aurora gradients plus angled SVG beam streaks deliver crisp landing backdrops at minimal cost.",
    interaction:
      "Renders slowly drifting radial aurora clouds over a masked dot grid while angled SVG beam streaks travel across the frame. Toggle calm vs vivid intensity and automatically freeze ambient drift under prefers-reduced-motion.",
    dependencies: ["motion"],
    credits: [
      { label: "Aceternity UI", href: "https://ui.aceternity.com", note: "Aurora & diagonal SVG background beam backdrop inspired by" },
    ],
    props: [
      { name: "eyebrow", type: "string", def: '"Atmospheric Hero"', desc: "Small pill badge above hero headline." },
      { name: "title", type: "string", def: '"Motion baked into light"', desc: "Centered headline over the aurora backdrop." },
      { name: "subtitle", type: "string", desc: "Supporting copy below the headline." },
      { name: "intensity", type: '"calm" | "vivid"', def: '"vivid"', desc: "Controls aurora opacity and visual contrast." },
      { name: "children", type: "React.ReactNode", desc: "Optional custom overlay content." },
    ],
    usage: `import { AuroraBeams } from "@/components/ui/aurora-beams"

export function HeroBackdrop() {
  return <AuroraBeams title="Build with tactile depth" />
}`,
  },
  {
    slug: "sonar-radar-sweep",
    title: "Sonar Radar Sweep",
    category: "Governance",
    drop: "35",
    tagline: "Rotating concentric governance and edge radar with interactive telemetry blips.",
    why: "Security monitors and regional edge routers benefit from an intuitive spatial sweep where operators can inspect active alerts and node latencies directly in place.",
    interaction:
      "A smooth 360deg conic sweep scans across concentric rings while edge blips indicate nominal, alert, or mitigated status. Click any radar blip to inspect its region, latency, and status with blur-to-focus swap motion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — governance & edge observability radar HUD",
    ],
    props: [
      { name: "blips", type: "RadarBlip[]", desc: "Radar markers with id, label, region, latency, status, and x/y percent coordinates." },
      { name: "defaultSelectedId", type: "string", desc: "Initially selected node ID in the telemetry readout." },
      { name: "title", type: "string", def: '"Edge Telemetry"', desc: "Top-left scope title." },
      { name: "onSelectBlip", type: "(blip: RadarBlip) => void", desc: "Called when a radar blip is clicked." },
    ],
    usage: `import { SonarRadarSweep } from "@/components/ui/sonar-radar-sweep"

export function EdgeScope() {
  return <SonarRadarSweep />
}`,
  },
  {
    slug: "dynamic-island-pill",
    title: "Dynamic Island Pill",
    category: "Motion",
    drop: "36",
    tagline: "Hairline layout-morphing status capsule expanding seamlessly across system states.",
    why: "Status pills shouldn't spawn disconnected modals. Morphing a single pill across idle, syncing, playback, and alert inside its own footprint preserves spatial continuity.",
    interaction:
      "Click the pill to expand or collapse inline telemetry. Click the cycle button (or pass the controlled mode prop) to morph dimensions and swap optical status via motion layout springs.",
    dependencies: ["motion"],
    credits: [
      { label: "Skiper UI", href: "https://skiper-ui.com", note: "Dynamic Island state morphing inspired by" },
      "Apple Dynamic Island spatial capsule choreography",
    ],
    props: [
      { name: "mode", type: '"idle" | "syncing" | "playback" | "alert"', desc: "Controlled capsule state." },
      { name: "defaultExpanded", type: "boolean", def: "false", desc: "Start with inline telemetry expanded." },
      { name: "onModeChange", type: "(mode: IslandMode) => void", desc: "Callback when state cycles." },
    ],
    usage: `import { DynamicIslandPill } from "@/components/ui/dynamic-island-pill"

export function StatusIsland() {
  return <DynamicIslandPill />
}`,
  },
  {
    slug: "morph-view-drawer",
    title: "Multi-View Morph Drawer",
    category: "Interaction",
    drop: "36",
    tagline: "Zero-dependency height-morphing nested stack drawer with optical blur navigation.",
    why: "Nested settings and confirmation flows feel disjointed when routing full pages. Measuring child height with ResizeObserver while sliding views horizontally keeps transitions tactile without Vaul.",
    interaction:
      "Navigate between Workspace Controls, Signing Keys, and Recovery Seed. Container height springs smoothly to each view's natural height while content slides and unblurs.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Family-app multi-view morphing stack inspired by" },
    ],
    props: [
      { name: "defaultView", type: '"root" | "security" | "recovery"', def: '"root"', desc: "Initial stack view." },
      { name: "onViewChange", type: "(view: MorphViewId) => void", desc: "Called when navigating between views." },
    ],
    usage: `import { MorphViewDrawer } from "@/components/ui/morph-view-drawer"

export function AccountSheet() {
  return <MorphViewDrawer />
}`,
  },
  {
    slug: "folder-drawer",
    title: "Interactive 3D File Folder",
    category: "Interaction",
    drop: "36",
    tagline: "Hairline folder silhouette whose sheets fan upward on hover and pop open on click.",
    why: "File bundles and asset kits read better as physical folders that reveal their contents on hover rather than static rows.",
    interaction:
      "Hover the folder to tilt its front flap and fan three stacked sheets upward; click to open the interactive file index below.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "3D peeking folder interaction inspired by" },
    ],
    props: [
      { name: "label", type: "string", def: '"design-system"', desc: "Label printed on the folder cover." },
      { name: "files", type: "FolderFile[]", desc: "File entries with id, name, and size." },
      { name: "defaultOpen", type: "boolean", def: "false", desc: "Start with folder file index expanded." },
      { name: "onSelectFile", type: "(file: FolderFile) => void", desc: "Callback when a file row is clicked." },
    ],
    usage: `import { FolderDrawer } from "@/components/ui/folder-drawer"

export function ProjectFolder() {
  return <FolderDrawer label="tokens" />
}`,
  },
  {
    slug: "orbit-dial-list",
    title: "Radial Orbit Dial List",
    category: "Motion",
    drop: "36",
    tagline: "Concentric tuning arc rotating items onto an --accent diamond pointer one detent at a time.",
    why: "Small ordered option lists gain tactile focus when arranged along a shallow radial arc that brings the active choice directly onto the reading axis.",
    interaction:
      "Click any item, scroll the mouse wheel, or press ArrowUp/ArrowDown to orbit choices along the concentric arc with spring detents.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Orbit tuning list interaction inspired by" },
    ],
    props: [
      { name: "items", type: "OrbitItem[]", desc: "Ordered options with id, label, and optional mono meta." },
      { name: "defaultIndex", type: "number", def: "2", desc: "Initially centered item index." },
      { name: "onSelect", type: "(item: OrbitItem, index: number) => void", desc: "Called when the active item changes." },
    ],
    usage: `import { OrbitDialList } from "@/components/ui/orbit-dial-list"

export function DialMenu() {
  return <OrbitDialList />
}`,
  },
  {
    slug: "rotary-scrubber",
    title: "Tactile Rotary Scrubber",
    category: "Interaction",
    drop: "37",
    tagline: "Angular hairline jog-wheel with degree ticks, --accent arc sweep, and drag + keyboard scrub.",
    why: "LLM temperature, playback gain, and frame multipliers feel clunky on thin horizontal sliders. A compact angular jog-wheel packs precision scrubbing into a single focal footprint.",
    interaction:
      "Drag vertically over the dial, scroll the mouse wheel, or use Arrow keys (Shift for 4x step, Home/End for bounds) to adjust the value across calibrated SVG ticks.",
    dependencies: ["motion"],
    credits: [
      "Precision rotary hardware aesthetic inspired by Teenage Engineering and Motion+",
    ],
    props: [
      { name: "label", type: "string", def: '"Temperature"', desc: "Parameter title below the dial." },
      { name: "min", type: "number", def: "0", desc: "Minimum numeric bound." },
      { name: "max", type: "number", def: "2", desc: "Maximum numeric bound." },
      { name: "step", type: "number", def: "0.05", desc: "Increment snap resolution." },
      { name: "defaultValue", type: "number", def: "0.7", desc: "Initial parameter value." },
      { name: "unit", type: "string", def: '""', desc: "Optional suffix printed beside the value." },
      { name: "onValueChange", type: "(value: number) => void", desc: "Called whenever value updates." },
    ],
    usage: `import { RotaryScrubber } from "@/components/ui/rotary-scrubber"

export function TempControl() {
  return <RotaryScrubber label="Temperature" min={0} max={2} step={0.05} />
}`,
  },
  {
    slug: "proximity-index-rail",
    title: "Proximity Index Rail",
    category: "Motion",
    drop: "37",
    tagline: "Borderless vertical section rail whose ticks and labels swell along a Gaussian pointer curve.",
    why: "Long specification pages and index rails become effortlessly scannable when pointer proximity physically magnifies the hovered region on a smooth spring curve.",
    interaction:
      "Glide the pointer vertically over the rail to bend adjacent tick bars and labels smoothly outward; click any section to pin active focus.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Gaussian proximity rail motion inspired by" },
    ],
    props: [
      { name: "sections", type: "ProximitySection[]", desc: "Index rows with id, label, and short code." },
      { name: "defaultActiveId", type: "string", def: '"s3"', desc: "Initially pinned active row ID." },
      { name: "onSelect", type: "(section: ProximitySection) => void", desc: "Called when a section row is clicked." },
    ],
    usage: `import { ProximityIndexRail } from "@/components/ui/proximity-index-rail"

export function IndexNav() {
  return <ProximityIndexRail />
}`,
  },
  {
    slug: "pixel-diffusion-reveal",
    title: "Pixel Diffusion Reveal",
    category: "AI Kit",
    drop: "37",
    tagline: "Ordered pixel noise diffusion curtain dissolving tile-by-tile into resolved AI artwork.",
    why: "AI image placeholders shouldn't jump starkly from grey rectangles to finished renders. Simulating ordered cell denoising gives users clear visual progress.",
    interaction:
      "Watch ordered noise cells shimmer along the active diffusion edge in --accent before dissolving cleanly into crisp layered media; click Diffuse to replay anytime.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Ordered grid reveal transition inspired by" },
    ],
    props: [
      { name: "title", type: "string", def: '"Edge Horizon"', desc: "Headline displayed inside the resolved composition." },
      { name: "caption", type: "string", def: '"1024 × 640 · Diffusion step 24/24"', desc: "Monospace generation metadata." },
      { name: "durationMs", type: "number", def: "1500", desc: "Total diffusion reveal duration in milliseconds." },
    ],
    usage: `import { PixelDiffusionReveal } from "@/components/ui/pixel-diffusion-reveal"

export function RenderSlot() {
  return <PixelDiffusionReveal title="Generated Frame" />
}`,
  },
  {
    slug: "gravity-tag-pile",
    title: "Kinetic Gravity Tag Pile",
    category: "Motion",
    drop: "37",
    tagline: "Lightweight 2D gravity physics sandbox where hairline tag pills drop and scatter on tap.",
    why: "Hero feature tags and technology stacks stand out immediately when physics lets badges settle naturally and scatter playfully on pointer interaction — without heavy Matter.js bundles.",
    interaction:
      "Tags drop into a settled pile at the bottom boundary. Click anywhere inside the field to impart an upward radial impulse, or click Drop to re-run.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Kinetic falling physics pill sandbox inspired by" },
    ],
    props: [
      { name: "tags", type: "string[]", desc: "Array of short keyword tags simulated inside the collision bounds." },
    ],
    usage: `import { GravityTagPile } from "@/components/ui/gravity-tag-pile"

export function StackSandbox() {
  return <GravityTagPile tags={["Motion", "Tokens", "WebGL", "Edge"]} />
}`,
  },
  {
    slug: "renewal-ledger-calendar",
    title: "Renewal Ledger Calendar",
    category: "Governance",
    drop: "38",
    tagline: "Compact hairline month grid marking scheduled renewals and audits with inline ledger inspection.",
    why: "SaaS governance and billing consoles need at-a-glance date markers tied cleanly to per-day line items without sprawling full-page calendar tables.",
    interaction:
      "Click any marked date dot to swap the inline ledger row below smoothly with blur-to-focus motion showing vendor, audit window, and cost.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Minimal subscription dot calendar inspired by" },
    ],
    props: [
      { name: "monthLabel", type: "string", def: '"December 2026"', desc: "Calendar header month/year label." },
      { name: "events", type: "RenewalEvent[]", desc: "Scheduled events mapped to day numbers with title, amount, and tone." },
      { name: "startOffset", type: "number", def: "2", desc: "Leading weekday padding cells (0-6)." },
      { name: "daysInMonth", type: "number", def: "31", desc: "Total days rendered in the month grid." },
    ],
    usage: `import { RenewalLedgerCalendar } from "@/components/ui/renewal-ledger-calendar"

export function BillingGrid() {
  return <RenewalLedgerCalendar />
}`,
  },
  {
    slug: "waitlist-envelope",
    title: "Sealable Waitlist Envelope",
    category: "Marketing",
    drop: "38",
    tagline: "Inline email input tucked inside a hairline envelope that folds shut with an --accent diamond seal.",
    why: "Waitlist forms feel routine when they only swap text on submit. Folding a literal hairline envelope flap and stamping a diamond wax seal creates an unforgettable conversion moment.",
    interaction:
      "Enter any email and press Join to fold the SVG envelope flap shut with an --accent seal and display queue confirmation; click Edit to reopen cleanly.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Waitlist envelope sealing micro-interaction inspired by" },
    ],
    props: [
      { name: "placeholder", type: "string", def: '"you@domain.com"', desc: "Email input placeholder." },
      { name: "queueNumber", type: "string", def: '"#412"', desc: "Confirmation ticket identifier printed after seal." },
      { name: "onSubmitEmail", type: "(email: string) => void", desc: "Called when the waitlist form submits." },
    ],
    usage: `import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"

export function WaitlistSignup() {
  return <WaitlistEnvelope queueNumber="#108" />
}`,
  },
  {
    slug: "step-story-player",
    title: "Adaptive Step Story Player",
    category: "Marketing",
    drop: "38",
    tagline: "Segmented hairline progress track whose active step stretches into a self-filling play/pause capsule.",
    why: "Product tours and feature walkthroughs feel natural when the active progress indicator physically expands to host playback progress while idle steps collapse into slender dashes.",
    interaction:
      "Let steps auto-advance along the expanding accent bar, pause/resume anytime, or click any segment capsule to jump immediately with blur-to-focus caption swaps.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Apple-style expanding step player inspired by" },
    ],
    props: [
      { name: "steps", type: "StoryStep[]", desc: "Ordered walkthrough steps with id, tag, title, and detail." },
      { name: "stepDurationMs", type: "number", def: "3200", desc: "Duration per step in milliseconds when playing." },
    ],
    usage: `import { StepStoryPlayer } from "@/components/ui/step-story-player"

export function FeatureTour() {
  return <StepStoryPlayer />
}`,
  },
  {
    slug: "reaction-tapback",
    title: "Buoyant Reaction Tapback",
    category: "Interaction",
    drop: "38",
    tagline: "Hairline reaction trigger opening a glyph tray that launches buoyant fading particles upward.",
    why: "Inline feedback in docs, changelogs, and agent outputs feels alive when each click sends a tactile floating symbol drifting upward without cluttering the bar.",
    interaction:
      "Click any symbol in the hairline tray to increment its live counter and emit a buoyant curved particle fading upward.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Floating tapback reaction emission inspired by" },
    ],
    props: [
      { name: "options", type: "TapbackOption[]", desc: "Reaction choices with id, glyph, and accessible label." },
    ],
    usage: `import { ReactionTapback } from "@/components/ui/reaction-tapback"

export function FeedbackPill() {
  return <ReactionTapback />
}`,
  },
  {
    slug: "presence-cursors",
    title: "Multiplayer Presence Cursors",
    category: "Motion",
    drop: "39",
    tagline: "Smoothly interpolated 60fps collaborative cursors with name badges and idle fade.",
    why: "Every collaborative canvas or editor needs multi-user pointer presence, and smoothing sparse network coordinates without spring jitter is subtle to build cleanly.",
    interaction:
      "Simulates sparse collaborative updates across multiple teammates, interpolating coordinates on tuned spring physics while fading idle cursors gently.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — collaborative canvas cursor presence indicator",
    ],
    props: [
      { name: "users", type: "PresenceUser[]", desc: "Teammates with id, name, color, and active status label." },
    ],
    usage: `import { PresenceCursors } from "@/components/ui/presence-cursors"

export function CollabSurface() {
  return <PresenceCursors />
}`,
  },
  {
    slug: "spring-bottom-sheet",
    title: "Spring Bottom Sheet",
    category: "Interaction",
    drop: "39",
    tagline: "Velocity-aware draggable sheet with snap detents and scaled backdrop chrome.",
    why: "Mobile-native bottom sheets rely on velocity threshold flicks and receding underlying surfaces — distinct from centered modals and nested stack drawers.",
    interaction:
      "Drag vertically along the hairline grab handle, tap Peek / Full / Close detents, or flick downward to dismiss while watching the underlying screen scale cleanly back to 100%.",
    dependencies: ["motion"],
    credits: [
      "iOS velocity-detent mobile sheet interaction",
    ],
    props: [
      { name: "defaultDetent", type: '"closed" | "peek" | "full"', def: '"peek"', desc: "Initial snap detent state." },
      { name: "title", type: "string", def: '"Deployment Options"', desc: "Sheet header title." },
    ],
    usage: `import { SpringBottomSheet } from "@/components/ui/spring-bottom-sheet"

export function MobileActions() {
  return <SpringBottomSheet />
}`,
  },
  {
    slug: "route-loading-bar",
    title: "Route Loading Bar",
    category: "Motion",
    drop: "39",
    tagline: "Minimalist 2px top progress bar easing toward 90% and snapping out on hydration.",
    why: "Page transition animations handle exits/enters but leave dead air during slow data fetches. An asymptotic top progress bar provides instant navigation feedback.",
    interaction:
      "Trigger Navigate to watch the hairline --accent beam trickle smoothly toward 90%, then snap to 100% and dissolve as the route settles.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — navigation progress indicator pairing with Route Transition Wrapper",
    ],
    props: [
      { name: "status", type: '"idle" | "loading" | "complete"', desc: "Controlled route loading state." },
    ],
    usage: `import { RouteLoadingBar } from "@/components/ui/route-loading-bar"

export function TopProgress() {
  return <RouteLoadingBar status="loading" />
}`,
  },
  {
    slug: "zoom-pan-canvas",
    title: "Pinch-Zoom Pan Canvas",
    category: "Interaction",
    drop: "39",
    tagline: "Gesture viewport with wheel zoom, pointer drag pan, double-click reset, and bounds clamping.",
    why: "Org charts, architecture diagrams, and node topologies become impractical without native zoom/pan controls that fit inside tight component cards.",
    interaction:
      "Drag anywhere to pan across the dotted workspace, scroll to zoom smoothly between 65% and 220%, or use +, −, Reset, and double-click controls.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — lightweight gesture pan/zoom stage",
    ],
    props: [
      { name: "minZoom", type: "number", def: "0.65", desc: "Minimum zoom multiplier." },
      { name: "maxZoom", type: "number", def: "2.2", desc: "Maximum zoom multiplier." },
      { name: "children", type: "React.ReactNode", desc: "Custom diagram or canvas content." },
    ],
    usage: `import { ZoomPanCanvas } from "@/components/ui/zoom-pan-canvas"

export function DiagramViewport() {
  return <ZoomPanCanvas />
}`,
  },
  {
    slug: "drag-select-box",
    title: "Drag-to-Select Box",
    category: "Interaction",
    drop: "40",
    tagline: "Rubber-band selection marquee over a grid of items with Shift additive support.",
    why: "Desktop-class grids and asset browsers rely on marquee lasso drag selection that almost no headless React UI kit includes cleanly.",
    interaction:
      "Drag across the file tiles to draw a live dashed selection marquee and highlight intersecting cells; hold Shift to append cleanly.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — desktop-grade marquee rubber-band grid selection",
    ],
    props: [
      { name: "items", type: "SelectItem[]", desc: "Selectable tiles rendered in the grid." },
    ],
    usage: `import { DragSelectBox } from "@/components/ui/drag-select-box"

export function AssetGrid() {
  return <DragSelectBox />
}`,
  },
  {
    slug: "pull-to-refresh",
    title: "Pull to Refresh",
    category: "Interaction",
    drop: "40",
    tagline: "Elastic top overscroll threshold ring that arms and settles smoothly into sync.",
    why: "Mobile web feeds feel flat when reload requires hunting a header button. A damped drag-down ring brings native overscroll ergonomics directly to React lists.",
    interaction:
      "Drag the list downward past the 46px threshold to fill and arm the circular --accent ring (or click Simulate pull), then release to sync and spring back.",
    dependencies: ["motion"],
    credits: [
      "Native iOS pull-to-refresh overscroll physics",
    ],
    props: [
      { name: "threshold", type: "number", def: "46", desc: "Pull distance in pixels required to arm refresh." },
      { name: "onRefresh", type: "() => Promise<void> | void", desc: "Async or sync refresh handler." },
    ],
    usage: `import { PullToRefresh } from "@/components/ui/pull-to-refresh"

export function Feed() {
  return <PullToRefresh />
}`,
  },
  {
    slug: "activity-heatmap",
    title: "Activity Heatmap Fill",
    category: "Motion",
    drop: "40",
    tagline: "Contribution matrix whose cells wave-fill diagonally on mount with live hover telemetry.",
    why: "Developer streaks, quota burn, and engagement logs communicate density immediately through staggered tonal grid matrices.",
    interaction:
      "Cells fill progressively along a diagonal wave on mount or Replay click; hover or focus any square to inspect its exact day index and event count.",
    dependencies: ["motion"],
    credits: [
      "GitHub contribution graph wave reveal pattern",
    ],
    props: [
      { name: "cols", type: "number", def: "14", desc: "Number of week columns." },
      { name: "rows", type: "number", def: "5", desc: "Number of day rows per column." },
      { name: "title", type: "string", def: '"Activity"', desc: "Header label beside readout." },
    ],
    usage: `import { ActivityHeatmap } from "@/components/ui/activity-heatmap"

export function StreakCard() {
  return <ActivityHeatmap cols={14} rows={5} />
}`,
  },
  {
    slug: "animated-sparkline",
    title: "Animated Sparkline",
    category: "Motion",
    drop: "40",
    tagline: "Continuous live-appending SVG sparkline with dynamic Y-axis rescaling and tip halo.",
    why: "Unlike static mount-only line charts, real telemetry requires appending live metrics while re-normalizing the scale cleanly.",
    interaction:
      "Streams simulated requests/sec continuously into a smoothed gradient-filled SVG curve with a glowing live tip dot; click +Spike to test dynamic scale bounds.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — live streaming telemetry sparkline",
    ],
    props: [
      { name: "label", type: "string", def: '"Requests / sec"', desc: "Metric header label." },
      { name: "unit", type: "string", def: '"k"', desc: "Value suffix unit." },
      { name: "intervalMs", type: "number", def: "950", desc: "Milliseconds between live point updates." },
    ],
    usage: `import { AnimatedSparkline } from "@/components/ui/animated-sparkline"

export function ThroughputLine() {
  return <AnimatedSparkline label="RPS" unit="k" />
}`,
  },
  {
    slug: "segmented-progress-ring",
    title: "Segmented Progress Ring",
    category: "AI Kit",
    drop: "41",
    tagline: "Circular progress split into distinct labelled arc stages filling sequentially by status.",
    why: "Compact pipeline telemetry fits better inside a circular multi-arc ring than sprawling horizontal steppers when dashboard real estate is tight.",
    interaction:
      "Tracks multi-step validation, bundling, signing, and publish arcs simultaneously around a numeric counter; click Advance stage to step through completion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — multi-stage segmented pipeline ring",
    ],
    props: [
      { name: "stages", type: "RingStage[]", desc: "Ordered pipeline segments with id, label, and status." },
    ],
    usage: `import { SegmentedProgressRing } from "@/components/ui/segmented-progress-ring"

export function BuildRing() {
  return <SegmentedProgressRing />
}`,
  },
  {
    slug: "split-flap-board",
    title: "Split-Flap Board",
    category: "Motion",
    drop: "41",
    tagline: "Mechanical departure-board character flipping rolling glyphs cleanly into place.",
    why: "Numeric odometers count numbers, while typographic split-flap boards give status gates and headlines iconic physical clockwork energy.",
    interaction:
      "Click Flip message to roll every character cell sequentially through intermediate glyphs before locking crisp onto the next target phrase.",
    dependencies: ["motion"],
    credits: [
      "Mechanical airport split-flap board choreography",
    ],
    props: [
      { name: "phrases", type: "string[]", desc: "Array of uppercase phrases cycled on click." },
      { name: "length", type: "number", def: "9", desc: "Fixed character cell count across the board." },
    ],
    usage: `import { SplitFlapBoard } from "@/components/ui/split-flap-board"

export function GateDisplay() {
  return <SplitFlapBoard phrases={["GARNET 02", "READY 200"]} />
}`,
  },
  {
    slug: "variable-weight-text",
    title: "Variable Font Weight Animation",
    category: "Motion",
    drop: "41",
    tagline: "Smooth pointer-proximity font-variation-settings weight wave across bare headlines.",
    why: "Interpolating typography weight axes directly on pointer hover creates subtle tactile feedback without boxing words in buttons or backgrounds.",
    interaction:
      "Hover across individual letters to bend fontWeight cleanly from 320 to 780 along a Gaussian spring wave while lighting focal glyphs in --accent.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — variable font axis proximity typography",
    ],
    props: [
      { name: "text", type: "string", def: '"Garnet Tactile Motion"', desc: "Headline string split cleanly across characters." },
      { name: "minWeight", type: "number", def: "320", desc: "Resting character weight." },
      { name: "maxWeight", type: "number", def: "780", desc: "Peak hovered character weight." },
    ],
    usage: `import { VariableWeightText } from "@/components/ui/variable-weight-text"

export function Headline() {
  return <VariableWeightText text="Garnet UI" />
}`,
  },
  {
    slug: "masonry-reflow",
    title: "Masonry Reflow",
    category: "Motion",
    drop: "41",
    tagline: "Multi-column hairline tiles that smoothly animate layout positions on category filter.",
    why: "Filtered galleries snap jarring hole gaps unless layout animations glide surviving tiles cleanly across column heights.",
    interaction:
      "Switch between All, Motion, and AI tabs to watch remaining tiles rearrange smoothly with spring layout transforms and optical unblur.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — spring layout masonry filter grid",
    ],
    props: [
      { name: "items", type: "MasonryTile[]", desc: "Tiles with id, title, category, and height." },
    ],
    usage: `import { MasonryReflow } from "@/components/ui/masonry-reflow"

export function Gallery() {
  return <MasonryReflow />
}`,
  },
  {
    slug: "scrollytelling-figure",
    title: "Scrollytelling Pinned Figure",
    category: "Marketing",
    drop: "41",
    tagline: "Scrollable narrative chapters paired beside a pinned morphing architectural SVG figure.",
    why: "Product explainers and technical deep dives communicate far clearer when a sticky focal diagram mutates cleanly in sync with adjacent story steps.",
    interaction:
      "Scroll through the left chapter list (or click any step directly) to morph the pinned vector figure smoothly across Intake, Guard, and Dispatch states.",
    dependencies: ["motion"],
    credits: [
      "Editorial scrollytelling split-step diagram pattern",
    ],
    props: [
      { name: "steps", type: "ScrollyStep[]", desc: "Narrative steps with id, index, title, and concise copy." },
    ],
    usage: `import { ScrollytellingFigure } from "@/components/ui/scrollytelling-figure"

export function ArchitectureWalkthrough() {
  return <ScrollytellingFigure />
}`,
  },
  {
    slug: "inertia-scroll-container",
    title: "Inertia Scroll Container",
    category: "Motion",
    drop: "42",
    tagline: "Smoothly damped momentum scroll substrate comparing raw vs lerped scroll progress.",
    why: "Scroll-linked indicators and figures jump nervously on mouse wheels unless fed a softly damped progress value.",
    interaction:
      "Scroll inside the viewport or click Scroll ↓ to watch the --accent damped progress bar trail and settle organically behind raw scroll progress.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — lightweight native rAF inertia scroll substrate",
    ],
    props: [
      { name: "damping", type: "number", def: "0.1", desc: "Linear interpolation damping rate (0.04–0.35)." },
      { name: "onProgress", type: "(damped: number, raw: number) => void", desc: "Fires whenever damped progress settles toward raw progress." },
    ],
    usage: `import { InertiaScrollContainer } from "@/components/ui/inertia-scroll-container"

export function SmoothScroller() {
  return <InertiaScrollContainer damping={0.1} />
}`,
  },
  {
    slug: "progressive-image-blur-up",
    title: "Progressive Image Blur-Up",
    category: "Motion",
    drop: "42",
    tagline: "Ultra-light blurred LQIP preview sharpening cleanly as high-resolution media decodes.",
    why: "Sharp content flashes look jarring over slow links; cross-fading from a soft blurred placeholder preserves composition while full artwork loads.",
    interaction:
      "Click Reload to trigger a simulated 2.1KB blurred preview sharpening from blur(18px) into crisp vector media.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — optical LQIP blur-to-sharp media decode",
    ],
    props: [
      { name: "title", type: "string", def: '"Vector Horizon · 1.8x"', desc: "Caption overlay rendered once media resolves." },
      { name: "decodeDelayMs", type: "number", def: "850", desc: "Simulated decode interval in milliseconds." },
    ],
    usage: `import { ProgressiveImageBlurUp } from "@/components/ui/progressive-image-blur-up"

export function HeroMedia() {
  return <ProgressiveImageBlurUp />
}`,
  },
  {
    slug: "rubber-band-overscroll",
    title: "Rubber-Band Overscroll",
    category: "Interaction",
    drop: "42",
    tagline: "Elastic edge resistance on both top and bottom bounds with native spring settle.",
    why: "Web scroll boxes stop stiffly at bounds; applying non-linear iOS rubber-band damping makes compact lists feel physical.",
    interaction:
      "Drag upward or downward past the bounds to stretch rows with progressive resistance and watch the spring snap back cleanly on release.",
    dependencies: ["motion"],
    credits: [
      "iOS UIScrollView bidirectional rubber-band resistance curve",
    ],
    props: [
      { name: "items", type: "string[]", desc: "Ordered rows inside the elastic container." },
    ],
    usage: `import { RubberBandOverscroll } from "@/components/ui/rubber-band-overscroll"

export function ElasticList() {
  return <RubberBandOverscroll />
}`,
  },
  {
    slug: "scroll-progress-rail",
    title: "Scroll Progress Rail",
    category: "Motion",
    drop: "42",
    tagline: "Minimal reading-progress line with active section jump markers and percentage readout.",
    why: "Long technical guides benefit from a unified reading progress bar combined with direct section jump anchors.",
    interaction:
      "Scroll the document viewport or click any section title along the rail to jump smoothly while syncing reading percentage.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — unified reading progress track & jump markers",
    ],
    props: [
      { name: "sections", type: "RailDocSection[]", desc: "Document sections with id, title, and excerpt." },
    ],
    usage: `import { ScrollProgressRail } from "@/components/ui/scroll-progress-rail"

export function ReaderRail() {
  return <ScrollProgressRail />
}`,
  },
  {
    slug: "scroll-snap-chapter",
    title: "Scroll-Snap Chapter Scroller",
    category: "Marketing",
    drop: "43",
    tagline: "Mandatory snap chapters with vertical dot paging, keyboard arrows, and enter motion.",
    why: "Interactive feature tours read best when each chapter snaps cleanly into frame with tactile dot indicators and arrow-key navigation.",
    interaction:
      "Scroll between full-pane chapters, use ArrowUp/ArrowDown keys, or click any vertical dot indicator to snap cleanly into view.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — CSS scroll-snap chapter tour",
    ],
    props: [
      { name: "chapters", type: "SnapChapter[]", desc: "Ordered story chapters with id, tag, title, and copy." },
    ],
    usage: `import { ScrollSnapChapter } from "@/components/ui/scroll-snap-chapter"

export function ProductTour() {
  return <ScrollSnapChapter />
}`,
  },
  {
    slug: "animated-gauge",
    title: "Animated Gauge",
    category: "AI Kit",
    drop: "43",
    tagline: "Semicircle SLO/capacity radial gauge whose needle springs with overshoot settle.",
    why: "Capacity utilization, SLO compliance, and load thresholds scan immediately on a multi-band radial dial with semantic emerald/amber/--accent zones.",
    interaction:
      "Click threshold presets (32%, 74%, 94%) or pass a live value prop to swing the dial needle across semantic arcs with spring overshoot.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — SLO & capacity threshold radial gauge",
    ],
    props: [
      { name: "value", type: "number", desc: "Controlled numeric metric between 0 and 100." },
      { name: "label", type: "string", def: '"Capacity Load"', desc: "Metric label displayed below readout." },
      { name: "unit", type: "string", def: '"%"', desc: "Unit suffix printed next to numeric value." },
    ],
    usage: `import { AnimatedGauge } from "@/components/ui/animated-gauge"

export function LoadDial() {
  return <AnimatedGauge value={74} label="Capacity Load" />
}`,
  },
  {
    slug: "film-grain-overlay",
    title: "Film Grain Overlay",
    category: "Motion",
    drop: "43",
    tagline: "GPU-cheap SVG fractalNoise texture layer with opacity controls and reduced-motion opt-out.",
    why: "Minimal dark surfaces gain subtle physical warmth with an ultra-light animated analog noise texture that respects reduced motion.",
    interaction:
      "Adjust grain opacity (5%, 12%, 22%) or toggle animated shift vs static mode over the surface composition.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — SVG fractalNoise surface texture overlay",
    ],
    props: [
      { name: "opacity", type: "number", def: "0.12", desc: "Texture layer opacity (0.04–0.22)." },
      { name: "animated", type: "boolean", def: "true", desc: "Enable subtle step grain animation (disabled under reduced motion)." },
      { name: "title", type: "string", def: '"Analog Surface"', desc: "Foreground sample label." },
    ],
    usage: `import { FilmGrainOverlay } from "@/components/ui/film-grain-overlay"

export function TextureFrame() {
  return <FilmGrainOverlay opacity={0.12} />
}`,
  },
  {
    slug: "particle-constellation",
    title: "Particle Constellation",
    category: "Motion",
    drop: "44",
    tagline: "HiDPI canvas node constellation linking on proximity and reacting to pointer repulsion.",
    why: "Interactive hero backdrops look alive when drifting nodes connect dynamically and react cleanly to cursor physics while honoring reduced motion.",
    interaction:
      "Hover over the stage to connect and repel or attract nearby nodes, or toggle node density between Low, Med, and High.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — interactive HiDPI canvas constellation",
    ],
    props: [
      { name: "density", type: '"low" | "med" | "high"', def: '"med"', desc: "Number of rendered constellation particles (24 / 40 / 60)." },
      { name: "connectionDistance", type: "number", def: "76", desc: "Maximum pixel distance to link nodes with proximity edges." },
      { name: "force", type: '"repel" | "attract"', def: '"repel"', desc: "Cursor force direction around the pointer." },
    ],
    usage: `import { ParticleConstellation } from "@/components/ui/particle-constellation"

export function HeroBackdrop() {
  return <ParticleConstellation density="med" force="repel" />
}`,
  },
  {
    slug: "text-distortion-studio",
    title: "Text Distortion Studio",
    category: "Motion",
    drop: "44",
    tagline: "Pointer-reactive per-character wave, squish, pixel, and SVG displacement type studio.",
    why: "Campaign headlines and creative hero typography stand out when letters bend and displace physically under cursor movement.",
    interaction:
      "Sweep your pointer across the headline and switch between Wave, Warp, Squish, and Pixel distortion modes or Soft/Strong intensity.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — per-character & SVG displacement typography studio",
    ],
    props: [
      { name: "text", type: "string", def: '"GARNET MOTION"', desc: "Headline rendered across reactive glyphs." },
      { name: "preset", type: '"wave" | "warp" | "squish" | "pixel"', def: '"wave"', desc: "Active character or filter distortion preset." },
      { name: "intensity", type: "number", def: "0.9", desc: "Multiplier for displacement amplitude." },
    ],
    usage: `import { TextDistortionStudio } from "@/components/ui/text-distortion-studio"

export function KineticTitle() {
  return <TextDistortionStudio text="GARNET MOTION" preset="wave" />
}`,
  },
  {
    slug: "reality-reveal",
    title: "Reality Reveal",
    category: "Motion",
    drop: "44",
    tagline: "Fluid cursor spotlight and displaced wipe revealing blueprint wireframe beneath UI surface.",
    why: "Product storytelling and before/after comparisons feel far more tactile with a soft fluid mask pass instead of rigid static splitters.",
    interaction:
      "Move across the stage to spotlight the underlying mesh wireframe, toggle between Fluid Brush and Split Wipe, or nudge with Left/Right arrow keys.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — spotlight mask & wireframe reveal",
    ],
    props: [
      { name: "mode", type: '"brush" | "wipe"', def: '"brush"', desc: "Localized radial spotlight brush or horizontal wipe." },
      { name: "softness", type: "number", def: "26", desc: "Mask feathering radius in pixels." },
    ],
    usage: `import { RealityReveal } from "@/components/ui/reality-reveal"

export function SurfaceInspector() {
  return <RealityReveal mode="brush" />
}`,
  },
  {
    slug: "infinite-tunnel",
    title: "Infinite Tunnel",
    category: "Motion",
    drop: "44",
    tagline: "Perspective depth tunnel reacting to pointer steering, wheel speed boosts, and geometry.",
    why: "Hero stages gain immediate spatial depth with an accent-anchored wireframe tunnel that accelerates on wheel scroll and freezes cleanly on reduced motion.",
    interaction:
      "Move pointer to steer vanishing depth, scroll wheel inside the stage to boost velocity, or switch between Diamond, Square, and Ring geometry.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — HiDPI perspective depth tunnel",
    ],
    props: [
      { name: "shape", type: '"diamond" | "square" | "ring"', def: '"diamond"', desc: "Perspective frame geometry." },
      { name: "speed", type: "number", def: "1", desc: "Travel velocity multiplier (0 pauses travel)." },
    ],
    usage: `import { InfiniteTunnel } from "@/components/ui/infinite-tunnel"

export function DepthStage() {
  return <InfiniteTunnel shape="diamond" speed={1} />
}`,
  },
  {
    slug: "liquid-magnet",
    title: "Liquid Magnet",
    category: "Interaction",
    drop: "44",
    tagline: "Viscous multi-blob metaball playground that attracts, merges, and separates around pointer.",
    why: "Interactive portfolios need tactile magnetic blobs with tunable viscosity and palette beyond static hover highlights.",
    interaction:
      "Move pointer inside the field to pull droplets together through an SVG metaball threshold filter, or toggle Viscosity and Palette.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — SVG alpha-threshold metaball physics field",
    ],
    props: [
      { name: "blobs", type: "number", def: "6", desc: "Count of viscous physics droplets (4–9)." },
      { name: "attraction", type: "number", def: "0.9", desc: "Force multiplier pulling droplets toward pointer." },
      { name: "palette", type: '"accent" | "mono"', def: '"accent"', desc: "Color mode for primary blobs." },
    ],
    usage: `import { LiquidMagnet } from "@/components/ui/liquid-magnet"

export function MetaballHero() {
  return <LiquidMagnet blobs={6} palette="accent" />
}`,
  },
  {
    slug: "json-playground",
    title: "JSON Playground",
    category: "Interaction",
    drop: "45",
    tagline: "Dual tree/raw JSON playground with collapsible nodes, search highlight, validation, and path copy.",
    why: "Developer tools and schema settings need instant JSON validation, formatting, and pointer path copying in one compact inspector.",
    interaction:
      "Expand or collapse branches, search keys to highlight matches, click Path to copy JSON pointer, or switch to Raw to edit, Format, or Minify.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — dual tree/raw JSON playground compound",
    ],
    props: [
      { name: "value", type: "string | Record<string, unknown>", desc: "Initial JSON string or object." },
      { name: "onChange", type: "(next: string) => void", desc: "Callback triggered whenever valid JSON updates." },
    ],
    usage: `import { JsonPlayground } from "@/components/ui/json-playground"

export function ConfigEditor() {
  return <JsonPlayground />
}`,
  },
  {
    slug: "api-response-explorer",
    title: "API Response Explorer",
    category: "Interaction",
    drop: "45",
    tagline: "HTTP response inspector pairing status pills, headers, JSON body copy, and timing waterfall.",
    why: "Developer portals and API playgrounds need clear inspection across payload body, headers, and DNS/TLS/TTFB timing phases.",
    interaction:
      "Switch between Body, Headers, and Timing tabs or test 200 / 429 / 500 preset payloads and copy response values.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — HTTP response & timing explorer compound",
    ],
    props: [
      { name: "response", type: "ApiResponsePayload", desc: "Controlled HTTP response object with status, headers, body, and timing." },
    ],
    usage: `import { ApiResponseExplorer } from "@/components/ui/api-response-explorer"

export function EndpointDebug() {
  return <ApiResponseExplorer />
}`,
  },
  {
    slug: "code-review-lens",
    title: "Code Review Lens",
    category: "AI Kit",
    drop: "45",
    tagline: "Annotated diff lens with line-level review pins, severity filters, threads, and resolve state.",
    why: "AI coding assistants and PR reviewers need threaded, resolvable feedback pinned directly to specific code lines.",
    interaction:
      "Click severity pins on annotated lines to inspect threaded feedback, filter by All / Warn / Note, and toggle Resolve or Reopen.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — line-level code annotation compound",
    ],
    props: [
      { name: "filename", type: "string", def: '"src/edge-client.ts"', desc: "File path shown in the header." },
      { name: "lines", type: "CodeReviewThread[]", desc: "Code lines and optional threaded review comments." },
    ],
    usage: `import { CodeReviewLens } from "@/components/ui/code-review-lens"

export function ReviewPanel() {
  return <CodeReviewLens filename="src/edge-client.ts" />
}`,
  },
  {
    slug: "action-history",
    title: "Action History",
    category: "Interaction",
    drop: "45",
    tagline: "Branching undo/redo snapshot timeline with preview-before-restore and explicit rollback.",
    why: "Complex builders and canvas editors need non-linear branching history where operators can preview earlier states before restoring.",
    interaction:
      "Select any snapshot row along Main or Alt branches to preview its diff summary, step with Undo/Redo, or click Restore.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — branching undo/redo timeline",
    ],
    props: [
      { name: "nodes", type: "HistoryNodeItem[]", desc: "Ordered main and branched state snapshots." },
      { name: "onRestore", type: "(node: HistoryNodeItem) => void", desc: "Callback invoked when restoring or stepping state." },
    ],
    usage: `import { ActionHistory } from "@/components/ui/action-history"

export function HistoryDrawer() {
  return <ActionHistory />
}`,
  },
  {
    slug: "workflow-builder",
    title: "Workflow Builder",
    category: "Agent",
    drop: "45",
    tagline: "Connected agent workflow canvas with step palette additions, validation, and run simulation.",
    why: "Automation builders need composable node, edge, and palette primitives paired with live deterministic step execution.",
    interaction:
      "Add steps from the palette (+ Filter, + Webhook), click any node to inspect its configuration, and run Simulate to trace active edges.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — composable agent workflow builder compound",
    ],
    props: [
      { name: "initialNodes", type: "WorkflowStepNode[]", desc: "Initial ordered automation pipeline nodes." },
    ],
    usage: `import { WorkflowBuilder } from "@/components/ui/workflow-builder"

export function AutomationCanvas() {
  return <WorkflowBuilder />
}`,
  },
  {
    slug: "memory-graph",
    title: "Memory Graph",
    category: "Agent",
    drop: "45",
    tagline: "Searchable AI knowledge & memory graph spotlighting 1-hop neighbors and relation labels.",
    why: "Persistent AI assistants need transparent memory inspection showing how preferences, entities, and facts link together.",
    interaction:
      "Type in Focus memory node or click any node pill to spotlight connected 1-hop neighbors, relationship labels, and stored detail.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — AI knowledge & memory relationship graph",
    ],
    props: [
      { name: "nodes", type: "MemoryNode[]", desc: "Graph entities, preferences, and facts with coordinates." },
      { name: "edges", type: "MemoryEdge[]", desc: "Directed semantic relationships connecting nodes." },
    ],
    usage: `import { MemoryGraph } from "@/components/ui/memory-graph"

export function AssistantMemory() {
  return <MemoryGraph />
}`,
  },
  {
    slug: "orbit-cards",
    title: "Orbit Cards",
    category: "Motion",
    drop: "46",
    tagline: "Spatial card orbit revolving around a central focal hub with drag rotation and focus zoom.",
    why: "Product galleries and architectural showcases feel more tangible when cards orbit in depth rather than cycling behind flat pagination arrows.",
    interaction:
      "Drag horizontally across the ring, click any card to orbit it forward or zoom it in focus, or step with Left/Right arrow keys.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — spatial orbital card carousel",
    ],
    props: [
      { name: "cards", type: "OrbitCardItem[]", desc: "Cards distributed evenly along the 3D orbital ellipse." },
    ],
    usage: `import { OrbitCards } from "@/components/ui/orbit-cards"

export function FeatureOrbit() {
  return <OrbitCards />
}`,
  },
  {
    slug: "command-center",
    title: "Command Center",
    category: "Interaction",
    drop: "46",
    tagline: "Fuzzy-searchable command router with recent action pills, shortcuts, and nested drilldown menus.",
    why: "Power-user tools move faster when nested workspace controls and recent history live inside one keyboard-first launcher.",
    interaction:
      "Type to filter grouped actions, drill into Switch Theme or Route Subagent Pool sub-menus, or press Backspace / Escape to step back up.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — nested keyboard command center",
    ],
    props: [
      { name: "commands", type: "CommandEntry[]", desc: "Grouped actions with optional shortcuts and nested children." },
      { name: "onExecute", type: "(entry: CommandEntry) => void", desc: "Fires when a leaf command is executed." },
    ],
    usage: `import { CommandCenter } from "@/components/ui/command-center"

export function AppLauncher() {
  return <CommandCenter />
}`,
  },
  {
    slug: "relationship-mapper",
    title: "Relationship Mapper",
    category: "Interaction",
    drop: "46",
    tagline: "Draggable entity canvas supporting interactive node linking, typed edges, and unlink toggles.",
    why: "Service dependency maps and CRM records become clear when teams can reposition entities and wire typed connections directly in place.",
    interaction:
      "Drag node pills around the surface, choose Owns / Depends / Syncs, and click two nodes sequentially to create or remove links.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — interactive entity relationship mapper",
    ],
    props: [
      { name: "initialNodes", type: "MapperNode[]", desc: "Initial canvas nodes with labels and coordinates." },
      { name: "initialLinks", type: "MapperLink[]", desc: "Initial typed relationships between nodes." },
    ],
    usage: `import { RelationshipMapper } from "@/components/ui/relationship-mapper"

export function ServiceGraph() {
  return <RelationshipMapper />
}`,
  },
  {
    slug: "time-machine",
    title: "Time Machine",
    category: "Interaction",
    drop: "46",
    tagline: "Application snapshot scrubber with side-by-side baseline comparison and explicit restore.",
    why: "Builders and audit logs need clear temporal previewing comparing baseline metrics against historical states before rolling back.",
    interaction:
      "Drag the version range slider or click v1.0–v1.5 ticks to preview state deltas against baseline and trigger Restore state.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — temporal snapshot scrubber & diff comparator",
    ],
    props: [
      { name: "snapshots", type: "SnapshotState[]", desc: "Ordered application state snapshots with version, latency, and diff count." },
      { name: "onRestore", type: "(snap: SnapshotState) => void", desc: "Fires when restoring the previewed snapshot." },
    ],
    usage: `import { TimeMachine } from "@/components/ui/time-machine"

export function SnapshotViewer() {
  return <TimeMachine />
}`,
  },
  {
    slug: "upload-command-center",
    title: "Upload Command Center",
    category: "Interaction",
    drop: "46",
    tagline: "Batch upload queue manager with aggregate progress, Pause/Resume/Retry, and priority promotion.",
    why: "Multi-file media and training-data workflows require per-item error recovery, pause toggles, and priority bumping.",
    interaction:
      "Enqueue synthetic files, promote queued files with ↑, pause active transfers, or click Retry on failed uploads.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — stateful batch upload queue controller",
    ],
    props: [
      { name: "initialQueue", type: "QueuedUploadItem[]", desc: "Initial file transfer queue items." },
    ],
    usage: `import { UploadCommandCenter } from "@/components/ui/upload-command-center"

export function TransferManager() {
  return <UploadCommandCenter />
}`,
  },
  {
    slug: "live-presence-canvas",
    title: "Live Presence Canvas",
    category: "Interaction",
    drop: "46",
    tagline: "Multiplayer canvas showing remote peer cursors, active selection frames, and idle presence states.",
    why: "Collaborative editors reduce accidental overwrites when every peer's cursor, idle status, and selected block stays visible.",
    interaction:
      "Move pointer across the canvas to track your live cursor, click blocks to claim selection, or toggle Simulate idle on a remote collaborator.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — shared collaborative selection canvas",
    ],
    props: [
      { name: "collaborators", type: "PresenceCollaborator[]", desc: "Connected peers with state, color, and active selection." },
    ],
    usage: `import { LivePresenceCanvas } from "@/components/ui/live-presence-canvas"

export function SharedBoard() {
  return <LivePresenceCanvas />
}`,
  },
  {
    slug: "agent-execution-timeline",
    title: "Agent Execution Timeline",
    category: "Agent",
    drop: "46",
    tagline: "Connected observability span stream with live append, tool duration metrics, and step retry.",
    why: "Long-running agent loops require transparent span timing, inline tool output inspection, and one-click retry on failed tool steps.",
    interaction:
      "Click + Append step to stream new spans live, expand any tool row to read its output, or click Retry on errored steps.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — live agent observability span stream",
    ],
    props: [
      { name: "initialEvents", type: "ExecutionEvent[]", desc: "Ordered agent execution events and statuses." },
    ],
    usage: `import { AgentExecutionTimeline } from "@/components/ui/agent-execution-timeline"

export function TraceStream() {
  return <AgentExecutionTimeline />
}`,
  },
  {
    slug: "announcement-pill",
    title: "Announcement Pill",
    category: "Marketing",
    drop: "47",
    tagline: "Specular hairline release pill with accent badge, hover sheen, and sliding arrow.",
    why: "Hero sections need an unobtrusive launch announcement trigger that signals live releases without visual noise.",
    interaction:
      "Hover to sweep the specular glint across the pill and nudge the trailing arrow; switch label strings cleanly with blur-to-focus motion.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — Solaris hero release pill crafted with tactile minimalism",
    ],
    props: [
      { name: "badge", type: "string", def: '"New"', desc: "Short status chip shown inside the left pill well." },
      { name: "label", type: "string", desc: "Headline copy for the announcement release." },
      { name: "href", type: "string", desc: "Optional anchor destination; renders a button when omitted." },
      { name: "onClick", type: "() => void", desc: "Click handler when used interactively." },
    ],
    usage: `import { AnnouncementPill } from "@/components/ui/announcement-pill"

export function ReleaseBadge() {
  return <AnnouncementPill badge="New" label="Agent orchestration is live" />
}`,
  },
  {
    slug: "browser-window-mockup",
    title: "Browser Window Mockup",
    category: "Marketing",
    drop: "47",
    tagline: "Tactile macOS browser chrome housing interactive SaaS KPIs, telemetry bars, and activity rows.",
    why: "Product landing heroes often flatten screenshots into static PNGs instead of interactive, theme-aware application previews.",
    interaction:
      "Switch workspace tabs inside the window chrome to re-animate telemetry bars and crossfade filtered agent activity rows.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — live light/dark SaaS app frame mockup",
    ],
    props: [
      { name: "url", type: "string", def: '"app.solaris.ai/workspace"', desc: "Address displayed inside the center URL bar." },
      { name: "title", type: "string", def: '"Dashboard Preview"', desc: "Accessible label and custom child header badge." },
      { name: "tabs", type: "string[]", def: '["Overview", "Agents", "Audit"]', desc: "Workspace tabs rendered when using the built-in preview." },
      { name: "kpis", type: "MockupKpi[]", desc: "Top metric cards shown above the split analytics pane." },
      { name: "children", type: "React.ReactNode", desc: "Optional custom workspace content rendered inside the frame body." },
    ],
    usage: `import { BrowserWindowMockup } from "@/components/ui/browser-window-mockup"

export function ProductFrame() {
  return <BrowserWindowMockup url="app.solaris.ai/workspace" />
}`,
  },
  {
    slug: "logo-wall",
    title: "Logo Wall",
    category: "Marketing",
    drop: "47",
    tagline: "Monochrome customer proof grid with staggered blur reveal and hover focus dimming.",
    why: "Static customer strips benefit from subtle focus-dimming and per-team proof metrics without distracting infinite scrolling.",
    interaction:
      "Hover any partner tile to spotlight its accent glyph, read its deployment metric in the header, and softly dim neighboring logos.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — minimalist enterprise customer logo grid",
    ],
    props: [
      { name: "heading", type: "string", def: '"Companies building on Solaris"', desc: "Eyebrow label above the grid." },
      { name: "items", type: "LogoWallItem[]", desc: "Partner entries with id, name, optional note, and custom SVG mark." },
      { name: "columns", type: "3 | 4", def: "4", desc: "Grid column count." },
    ],
    usage: `import { LogoWall } from "@/components/ui/logo-wall"

export function CustomerProof() {
  return <LogoWall heading="Trusted by engineering teams" />
}`,
  },
  {
    slug: "feature-outcome-cards",
    title: "Feature Outcome Cards",
    category: "Marketing",
    drop: "47",
    tagline: "Hairline capability icon cards and category-pill use-case cards with rising outcome metrics.",
    why: "Landing pages need distinct visual grammar between platform capabilities (icon badges) and business outcomes (pill + KPI delta).",
    interaction:
      "Toggle between capability and outcome layouts; hover any card to illuminate its specular rim and glide the diagonal outcome arrow.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — unified capabilities & use-case metric grid",
    ],
    props: [
      { name: "variant", type: '"capability" | "outcome"', def: '"outcome"', desc: "Switches between icon badge headers and category pill + metric footers." },
      { name: "items", type: "FeatureOutcomeItem[]", desc: "Cards with title, description, optional badge, and optional metric." },
      { name: "columns", type: "2 | 3", def: "2", desc: "Number of columns in the card grid." },
    ],
    usage: `import { FeatureOutcomeCards } from "@/components/ui/feature-outcome-cards"

export function UseCases() {
  return (
    <FeatureOutcomeCards
      variant="outcome"
      items={[
        {
          id: "sales",
          badge: "Sales",
          title: "Automated Lead Generation",
          description: "Qualify inbound accounts and schedule meetings automatically.",
          metric: "3x conversion rate, 60% time saved",
        },
      ]}
    />
  )
}`,
  },
  {
    slug: "numbered-quote-carousel",
    title: "Numbered Quote Carousel",
    category: "Marketing",
    drop: "47",
    tagline: "Auto-advancing 01 / 02 / 03 testimonial spotlight with progress rail and blur crossfades.",
    why: "Single-quote spotlights with numbered chapter tabs hold attention far better than crowded testimonial walls.",
    interaction:
      "Click 01–03 index pills to jump between customer quotes or hover anywhere on the card to pause the live progress bar.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — editorial numbered testimonial stage",
    ],
    props: [
      { name: "slides", type: "QuoteSlide[]", desc: "Quotes with quote text, author, role, company, and optional initials." },
      { name: "intervalMs", type: "number", def: "4200", desc: "Auto-advance duration in milliseconds." },
      { name: "autoPlay", type: "boolean", def: "true", desc: "Enables timed progress rail cycling unless paused or reduced-motion is set." },
    ],
    usage: `import { NumberedQuoteCarousel } from "@/components/ui/numbered-quote-carousel"

export function CustomerSpotlight() {
  return <NumberedQuoteCarousel />
}`,
  },
  {
    slug: "usage-pricing-card",
    title: "Usage Pricing Card",
    category: "Interaction",
    drop: "47",
    tagline: "Seat-scaled pricing tier with Monthly/Annual pill toggle and dotted step slider.",
    why: "Usage-based SaaS tiers need inline seat estimation inside the tier card itself rather than forcing buyers to do mental math.",
    interaction:
      "Drag the dotted seat range slider from 1 to 20 users, switch between Monthly and Annual billing, and expand the info hint to inspect per-seat pricing.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — dynamic seat-slider pricing card",
    ],
    props: [
      { name: "tierName", type: "string", def: '"Professional"', desc: "Plan name displayed in the card header." },
      { name: "baseMonthly", type: "number", def: "38", desc: "Monthly price for the first included seat." },
      { name: "perSeatMonthly", type: "number", def: "20", desc: "Monthly increment per additional seat." },
      { name: "annualDiscountPct", type: "number", def: "10", desc: "Annual billing discount percentage." },
      { name: "minSeats", type: "number", def: "1", desc: "Minimum selectable seat count." },
      { name: "maxSeats", type: "number", def: "20", desc: "Maximum selectable seat count." },
      { name: "defaultSeats", type: "number", def: "3", desc: "Initial seat count." },
    ],
    usage: `import { UsagePricingCard } from "@/components/ui/usage-pricing-card"

export function ScaleTier() {
  return <UsagePricingCard defaultSeats={3} />
}`,
  },
  {
    slug: "cta-banner",
    title: "CTA Banner",
    category: "Marketing",
    drop: "47",
    tagline: "Grid-backed closing conversion block with coordinated peer-push primary and secondary CTAs.",
    why: "Landing page closers feel sharper when the grid atmosphere frames a balanced dual-action pair with physical hover response.",
    interaction:
      "Hover either action pill to stretch its footprint while subtly nudging the adjacent button outward on a spring.",
    dependencies: ["motion"],
    credits: [
      { label: "Rare UI", href: "https://rareui.com", note: "Coordinated HeroCta peer-push mechanics inspired by" },
      "Original Garnet UI component — closing grid CTA block",
    ],
    props: [
      { name: "eyebrow", type: "string", def: '"Ready for production"', desc: "Monospace eyebrow above the headline." },
      { name: "title", type: "string", def: '"Build your first AI Agent today"', desc: "Main closing headline." },
      { name: "subtitle", type: "string", desc: "Supporting value statement below the headline." },
      { name: "primaryLabel", type: "string", def: '"Get Started Free"', desc: "Primary accent button label." },
      { name: "secondaryLabel", type: "string", def: '"Book Demo"', desc: "Secondary tactile button label." },
    ],
    usage: `import { CtaBanner } from "@/components/ui/cta-banner"

export function ClosingCta() {
  return <CtaBanner title="Build your first AI Agent today" />
}`,
  },
  {
    slug: "compliance-seals",
    title: "Compliance Seals",
    category: "Governance",
    drop: "47",
    tagline: "Circular security attestation seals with SVG ring stroke animation and live scope readout.",
    why: "Enterprise buyers look for SOC 2, GDPR, PCI DSS, and CCPA assurances in footers and trust bars—static images give zero inspection context.",
    interaction:
      "Click any circular compliance badge to complete its accent verification ring and reveal its exact audit boundary below.",
    dependencies: ["motion"],
    credits: [
      "Original Garnet UI component — interactive circular security trust seals",
    ],
    props: [
      { name: "seals", type: "ComplianceSealItem[]", desc: "Compliance badges with id, short code, subtitle label, and audit detail." },
    ],
    usage: `import { ComplianceSeals } from "@/components/ui/compliance-seals"

export function TrustBadges() {
  return <ComplianceSeals />
}`,
  },
  {
    slug: "streaming-markdown",
    title: "Streaming Markdown",
    category: "AI Kit",
    drop: "48",
    tagline: "Markdown that settles as tokens land instead of flickering.",
    why: "Every AI product renders streaming Markdown, and almost every one re-parses the whole string on each token, so finished paragraphs flash and code blocks re-mount mid-stream. There is no drop-in that treats a half-written fence as a normal state.",
    interaction:
      "Blocks are parsed from whatever has arrived, including an unterminated code fence or a table still growing a row at a time. A finished block is memoised against its own content, so it never re-renders once the tokens move past it; only the tail is live. New blocks fade up from a slight blur. A caret blinks at the end of whatever the tail happens to be, inside the paragraph, the list item or the code. Fenced blocks carry a language label and a copy button.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "content", type: "string", desc: "The Markdown accumulated so far. Pass it again on every token." },
      { name: "streaming", type: "boolean", def: "true", desc: "Shows the caret and keeps the tail block live." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { StreamingMarkdown } from "@/components/ui/streaming-markdown"

export function Usage({ text, done }: { text: string; done: boolean }) {
  return <StreamingMarkdown content={text} streaming={!done} />
}`,
  },
  {
    slug: "prompt-template-builder",
    title: "Prompt Template Builder",
    category: "AI Kit",
    drop: "48",
    tagline: "A prompt editor where the variables read as pills.",
    why: "Prompt studios all grow the same editor: placeholders you cannot see, values kept in a second panel, and a token count discovered only after the call. Nothing ships it as one component.",
    interaction:
      "A highlight layer sits behind a transparent textarea, so every {{variable}} renders as a pill while you type straight through it. Filling a value turns its pill green, in the prompt and in the panel at once; focusing a value input lights that pill brighter so you can find it in a long prompt. Preview swaps to the filled text. The token estimate tracks the filled prompt, not the template, and the meter turns amber then red against the budget.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "template", type: "string", desc: "The prompt, with {{variable}} placeholders." },
      { name: "onTemplateChange", type: "(next: string) => void", desc: "Supply to control the template. Omit and the component keeps its own." },
      { name: "values", type: "Record<string, string>", desc: "Variable values, keyed by name." },
      { name: "onValuesChange", type: "(next: Record<string, string>) => void", desc: "Supply to control the values." },
      { name: "maxTokens", type: "number", desc: "Budget the estimate is measured against. Omit to hide the meter." },
      { name: "label", type: "string", def: '"Prompt template"', desc: "Shown top-left." },
    ],
    usage: `import { PromptBuilder } from "@/components/ui/prompt-template-builder"

export function Usage() {
  const [template, setTemplate] = React.useState("Reply to {{customer}} in {{tone}}.")
  const [values, setValues] = React.useState<Record<string, string>>({})

  return (
    <PromptBuilder
      template={template}
      onTemplateChange={setTemplate}
      values={values}
      onValuesChange={setValues}
      maxTokens={2000}
    />
  )
}`,
  },
  {
    slug: "context-window-map",
    title: "Context Window Map",
    category: "AI Kit",
    drop: "48",
    tagline: "Where the context window actually went.",
    why: "A single percentage tells you the window is nearly full but not what filled it. When retrieval quietly takes sixty percent of the budget, a proportional breakdown is the difference between a fix and a guess.",
    interaction:
      "Segments spring to their share of the window rather than snapping, and the unused remainder sits at the end as a dashed region so headroom reads as a real quantity. Hovering a segment or its legend row dims the rest and lifts that band, in both directions. The readout turns amber then red as the total crosses the thresholds.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "segments", type: "ContextSegment[]", desc: "Each with id, label, tokens and an optional colour." },
      { name: "maxTokens", type: "number", desc: "Size of the context window the segments are measured against." },
      { name: "label", type: "string", def: '"Context window"', desc: "Shown top-left." },
      { name: "showHeadroom", type: "boolean", def: "true", desc: "Show the unused remainder as a dashed region." },
      { name: "warnAt", type: "number", def: "0.75", desc: "Fraction at which the readout turns amber." },
      { name: "dangerAt", type: "number", def: "0.92", desc: "Fraction at which the readout turns red." },
    ],
    usage: `import { ContextWindowMap } from "@/components/ui/context-window-map"

export function Usage() {
  return (
    <ContextWindowMap
      maxTokens={128000}
      segments={[
        { id: "sys", label: "System instructions", tokens: 1800 },
        { id: "rag", label: "Retrieved chunks", tokens: 12400 },
        { id: "hist", label: "Conversation", tokens: 9100 },
      ]}
    />
  )
}`,
  },
  {
    slug: "semantic-cache-hit",
    title: "Semantic Cache Hit",
    category: "AI Kit",
    drop: "48",
    tagline: "A similarity pill that opens its own savings trace.",
    why: "Semantic caches are standard in front of an LLM now, and the only surface for one is a log line. A hit is worth showing to the user, or at least to whoever is reading the latency.",
    interaction:
      "A ring sweeps to the similarity score on mount, green past the threshold and amber below it. Hovering or focusing the pill opens a panel with the prompt the hit matched against, the latency saved and the tokens never generated, and the threshold it was judged by. The panel closes on blur, so the pill works by keyboard alone.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "similarity", type: "number", desc: "Cosine similarity against the cached prompt, 0 to 1." },
      { name: "threshold", type: "number", def: "0.85", desc: "At or above this, the lookup counts as a hit." },
      { name: "savedMs", type: "number", desc: "Milliseconds saved by skipping inference." },
      { name: "savedTokens", type: "number", desc: "Tokens that never had to be generated." },
      { name: "cachedPrompt", type: "string", desc: "The prompt the hit matched against." },
      { name: "store", type: "string", def: '"semantic cache"', desc: "Cache layer name, shown in the panel." },
    ],
    usage: `import { SemanticCacheHit } from "@/components/ui/semantic-cache-hit"

export function Usage() {
  return (
    <SemanticCacheHit
      similarity={0.94}
      savedMs={1840}
      savedTokens={1260}
      cachedPrompt="summarise the Q3 revenue report"
    />
  )
}`,
  },
  {
    slug: "structured-output-stream",
    title: "Structured Output Stream",
    category: "AI Kit",
    drop: "48",
    tagline: "Typed fields hydrating from partial JSON, without the snap.",
    why: "Streaming a structured object into a form is now routine, and the usual result is a card that grows a row at a time and shoves the page down with every key. Reserving the shape from the schema is the whole trick, and nobody ships it.",
    interaction:
      "Every row in the schema is laid out before any data arrives, so the card is its final height from the first token and nothing below it moves. Pending rows hold a skeleton sized by the field's own fill hint, and the next one to land shimmers. Values blur up into place as their key appears; arrays pop their chips in sequence, booleans resolve to a dot, enums to a tinted pill. The progress meter turns green on the last field.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "schema", type: "OutputField[]", desc: "The shape to reserve up front: key, label, type and an optional fill hint." },
      { name: "data", type: "Record<string, unknown>", desc: "The object as it streams in. An absent key is still pending." },
      { name: "title", type: "string", def: '"Extracted"', desc: "Shown top-left." },
      { name: "streaming", type: "boolean", def: "true", desc: "Pulses the next unfilled field." },
    ],
    usage: `import { StructuredOutputStream } from "@/components/ui/structured-output-stream"

export function Usage({ partial }: { partial: Record<string, unknown> }) {
  return (
    <StructuredOutputStream
      schema={[
        { key: "company", label: "Company" },
        { key: "salary", label: "Base salary", type: "number" },
        { key: "stack", label: "Stack", type: "array" },
      ]}
      data={partial}
    />
  )
}`,
  },
  {
    slug: "mcp-tool-inspector",
    title: "MCP Tool Inspector",
    category: "Agent",
    drop: "48",
    tagline: "Browse a server's tools, build the arguments, read the call.",
    why: "MCP is how agents reach the world, and the surface for exploring a server is a standalone dev tool you run separately. Nothing lets you put a schema explorer inside the product you are building.",
    interaction:
      "Picking a tool renders a form straight from its JSON Schema: enums become chips, booleans a switch, arrays a comma field, numbers a stepper, each marked required or not. The JSON-RPC request below rewrites itself as you type and can be copied whole. Invoke is held shut until every required argument is filled, then the response drops in beneath as a trace, tagged result or error, with the request id stepping on each call.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "tools", type: "McpTool[]", desc: "Each with name, optional description and an inputSchema." },
      { name: "onInvoke", type: "(name, args) => unknown | Promise<unknown>", desc: "Called on Invoke. Return or resolve the result to show it in the trace." },
      { name: "serverName", type: "string", def: '"mcp-server"', desc: "Shown in the title bar." },
    ],
    usage: `import { McpInspector } from "@/components/ui/mcp-tool-inspector"

export function Usage() {
  return (
    <McpInspector
      serverName="docs-mcp"
      tools={[
        {
          name: "search_docs",
          description: "Full-text search across the docs.",
          inputSchema: {
            type: "object",
            properties: { query: { type: "string" }, limit: { type: "number" } },
            required: ["query"],
          },
        },
      ]}
      onInvoke={(name, args) => callServer(name, args)}
    />
  )
}`,
  },
  {
    slug: "rbac-permission-matrix",
    stageHeight: 400,
    title: "RBAC Permission Matrix",
    category: "Governance",
    drop: "48",
    tagline: "Roles against resources, with inheritance made visible.",
    why: "Every team settings page rebuilds this grid, and the hard part is never the checkboxes. It is showing that a role inherits a permission rather than holding it, and that someone has overridden the inheritance.",
    interaction:
      "A cell cycles inherited, allow, deny and back. Inherited cells are drawn faintly, resolved by walking the role's parent chain, so turning Admin off visibly cascades into Member and Guest. The moment an explicit grant disagrees with what it inherited, an override tag appears under the mark. Changes are counted against the baseline, and a diff bar rises from the bottom with Reset and Save; saving adopts the new state as the baseline.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "roles", type: "RbacRole[]", desc: "Each with id, name, optional inheritsFrom and locked." },
      { name: "resources", type: "RbacResource[]", desc: "Each with id, label and an optional group." },
      { name: "value", type: "RbacValue", desc: "Explicit grants only, keyed role then resource. Anything unset inherits." },
      { name: "onChange", type: "(next: RbacValue) => void", desc: "Supply to control the matrix." },
      { name: "onSave", type: "(next: RbacValue) => void", desc: "Called when the diff bar is saved." },
    ],
    usage: `import { RbacMatrix } from "@/components/ui/rbac-permission-matrix"

export function Usage() {
  const [value, setValue] = React.useState({ member: { projects: "allow" } })

  return (
    <RbacMatrix
      roles={[
        { id: "admin", name: "Admin" },
        { id: "member", name: "Member", inheritsFrom: "admin" },
      ]}
      resources={[{ id: "projects", label: "Projects" }]}
      value={value}
      onChange={setValue}
    />
  )
}`,
  },
  {
    slug: "api-key-vault",
    title: "API Key Vault",
    category: "Governance",
    drop: "48",
    tagline: "Scoped keys, revealed once, masked forever after.",
    why: "Key management is the same screen in every developer product, and the one-time reveal is the part that is always rebuilt from scratch and usually got wrong — shown too briefly, or left on screen long enough to end up in a screenshot.",
    interaction:
      "Creating a key is gated until it has a name and at least one scope. On submit the list is replaced by a reveal panel, framed amber, with the secret in full and a copy button; dismissing it is a deliberate act, and the key is never shown again. Afterwards the row carries only the prefix, a run of dots and the last four characters, with its scopes as chips and the dates underneath. Revoke turns red on hover rather than sitting red.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "keys", type: "ApiKey[]", desc: "Each with id, name, prefix, last4, scopes and optional date labels." },
      { name: "scopes", type: "ApiKeyScope[]", desc: "Scopes offered when creating a key." },
      { name: "expiryPresets", type: "{ id, label }[]", desc: "Defaults to 7, 30, 90 days and no expiry." },
      { name: "onCreate", type: "(draft) => string | Promise<string>", desc: "Return the full secret. It is shown once." },
      { name: "onRevoke", type: "(id: string) => void", desc: "Omit to hide the revoke action." },
      { name: "title", type: "string", def: '"API keys"', desc: "Shown top-left." },
    ],
    usage: `import { ApiKeyVault } from "@/components/ui/api-key-vault"

export function Usage() {
  return (
    <ApiKeyVault
      keys={keys}
      scopes={[
        { id: "read", label: "read" },
        { id: "write", label: "write" },
      ]}
      onCreate={(draft) => mintKey(draft)}
      onRevoke={(id) => revoke(id)}
    />
  )
}`,
  },
  {
    slug: "webhook-delivery-log",
    title: "Webhook Delivery Log",
    category: "Governance",
    drop: "48",
    tagline: "Every attempt, its backoff, and whether the signature held.",
    why: "When a webhook fails, the question is never just the status code — it is how many times it retried, how long it waited between tries, and whether the HMAC checked out. That trace is what turns a support thread into a two-minute fix, and no component ships it.",
    interaction:
      "Rows are colour-keyed by status class rather than pass or fail, so a 401 reads differently from a 500 at a glance. The signature badge sits on the row itself, because a failing HMAC is a different problem from a failing endpoint. Opening a row springs a drawer down with each attempt as a pill carrying its number, status and the backoff it waited, then the request and response bodies. Replay runs inline and appends the new attempt to the trace.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "deliveries", type: "WebhookDelivery[]", desc: "Each with event, url, status, time, optional attempts and bodies." },
      { name: "onReplay", type: "(id: string) => void | Promise<void>", desc: "Awaited, so the row can show its pending state." },
      { name: "title", type: "string", def: '"Deliveries"', desc: "Shown top-left." },
    ],
    usage: `import { WebhookLog } from "@/components/ui/webhook-delivery-log"

export function Usage() {
  return (
    <WebhookLog
      deliveries={deliveries}
      onReplay={async (id) => {
        await fetch(\`/api/webhooks/\${id}/replay\`, { method: "POST" })
      }}
    />
  )
}`,
  },
  {
    slug: "sso-domain-verifier",
    title: "SSO Domain Verifier",
    category: "Governance",
    drop: "48",
    tagline: "DNS proof of ownership, then the IdP is sealed in.",
    why: "Enterprise onboarding always runs through this screen, and it is where self-serve breaks: a record copied wrong, no sign that propagation takes time, no indication of what happens once it passes. It is rebuilt per product and rarely well.",
    interaction:
      "The record's name and value are each their own copy target, since those are what get mistyped. Verifying holds the button and raises a ripple pulse labelled as querying resolvers, so the wait reads as work rather than a hang. Failure says plainly that DNS can take an hour rather than implying the record is wrong. On success the status chip turns green, the stepper advances, and the IdP card unfolds already marked locked, its entity ID and ACS URL copyable.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "domain", type: "string", desc: "The domain being verified." },
      { name: "records", type: "DnsRecord[]", desc: "Each with type, name, value and an optional ttl." },
      { name: "status", type: '"pending" | "checking" | "verified" | "failed"', desc: "Supply to control the status. Omit and it tracks onVerify." },
      { name: "onVerify", type: "() => boolean | Promise<boolean>", desc: "Resolve true to verify, false to fail." },
      { name: "idp", type: "{ name, entityId, acsUrl }", desc: "Shown locked once the domain verifies." },
      { name: "failedHint", type: "string", desc: "Message shown when verification does not find the record." },
    ],
    usage: `import { SsoVerifier } from "@/components/ui/sso-domain-verifier"

export function Usage() {
  return (
    <SsoVerifier
      domain="acme.dev"
      records={[
        { type: "TXT", name: "_verify.acme.dev", value: "garnet-site-verification=8f3b", ttl: "3600" },
      ]}
      idp={{ name: "Okta SAML", entityId: "urn:garnet:sp:acme", acsUrl: "https://auth.garnet.dev/saml/acs" }}
      onVerify={() => checkDns("acme.dev")}
    />
  )
}`,
  },
  {
    slug: "timezone-meeting-planner",
    title: "Timezone Meeting Planner",
    category: "Interaction",
    drop: "48",
    tagline: "One scrubber across every city's working day.",
    why: "Distributed teams pick meeting times by counting on their fingers. Scheduling products solve it behind a paywall; component libraries skip it entirely, because the overlap bar is the hard part and a row of clocks is not the same thing.",
    interaction:
      "Each city gets a 24-cell strip banded into working, fringe and night hours from its own offset, half-hour zones included. Above them sits an overlap bar whose tint is the share of the team actually at work, outlined at the best hours of the day. Dragging anywhere on the grid moves a single scrubber across every row at once, with each city's local clock updating in its label; the readout says how many of the team that hour catches. It is a real slider, so arrow keys, Home and End all work.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "cities", type: "PlannerCity[]", desc: "Each with id, name and offset in hours from UTC. 5.5 is fine." },
      { name: "value", type: "number", desc: "The UTC hour under the scrubber, 0 to 23." },
      { name: "onChange", type: "(utcHour: number) => void", desc: "Supply to control the hour." },
      { name: "workStart", type: "number", def: "9", desc: "Local hour working hours begin." },
      { name: "workEnd", type: "number", def: "17", desc: "Local hour working hours end." },
    ],
    usage: `import { TimezonePlanner } from "@/components/ui/timezone-meeting-planner"

export function Usage() {
  const [hour, setHour] = React.useState(14)

  return (
    <TimezonePlanner
      value={hour}
      onChange={setHour}
      cities={[
        { id: "sf", name: "San Francisco", offset: -8 },
        { id: "ldn", name: "London", offset: 0 },
        { id: "blr", name: "Bengaluru", offset: 5.5 },
      ]}
    />
  )
}`,
  },
  {
    slug: "cron-schedule-builder",
    title: "Cron Schedule Builder",
    category: "Interaction",
    drop: "48",
    tagline: "Pick a shape, read the cron, see when it fires.",
    why: "Anything that runs on a schedule needs this, and the usual answer is a bare text input plus a link to a cron reference. The part that actually prevents mistakes — the next few run times — means writing a matcher, so it never gets built.",
    interaction:
      "Frequency, hour, minute and weekday controls compose the expression, and the expression is editable directly; type a cron the controls cannot express and the tab set simply reads custom rather than fighting you. Below it, the next four runs are computed by a real field matcher that handles ranges, steps and lists, including cron's rule that a restricted day-of-month and day-of-week match on either rather than both. The runs are worked out after mount, so server and client markup agree.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "value", type: "string", desc: "A five-field cron expression. Omit onChange to keep state inside." },
      { name: "onChange", type: "(cron: string) => void", desc: "Supply to control the expression." },
      { name: "timezone", type: "string", desc: "IANA zone the run times are formatted in." },
    ],
    usage: `import { CronBuilder } from "@/components/ui/cron-schedule-builder"

export function Usage() {
  const [cron, setCron] = React.useState("30 8 * * 1-5")

  return <CronBuilder value={cron} onChange={setCron} timezone="Asia/Kolkata" />
}`,
  },
  {
    slug: "column-mapper-importer",
    title: "Column Mapper",
    category: "Interaction",
    drop: "48",
    tagline: "Their headers against your schema, with the data in view.",
    why: "CSV import is a rite of passage for every B2B product, and the mapping step is the one users abandon. The paid importers charge for exactly this screen; there is no open component that does it.",
    interaction:
      "Source headers are matched to schema fields on load by a normalised name pass, exact first, then containment, never taking a field twice. Each row shows two real values from the column, because a header called date tells you nothing and 2026-01-14 tells you everything. Mapping a field outlines the row green; mapping one twice tints both amber and names the clash below. Skipped columns fade back rather than disappearing. Import stays shut until every required field is mapped exactly once.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "columns", type: "SourceColumn[]", desc: "Each with a name and a couple of sample values." },
      { name: "schema", type: "TargetField[]", desc: "Each with id, label, optional type and required." },
      { name: "value", type: "ColumnMapping", desc: "Source column name to target field id." },
      { name: "onChange", type: "(next: ColumnMapping) => void", desc: "Supply to control the mapping." },
      { name: "onConfirm", type: "(mapping: ColumnMapping) => void", desc: "Omit to hide the import action." },
      { name: "autoMatch", type: "boolean", def: "true", desc: "Run the name-matching pass on first render." },
      { name: "fileName", type: "string", def: '"import.csv"', desc: "Shown top-left." },
    ],
    usage: `import { CsvMapper } from "@/components/ui/column-mapper-importer"

export function Usage() {
  return (
    <CsvMapper
      fileName="contacts.csv"
      columns={[{ name: "email_address", samples: ["ada@acme.dev"] }]}
      schema={[{ id: "email", label: "Email", type: "email", required: true }]}
      onConfirm={(mapping) => startImport(mapping)}
    />
  )
}`,
  },
  {
    slug: "filter-query-builder",
    title: "Filter Query Builder",
    category: "Interaction",
    drop: "48",
    tagline: "Property, operator, value, compiled into pills.",
    why: "Every table, log explorer and issue list grows this control, and it is always bespoke. The operator set has to follow the field type, and that is the bit a generic chip input cannot do.",
    interaction:
      "Adding a filter opens a three-column popover, and the operators offered change with the field's type — contains and starts with for text, the comparators for numbers, before and after for dates. Enums and booleans skip the text input for their own choices. Committed filters become pills that spring in and reflow by layout animation; clicking one reopens it for editing in place. The joiner between pills toggles between AND and OR. Escape or a click outside closes without committing.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "fields", type: "FilterField[]", desc: "Each with id, label, optional type and enum options." },
      { name: "value", type: "Filter[]", desc: "The current filters. Omit onChange to keep the list inside." },
      { name: "onChange", type: "(next: Filter[]) => void", desc: "Supply to control the list." },
      { name: "join", type: '"and" | "or"', desc: "How the filters combine." },
      { name: "onJoinChange", type: "(next) => void", desc: "Supply to control the joiner." },
    ],
    usage: `import { FilterBuilder } from "@/components/ui/filter-query-builder"

export function Usage() {
  const [filters, setFilters] = React.useState([])

  return (
    <FilterBuilder
      value={filters}
      onChange={setFilters}
      fields={[
        { id: "status", label: "Status", type: "enum", options: ["open", "closed"] },
        { id: "age", label: "Age (days)", type: "number" },
      ]}
    />
  )
}`,
  },
  {
    slug: "flip-clock-countdown",
    title: "Flip Clock Countdown",
    category: "Marketing",
    drop: "49",
    tagline: "A split-flap launch clock where only the glyph turns over.",
    why: "Every launch page, waitlist and sale needs one, and the usual options are a plain number that ticks or a heavy dependency that ships its own date library. A countdown is also the easiest place in a page to create a hydration mismatch, which is why most of them flash on first paint.",
    interaction:
      "Each digit sits on a card with a hinge across its middle and a two-tone face, so the seam reads as a real flap. When a digit changes the old glyph rotates away over the hinge while the new one turns up into place on a spring — the card itself never moves, which is what keeps a row of four from jittering. The remaining time is resolved after mount and the digits show dashes until then, so server and client markup always agree. Reaching zero swaps the whole clock for a completion pill and fires onComplete exactly once.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "to", type: "Date | string | number", desc: "The instant counted down to. A string or number is passed to new Date." },
      { name: "units", type: "CountdownUnit[]", def: '["days","hours","minutes","seconds"]', desc: "Which units to show, largest first." },
      { name: "labels", type: "Partial<Record<CountdownUnit, string>>", desc: "Override the caption under any unit." },
      { name: "onComplete", type: "() => void", desc: "Fired once, when the clock reaches zero." },
      { name: "completeLabel", type: "string", def: '"We\u2019re live"', desc: "Replaces the clock once the target has passed. Pass an empty string to keep the clock at zero." },
      { name: "size", type: "number", def: "72", desc: "Digit card height in pixels. Everything else scales from it." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { FlipClockCountdown } from "@/components/ui/flip-clock-countdown"

export function Usage() {
  return (
    <FlipClockCountdown
      to="2027-03-01T09:00:00Z"
      completeLabel="Doors open"
      size={84}
    />
  )
}`,
  },
  {
    slug: "scratch-card-reveal",
    title: "Scratch Card Reveal",
    category: "Motion",
    drop: "49",
    tagline: "A canvas foil you rub off, with a way out for everyone else.",
    why: "Reveal mechanics — invite codes, discounts, results — are a stock marketing moment with no React component behind them. The ones that exist tend to be pointer-only, which locks out keyboard and screen reader users entirely and breaks outright under reduced motion.",
    interaction:
      "The foil is painted on a canvas at device pixel ratio with a woven diagonal texture, and the pointer erases it with a round brush using destination-out compositing. Releasing the pointer samples the alpha channel on an eight-pixel grid to work out how much is gone; past the threshold the remaining foil fades out on its own and onReveal fires exactly once. A ResizeObserver repaints the foil when the card changes size, so it never ends up stretched. Reduced motion skips the foil and shows the content, and there is always a plain button for anyone not using a pointer.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "children", type: "React.ReactNode", desc: "What sits under the foil." },
      { name: "coverLabel", type: "string", def: '"Scratch to reveal"', desc: "Words printed on the foil." },
      { name: "coverHint", type: "string", desc: "A second, smaller line on the foil." },
      { name: "brushSize", type: "number", def: "26", desc: "Radius of the scratch brush in CSS pixels." },
      { name: "revealAt", type: "number", def: "0.52", desc: "Fraction scratched away before the rest clears itself." },
      { name: "onReveal", type: "() => void", desc: "Fired once, when the card clears." },
      { name: "revealed", type: "boolean", desc: "Skips the foil entirely — for a code already claimed." },
      { name: "className", type: "string", desc: "Merged onto the root element, which carries data-revealed." },
    ],
    usage: `import { ScratchCardReveal } from "@/components/ui/scratch-card-reveal"

export function Usage({ code }: { code: string }) {
  return (
    <ScratchCardReveal coverLabel="Scratch to reveal" coverHint="early access code">
      <code>{code}</code>
    </ScratchCardReveal>
  )
}`,
  },
  {
    slug: "diff-split-viewer",
    title: "Diff Split Viewer",
    category: "Interaction",
    drop: "49",
    tagline: "A real line diff, split or unified, with the columns kept in step.",
    why: "Code review, config history and AI-proposed edits all need a diff, and the usual answer is either a heavyweight editor bundle or a naive line-by-line compare that reports every line as changed the moment one is inserted. The alignment is the hard part and it is what gets skipped.",
    interaction:
      "Lines are diffed with a longest-common-subsequence pass, so inserting a line shifts nothing after it — only the insertion is marked. Runs of removals and additions are zipped into paired rows, which is what keeps the two columns aligned instead of drifting apart. Split view tints removals on the left and additions on the right and greys the blank counterpart; unified view collapses to one column with signs. Past 1,200 lines the quadratic table is abandoned for a positional compare rather than locking the tab up, and an optional context window hides unchanged stretches.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "before", type: "string", desc: "The original text." },
      { name: "after", type: "string", desc: "The changed text." },
      { name: "beforeLabel", type: "string", def: '"Before"', desc: "Heading over the left column." },
      { name: "afterLabel", type: "string", def: '"After"', desc: "Heading over the right column." },
      { name: "view", type: '"split" | "unified"', desc: "Supply with onViewChange to control the toggle." },
      { name: "onViewChange", type: "(next: DiffView) => void", desc: "Omit to let the component own the toggle." },
      { name: "title", type: "string", desc: "Filename or label shown beside the counts." },
      { name: "context", type: "number", desc: "Hide unchanged lines beyond this many either side of a change." },
    ],
    usage: `import { DiffSplitViewer } from "@/components/ui/diff-split-viewer"

export function Usage({ before, after }: { before: string; after: string }) {
  return (
    <DiffSplitViewer
      before={before}
      after={after}
      title="lib/rate-limit.ts"
      beforeLabel="main"
      afterLabel="pr #412"
    />
  )
}`,
  },
  {
    slug: "floating-toolbar-editor",
    title: "Floating Toolbar Editor",
    category: "Interaction",
    drop: "49",
    tagline: "A formatting bar that finds the selection in a plain textarea.",
    why: "Selection toolbars are everywhere in modern editors and every implementation reaches for contenteditable or a full editor framework to get them. In a textarea — which is what most forms actually use — the browser exposes no rectangle for the selection at all, so the feature is usually abandoned rather than solved.",
    interaction:
      "The text is mirrored into a hidden twin with identical font, padding, leading and wrapping, a marker span is placed around the selected range, and that span is measured — which is the only way to locate a textarea's selection. The bar springs up above it with a pointer beneath, tracks scroll, and pressing a button wraps or unwraps the selection rather than only wrapping, so Bold twice returns the text to where it started. Blur is delayed 140ms so a toolbar click lands before the bar disappears, and mousedown is prevented so the selection survives the press.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "value", type: "string", desc: "Markdown source. Omit onChange to keep it inside." },
      { name: "onChange", type: "(next: string) => void", desc: "Supply to control the text." },
      { name: "items", type: "ToolbarItem[]", desc: "The actions offered. Each wraps the selection or prefixes the line." },
      { name: "placeholder", type: "string", desc: "Shown while the editor is empty." },
      { name: "rows", type: "number", def: "10", desc: "Rows of visible text." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { FloatingToolbarEditor } from "@/components/ui/floating-toolbar-editor"

export function Usage() {
  const [body, setBody] = React.useState("")

  return <FloatingToolbarEditor value={body} onChange={setBody} rows={12} />
}`,
  },
  {
    slug: "notification-inbox-drawer",
    stageHeight: 430,
    title: "Notification Inbox Drawer",
    category: "Interaction",
    drop: "49",
    tagline: "A bell, a count, and an inbox that knows what you have read.",
    why: "Every application grows a notification bell, and the read state is where they all go wrong — either it lives only on the server so the UI lags a round trip, or only on the client so it forgets. This one works both ways from the same props.",
    interaction:
      "Supply onRead and the parent owns read state; omit it and the component tracks it internally, so the same component works in a prototype and in production without a rewrite. The badge springs on each change and is keyed by its own count, so going from two to one is a visible movement rather than a silent swap. Items group under day headings that stick while the list scrolls, filter down to unread or mentions, and reflow by layout animation when the filter changes. Escape and a click outside both close it.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "notifications", type: "InboxNotification[]", desc: "Each with title, a pre-formatted atLabel, and an optional group, kind and actor." },
      { name: "onRead", type: "(id: string) => void", desc: "Supply to own read state. Omit and the component tracks it itself." },
      { name: "onReadAll", type: "() => void", desc: "Called by Mark all read." },
      { name: "onOpenItem", type: "(item: InboxNotification) => void", desc: "Called when an item is pressed, after it is marked read." },
      { name: "side", type: '"right" | "left"', def: '"right"', desc: "Which edge the panel is anchored to." },
      { name: "label", type: "string", def: '"Notifications"', desc: "Panel heading and the trigger's accessible name." },
    ],
    usage: `import { NotificationInboxDrawer } from "@/components/ui/notification-inbox-drawer"

export function Usage({ items }: { items: InboxNotification[] }) {
  return (
    <NotificationInboxDrawer
      notifications={items}
      onRead={(id) => markRead(id)}
      onReadAll={() => markAllRead()}
    />
  )
}`,
  },
  {
    slug: "interactive-changelog-feed",
    title: "Interactive Changelog Feed",
    category: "Marketing",
    drop: "49",
    tagline: "A release timeline whose entries open where they sit.",
    why: "Changelogs are either a wall of markdown nobody scans or a feed with no way to find the one line you care about. Filtering by change type is the thing readers actually want, and almost no public changelog offers it.",
    interaction:
      "Each release sits on a timeline rail whose node is tinted by its semver tag, and opens in place on a height spring rather than navigating away. The filter row is built from the change kinds actually present in the data, so it never offers a chip that would empty the list; filtering hides whole releases that have nothing left rather than leaving empty shells behind. Several releases can be open at once, because comparing two is the common case.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "releases", type: "ChangelogRelease[]", desc: "Each with version, a pre-formatted dateLabel, changes and an optional semver tag." },
      { name: "defaultOpenId", type: "string | null", desc: "Which release starts expanded. Pass null for none. Defaults to the first." },
      { name: "hideFilters", type: "boolean", def: "false", desc: "Hide the change-kind filter row." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { InteractiveChangelogFeed } from "@/components/ui/interactive-changelog-feed"

export function Usage({ releases }: { releases: ChangelogRelease[] }) {
  return <InteractiveChangelogFeed releases={releases} />
}`,
  },
  {
    slug: "architectural-roadmap-board",
    title: "Roadmap Board",
    category: "Marketing",
    drop: "49",
    tagline: "A public roadmap whose cards reorder as they are voted.",
    why: "Public roadmaps build trust and every product eventually wants one, but the vote interaction is where they break — the count updates and the card stays put, so nothing tells you the vote mattered.",
    interaction:
      "Voting re-sorts the column immediately and the cards travel to their new positions by layout animation, so the vote has a visible consequence. The count itself is keyed by its value and slides in from the direction the vote went, up for added and down for removed. Like the inbox, it works either way: supply onVote and the parent owns it, omit it and the board reconciles its own optimistic count against the incoming votes.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "columns", type: "RoadmapColumn[]", desc: "Each with id, title and an optional hint line." },
      { name: "items", type: "RoadmapItem[]", desc: "Each with columnId, title, votes and optional detail, category and etaLabel." },
      { name: "onVote", type: "(id: string, nextVoted: boolean) => void", desc: "Supply to own vote state. Omit and the board tracks it itself." },
      { name: "sortByVotes", type: "boolean", def: "true", desc: "Sort each column by vote count, highest first." },
      { name: "className", type: "string", desc: "Merged onto the root element." },
    ],
    usage: `import { ArchitecturalRoadmapBoard } from "@/components/ui/architectural-roadmap-board"

export function Usage({ items }: { items: RoadmapItem[] }) {
  return (
    <ArchitecturalRoadmapBoard
      columns={[
        { id: "planned", title: "Planned" },
        { id: "building", title: "Building" },
        { id: "shipped", title: "Shipped" },
      ]}
      items={items}
      onVote={(id, next) => castVote(id, next)}
    />
  )
}`,
  },
  {
    slug: "budget-burn-forecast",
    title: "Budget Burn Forecast",
    category: "Governance",
    drop: "49",
    tagline: "Spend to date, the budget line, and where the run rate lands.",
    why: "A spend number against a budget number tells you nothing until someone works out the pacing in their head. The useful question is whether today's run rate overshoots by month end, and that projection is the part every usage dashboard leaves out.",
    interaction:
      "Cumulative spend is drawn as a filled path that strokes itself in on mount, then a dashed projection continues from the last point to the end of the period at the trailing run rate — averaged over a window, so one spike last week does not dominate the forecast. The budget sits behind it as a dashed rule with its own tag. The whole card takes its colour from the forecast rather than from spend to date: under, tight within five percent, or over.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "budget", type: "number", desc: "The budget for the whole period." },
      { name: "points", type: "BurnPoint[]", desc: "Cumulative spend so far, oldest first — not daily deltas." },
      { name: "periodLength", type: "number", desc: "Length of the period, in the same unit as the points." },
      { name: "currency", type: "string", def: '"$"', desc: "Prefix for every figure." },
      { name: "title", type: "string", def: '"Budget burn"', desc: "Shown top-left." },
      { name: "window", type: "number", def: "7", desc: "How many trailing points the run rate is averaged over." },
    ],
    usage: `import { BudgetBurnForecast } from "@/components/ui/budget-burn-forecast"

export function Usage({ points }: { points: BurnPoint[] }) {
  return (
    <BudgetBurnForecast
      budget={12000}
      points={points}
      periodLength={30}
      title="Inference spend"
    />
  )
}`,
  },
  {
    slug: "interactive-roi-calculator",
    title: "ROI Calculator",
    category: "Marketing",
    drop: "49",
    tagline: "Sliders in, figures out — and the maths stays yours.",
    why: "Every B2B site wants a value calculator and every component that tries to be one bakes in a formula that is wrong for almost everybody. The reusable part is the control surface and the way the numbers settle, not the arithmetic.",
    interaction:
      "The consumer supplies a compute function and gets back the whole surface — sliders with live readouts, a results grid, a headline figure and a reset that only appears once something has been moved. Each output value is keyed by its own text, so dragging a slider makes the figures roll rather than flicker, and a thrown compute returns no outputs instead of taking the page down. The sliders are real range inputs restyled with a gradient track, so keyboard and screen-reader support come for free.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "inputs", type: "RoiInput[]", desc: "Each with label, min, max, a starting value and optional step, unit, prefix and hint." },
      { name: "compute", type: "(values) => RoiOutput[]", desc: "Derives the outputs. The maths belongs to the consumer." },
      { name: "onChange", type: "(values) => void", desc: "Fired whenever a slider moves." },
      { name: "title", type: "string", def: '"Estimate your return"', desc: "Shown top-left." },
      { name: "note", type: "string", desc: "A line of assumptions under the results." },
    ],
    usage: `import { InteractiveRoiCalculator } from "@/components/ui/interactive-roi-calculator"

export function Usage() {
  return (
    <InteractiveRoiCalculator
      inputs={[
        { id: "seats", label: "Seats", min: 1, max: 200, value: 24 },
        { id: "hours", label: "Hours saved weekly", min: 0, max: 20, step: 0.5, value: 3.5, unit: "hrs" },
      ]}
      compute={(v) => [
        { label: "Net annual return", value: formatMoney(v.seats * v.hours * 46 * 65), emphasis: true },
      ]}
    />
  )
}`,
  },
      {
    slug: "letter-roll-button",
    title: "Letter Roll Button",
    category: "Marketing",
    drop: "50",
    tagline: "The label leaves one character at a time, and a second copy arrives behind it.",
    why: "Agency sites have used this button for years and it is still almost always hand-rolled, usually in a way that breaks screen readers because the label has been shredded into spans.",
    interaction:
      "Each character is its own element with a transition-delay keyed to its index, so the label peels away left to right while a duplicate rolls up to replace it. The real label is kept in a visually-hidden span and the glyphs are aria-hidden, so assistive tech reads one word rather than eleven letters. Focus triggers the same roll as hover, so keyboard users see it too. Under prefers-reduced-motion the second row is removed entirely rather than animated.",
    dependencies: [],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "children", type: "string", desc: "The label. Rolled one character at a time, so keep it short." },
      { name: "href", type: "string", desc: "Renders an anchor instead of a button." },
      { name: "variant", type: '"solid" | "outline" | "ghost"', desc: "Defaults to solid, which uses the theme accent." },
      { name: "size", type: '"sm" | "md" | "lg"', desc: "Defaults to md." },
      { name: "stagger", type: "number", desc: "Milliseconds between adjacent characters. Defaults to 18." },
      { name: "disabled", type: "boolean", desc: "Disables the button and drops the roll." },
    ],
    usage: `<LetterRollButton href="/contact" size="lg">
  Book A Call
</LetterRollButton>`,
  },
  {
    slug: "numbered-inquiry-form",
    title: "Numbered Inquiry Form",
    category: "Marketing",
    drop: "50",
    tagline: "A project enquiry laid out as numbered questions, not stacked boxes.",
    why: "A contact form that looks like a form gets form-shaped answers. Numbering the questions and stripping the boxes makes it read as a conversation, which is why studio sites keep rebuilding this layout by hand.",
    interaction:
      "Each question is a numbered row with an underline field; the number picks up the accent while its row has focus. Choice questions render as multi-select chips with aria-pressed rather than a select element. Submitting with something missing does not just redden the row — it moves focus to the first unanswered question, so a long form stays usable without scrolling to hunt for the problem. Errors animate in and clear as soon as the field is touched.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "fields", type: "InquiryField[]", desc: "Each with id, label, optional type (text, email, textarea, choice), required and options." },
      { name: "title", type: "string", desc: "Heading above the questions." },
      { name: "note", type: "string", desc: "Small line under the heading, e.g. expected reply time." },
      { name: "submitLabel", type: "string", desc: "Defaults to Submit." },
      { name: "onSubmit", type: "(values) => void", desc: "Fires once every required field is filled." },
    ],
    usage: `<NumberedInquiryForm
  title="Get your project estimate for free"
  note="We usually respond within a few days."
  submitLabel="Submit & Book A Call"
  fields={[
    { id: "name", label: "What's your name?", required: true },
    { id: "email", label: "What's your email?", type: "email", required: true },
    {
      id: "services",
      label: "What services are you looking for?",
      type: "choice",
      required: true,
      options: ["Product Design", "Web Development", "SEO"],
    },
    { id: "message", label: "Your message", type: "textarea", required: true },
  ]}
  onSubmit={(values) => send(values)}
/>`,
  },
  {
    slug: "case-study-result-card",
    title: "Case Study Result Card",
    category: "Marketing",
    drop: "50",
    tagline: "Leads with the number the work moved, not the screenshot.",
    why: "Portfolio entries usually lead with a picture and bury the outcome in a paragraph. Giving the result its own column makes a list of projects scannable as a list of results, which is what a prospective client is actually reading for.",
    interaction:
      "Two columns: what was shipped on the left as a summary plus deliverable chips, and the single number the case is remembered for on the right, set in the accent at display size. Rows reveal on scroll with a stagger capped at four, so a long list does not turn into a slow cascade. Given an href the whole row becomes a link, the hairline picks up the accent on hover and the arrow drifts out. Under 720px the result moves below the summary and left-aligns.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "client", type: "string", desc: "Client or project name." },
      { name: "summary", type: "string", desc: "What the work was." },
      { name: "categories", type: "string[]", desc: "Sector or discipline chips beside the name." },
      { name: "statValue", type: "string", desc: "The headline figure, e.g. 40% or 2.4x." },
      { name: "statLabel", type: "string", desc: "What the figure measures." },
      { name: "deliverables", type: "string[]", desc: "What was actually shipped." },
      { name: "href", type: "string", desc: "Makes the whole row a link." },
      { name: "index", type: "number", desc: "Position in a list — drives the reveal stagger only." },
    ],
    usage: `<CaseStudyResultCard
  client="Lexos"
  categories={["Developer Tool", "Design"]}
  summary="Redesigned the landing page and built a high-performance dashboard."
  statValue="40%"
  statLabel="faster page loads"
  deliverables={["Landing Page Redesign", "Dashboard Development"]}
  href="/work/lexos"
  index={0}
/>`,
  },
  {
    slug: "floating-proof-badges",
    title: "Floating Proof Badges",
    category: "Marketing",
    drop: "50",
    tagline: "Engagement pills that drift around whatever the hero is selling.",
    why: "Growth and social products all put little like-and-follower pills around the hero shot, and they are almost always flat PNGs — which means they cannot be themed, cannot be localised, and go blurry on a retina display. There is no reason they should not be DOM.",
    interaction:
      "Each badge is placed as a percentage of the frame, so the arrangement holds at any width, and drifts on its own duration and phase — no two ever pulse in unison, which is what makes an image-based version look pasted on. Scale rides a CSS variable rather than the transform, so the drift animation cannot clobber it. Badges are pointer-events: none and carry no semantic weight, so they never sit between the reader and a control. Reduced motion keeps the arrangement and drops the drift.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "badges", type: "ProofBadge[]", desc: "Each with value, optional icon (heart, person, comment, star, bolt), x and y as percentages, and optional scale." },
      { name: "children", type: "ReactNode", desc: "The subject the badges float around." },
      { name: "driftSeconds", type: "number", desc: "Seconds for one drift cycle. Defaults to 6." },
      { name: "driftPx", type: "number", desc: "Drift distance in pixels. Defaults to 10." },
    ],
    usage: `<FloatingProofBadges
  badges={[
    { id: "a", value: "33", icon: "heart", x: 4, y: 14 },
    { id: "b", value: "91K", icon: "heart", x: 1, y: 62, scale: 1.1 },
  ]}
>
  <img src="/hero.jpg" alt="" />
</FloatingProofBadges>`,
  },
  {
    slug: "promo-bar",
    title: "Promo Bar",
    category: "Marketing",
    drop: "50",
    tagline: "The strip above the nav, and the dismiss that actually collapses it.",
    why: "Every SaaS site has one and most of them hide on dismiss rather than collapse, which leaves a band of empty space pushing the page down. Animating the height instead means the layout closes up properly.",
    interaction:
      "Dismissing animates the bar's height to zero on a spring, so the page reclaims the space rather than keeping a gap. Uncontrolled by default; pass open and onDismiss to drive it from outside, for instance to remember the dismissal. Accent tone picks up the theme accent, contrast tone goes near-black. The CTA renders as a link or a button depending on whether an href is given, and its arrow nudges on hover.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "message", type: "string", desc: "The announcement text." },
      { name: "tag", type: "string", desc: "Small chip shown before the message." },
      { name: "ctaLabel", type: "string", desc: "Optional call to action." },
      { name: "ctaHref", type: "string", desc: "Renders the CTA as a link instead of a button." },
      { name: "dismissible", type: "boolean", desc: "Show the close button. Defaults to true." },
      { name: "open", type: "boolean", desc: "Controlled visibility. Leave unset to self-manage." },
      { name: "onDismiss", type: "() => void", desc: "Fires when the bar is closed." },
      { name: "tone", type: '"accent" | "contrast"', desc: "Defaults to accent." },
    ],
    usage: `<PromoBar
  tag="New"
  message="Try Spherule 14 days for free, no credit card required"
  ctaLabel="Start trial"
  ctaHref="/signup"
/>`,
  },
  {
    slug: "project-index-table",
    title: "Project Index Table",
    category: "Marketing",
    drop: "50",
    tagline: "A portfolio as an index, with the preview trailing your cursor.",
    why: "A card grid makes five projects look like five products. An index makes them look like a body of work, which is what a designer's site is actually arguing. The hover preview is what lets you drop the thumbnails without losing the pictures.",
    interaction:
      "Rows carry a project name and as many metadata columns as you give them. Hovering or focusing a row raises it and tints the name; the preview panel follows the pointer on a spring so it trails rather than snaps. One panel is reused across every row — mounting a fresh panel per row would restart the spring on each hover, which reads as a jump. Keyboard focus drives the same highlight, and the preview is suppressed entirely under reduced motion and below 760px, where it would cover the row it describes.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "rows", type: "ProjectIndexRow[]", desc: "Each with project, a meta array for the remaining columns, and optional href and preview." },
      { name: "headings", type: "string[]", desc: "Column headings. Defaults to Project, Service, Duration, Year." },
      { name: "preview", type: "boolean", desc: "Show the pointer-following preview. Defaults to true." },
    ],
    usage: `<ProjectIndexTable
  rows={[
    {
      id: "astrae",
      project: "Astrae",
      meta: ["Design", "3 weeks", "2025"],
      href: "/work/astrae",
      preview: <img src="/work/astrae.jpg" alt="" />,
    },
  ]}
/>`,
  },
  {
    slug: "floating-intro-bubble",
    title: "Floating Intro Bubble",
    category: "Marketing",
    drop: "50",
    tagline: "The corner picture-in-picture that introduces the person behind the site.",
    why: "Freelance and studio sites keep adding a little video of the founder in the corner, and it keeps being built as a fixed div with a video in it that covers the content on a phone and cannot be dismissed. The pattern is fine; the implementations are not.",
    interaction:
      "The bubble mounts on a delay rather than rendering hidden, so it costs nothing until it is due, then springs in from below with the greeting chip popping in behind it a beat later. The media is a slot — pass a video, an image, anything — and omitting it falls back to initials on an accent wash rather than an empty box. It hides itself below 720px, where a corner bubble covers the content it is meant to support, and it can be dismissed outright. Hover lifts the frame; reduced motion keeps the bubble and drops the spring.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "greeting", type: "string", desc: "Chip beside the bubble. Defaults to Hello!." },
      { name: "caption", type: "string", desc: "Lower-third caption over the media." },
      { name: "media", type: "ReactNode", desc: "Video, image or anything else. Falls back to initials." },
      { name: "name", type: "string", desc: "Used for the fallback initials and the accessible label." },
      { name: "corner", type: '"bottom-right" | "bottom-left"', desc: "Which corner it anchors to." },
      { name: "delayMs", type: "number", desc: "Milliseconds before it appears. Defaults to 1200." },
      { name: "dismissible", type: "boolean", desc: "Show the close button. Defaults to true." },
      { name: "onOpen", type: "() => void", desc: "Fires when the bubble is activated; adds a play affordance." },
      { name: "hideBelow", type: "number", desc: "Viewport width below which it hides. Defaults to 720." },
    ],
    usage: `<FloatingIntroBubble
  name="Denzel Obeng"
  greeting="Hello!"
  caption="Design and product"
  media={<video src="/intro.mp4" autoPlay loop muted playsInline />}
  onOpen={() => openIntroModal()}
/>`,
  },
  {
    slug: "alternating-feature-rows",
    title: "Alternating Feature Rows",
    category: "Marketing",
    drop: "50",
    tagline: "Copy one side, media the other, flipping each row.",
    why: "The catalogue had a bento, a card grid and a media wall, but not the oldest marketing layout there is. A feature that needs a paragraph and a picture does not fit in a card, and stacking four of them in one column reads as a list rather than an argument.",
    interaction:
      "Each row reveals as it enters, with the copy and the media arriving from opposite sides so the row assembles inward instead of sliding in as one block. Sides alternate from whichever edge you start on. Both columns are minmax(0, 1fr), never implicit — the media slot takes anything, including a live component, and an intrinsic width would otherwise size the track and push the copy out. Below 820px the media moves above the copy on every row rather than alternating, which would leave a column of orphaned pictures.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "rows", type: "FeatureRowItem[]", desc: "Each with title, description and optional eyebrow, bullets, media, ctaLabel and href." },
      { name: "startSide", type: '"left" | "right"', desc: "Which side the first row's media sits on. Defaults to right." },
    ],
    usage: `<AlternatingFeatureRows
  startSide="right"
  rows={[
    {
      id: "ai",
      eyebrow: "Artificial intelligence",
      title: "Models trained on your data",
      description: "Fine-tuned on what your business knows.",
      bullets: ["Private training data", "Deployed in your cloud"],
      ctaLabel: "See the approach",
      href: "/ai",
      media: <img src="/ai.jpg" alt="" />,
    },
  ]}
/>`,
  },
  {
    slug: "device-frame-mockup",
    title: "Device Frame Mockup",
    category: "Marketing",
    drop: "50",
    tagline: "A phone or tablet shell around anything you put on the screen.",
    why: "Every app landing page needs one and almost every one ships a PNG of a handset — which dates the moment the hardware does, cannot hold a live component, and adds a heavy image to the fold. The catalogue had a browser window and no device at all.",
    interaction:
      "The shell is drawn, not imaged: bezel, side buttons, notch, status bar and home indicator are all CSS and inline SVG, so it scales to any width and costs nothing to download. The screen is a slot, so it takes a screenshot, a video or a live Garnet component, and anything inside is clipped to the rounded screen. Phone and tablet differ in aspect, corner radius and which buttons exist. Tilt presents it three-quarter; float gives it a slow drift. Reduced motion drops both the float and the tilt, because a rotated frame is harder to read for anyone who asked for less movement.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "children", type: "ReactNode", desc: "What appears on the screen — screenshot, video or live component." },
      { name: "device", type: '"phone" | "tablet"', desc: "Defaults to phone." },
      { name: "width", type: "number", desc: "Frame width in px; aspect follows the device. Defaults to 280." },
      { name: "notch", type: "boolean", desc: "Draw the notch. Defaults to true for phones." },
      { name: "time", type: "string", desc: "Status bar time. Omit to hide the status bar." },
      { name: "tilt", type: "number", desc: "Rotation in degrees for a three-quarter presentation." },
      { name: "float", type: "boolean", desc: "Slow vertical drift. Off by default." },
      { name: "label", type: "string", desc: "Accessible description of what is on the screen." },
    ],
    usage: `<DeviceFrameMockup width={260} tilt={-6} float label="Phone showing the inbox">
  <img src="/screens/inbox.png" alt="" />
</DeviceFrameMockup>`,
  },
  {
    slug: "store-badge-row",
    title: "Store Badge Row",
    category: "Marketing",
    drop: "50",
    tagline: "The app-store buttons under a mobile hero, with the artwork left to you.",
    why: "Hand-rolled store buttons are everywhere and most of them redraw the platform logos, which Apple and Google both prohibit — they supply the badge artwork and require you use it. This gives you the layout, the hit area and the hover, and leaves the mark to the file they hand you.",
    interaction:
      "Each badge is a caption line over a name, with the platform glyph in a slot. The default glyph is a neutral download arrow, deliberately not a platform mark: pass the official asset into icon when you ship. Badges stay light on a dark page, which is what both stores' guidelines ask for, while the note underneath flips with the theme. Hover lifts the badge; the row wraps and can be centred.",
    dependencies: [],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "badges", type: "StoreBadge[]", desc: "Each with caption, name, href and an optional icon slot for the official artwork." },
      { name: "size", type: '"sm" | "md"', desc: "Defaults to md." },
      { name: "note", type: "string", desc: "Small line under the row." },
      { name: "align", type: '"start" | "center"', desc: "Defaults to start." },
    ],
    usage: `<StoreBadgeRow
  align="center"
  note="Free on iOS and Android"
  badges={[
    {
      id: "ios",
      caption: "Download on the",
      name: "App Store",
      href: "https://apps.apple.com/...",
      icon: <img src="/badges/apple.svg" alt="" />,
    },
    { id: "play", caption: "Get it on", name: "Google Play", href: "https://play.google.com/..." },
  ]}
/>`,
  },
  {
    slug: "scribble-annotation",
    title: "Scribble Annotation",
    category: "Marketing",
    drop: "50",
    tagline: "The hand-drawn circle around the one word that matters.",
    why: "Marketing pages have been ringing a word in marker pen for a decade, and it is almost always shipped as a PNG pinned over the text — which means it cannot be recoloured, does not reflow when the headline wraps, and goes soft on a retina display.",
    interaction:
      "Five marks — circle, underline, strike, box and arrow — each drawn as a path in a 100x50 box with preserveAspectRatio none, so they stretch to whatever they wrap however the line breaks. Each path overshoots its own start, which is what reads as hand-drawn rather than geometric, and the stroke uses vectorEffect non-scaling-stroke so stretching the box never thickens the line. The mark animates its pathLength in on scroll, or on mount if you ask. Enclosing shapes sit behind the text; strike sits over it, which is the one case where covering the glyphs is the point. Reduced motion renders the finished mark without drawing it.",
    dependencies: ["motion"],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "children", type: "ReactNode", desc: "The text to annotate." },
      { name: "shape", type: '"circle" | "underline" | "strike" | "box" | "arrow"', desc: "Defaults to circle." },
      { name: "color", type: "string", desc: "Any CSS colour. Defaults to the theme accent." },
      { name: "strokeWidth", type: "number", desc: "Stroke width before stretching. Defaults to 2.2." },
      { name: "trigger", type: '"view" | "mount"', desc: "Draw on scroll into view, or immediately. Defaults to view." },
      { name: "delay", type: "number", desc: "Seconds before the stroke starts. Defaults to 0.2." },
      { name: "duration", type: "number", desc: "Seconds the stroke takes. Defaults to 0.75." },
    ],
    usage: `<h1>
  Get early <ScribbleAnnotation shape="circle">Access</ScribbleAnnotation>
</h1>`,
  },
  {
    slug: "hatched-frame",
    stageHeight: 310,
    title: "Hatched Frame",
    category: "Marketing",
    drop: "50",
    tagline: "Diagonal-hatch bands and registration marks, for pages that want to look like a document.",
    why: "Coming-soon and waitlist pages keep reaching for the same technical-drawing treatment — hatched tape at the edges, little L-shaped crop marks at the corners — and it is almost always shipped as a background image, which cannot recolour and goes soft when the page gets wider.",
    interaction:
      "Bands are a single repeating-linear-gradient reused on every edge, so the stripe angle, pitch and thickness are all variables rather than four hand-tuned images. Crop marks are two borders per corner, which is why they stay exactly one pixel wide at any zoom. Edges can be block only, which is the usual treatment, or all four. Every colour derives from currentColor, so the frame inherits whatever it is dropped into rather than needing a theme of its own. Bands thin out below 560px, where a 26px tape on each edge eats a phone screen.",
    dependencies: [],
    credits: ["Original Garnet UI component"],
    props: [
      { name: "children", type: "ReactNode", desc: "What the frame wraps." },
      { name: "band", type: "number", desc: "Band thickness in pixels. Defaults to 26." },
      { name: "angle", type: "number", desc: "Stripe angle in degrees. Defaults to 45." },
      { name: "pitch", type: "number", desc: "Stripe pitch in pixels. Defaults to 9." },
      { name: "edges", type: '"block" | "all"', desc: "Top and bottom only, or all four. Defaults to block." },
      { name: "cropMarks", type: "boolean", desc: "L-shaped corner marks. Defaults to true." },
      { name: "color", type: "string", desc: "Stripe colour. Defaults to currentColor at low alpha." },
    ],
    usage: `<HatchedFrame edges="block">
  <ComingSoonHero />
</HatchedFrame>`,
  },
  {
    slug: "label",
    title: "Label",
    category: "Interaction",
    drop: "51",
    tagline: "The form label every other field pairs with.",
    why: "Wrapping a control in its label breaks the moment the control is a composite widget rather than a single input, so this uses htmlFor instead. It also carries the required marker and an optional hint, which is where inconsistency usually creeps into a form.",
    interaction:
      "No motion. The asterisk is decorative and hidden from assistive tech; the word 'required' is announced instead, so the requirement is heard rather than inferred from a symbol.",
    dependencies: [],
    props: [
      { name: "required", type: "boolean", def: "false", desc: "Shows an asterisk and announces 'required'." },
      { name: "hint", type: "string", desc: "Secondary text after the label, e.g. 'optional'." },
      { name: "htmlFor", type: "string", desc: "Id of the control this labels." },
    ],
    usage: `<Label htmlFor="email" required>Email address</Label>`,
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    category: "Interaction",
    drop: "51",
    tagline: "A checkbox that keeps the real input underneath.",
    why: "Most hand-rolled checkboxes replace the native input with a div and then spend the rest of their life re-implementing focus, keyboard, form submission and autofill — usually incompletely. This keeps the input in the DOM and draws over it, so all of that comes from the browser. It also supports the indeterminate state, which is a DOM property and cannot be set in JSX.",
    interaction:
      "The tick is drawn along its own path rather than faded in, so it reads as a mark being made. The box springs slightly on press. The indeterminate dash draws from the centre out. Everything collapses to an instant state change under prefers-reduced-motion.",
    dependencies: ["motion"],
    props: [
      { name: "checked", type: "boolean", desc: "Controlled state." },
      { name: "defaultChecked", type: "boolean", desc: "Uncontrolled initial state." },
      { name: "indeterminate", type: "boolean", def: "false", desc: "Neither on nor off — a partly-selected parent." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", desc: "Fires on change." },
      { name: "label", type: "ReactNode", desc: "Label text beside the box." },
      { name: "description", type: "ReactNode", desc: "Secondary line, linked via aria-describedby." },
      { name: "size", type: "number", def: "18", desc: "Box edge in px." },
    ],
    usage: `<Checkbox
  label="Email me order updates"
  description="Shipping and delivery only"
  onCheckedChange={setOn}
/>`,
  },
  {
    slug: "radio-group",
    title: "Radio Group",
    category: "Interaction",
    drop: "51",
    tagline: "Radios with one dot that travels between them.",
    why: "Built on real inputs sharing a name, so arrow-key roving and form submission come from the browser rather than from a keydown handler someone has to maintain. The card variant turns the whole row into a target, which is what delivery and plan pickers actually need.",
    interaction:
      "The selected dot is a single shared element moved with a layout animation, so changing option reads as one mark travelling rather than two crossfading. Card rows carry the accent as a ring when chosen.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "string", desc: "Controlled selection." },
      { name: "defaultValue", type: "string", desc: "Uncontrolled initial selection." },
      { name: "onValueChange", type: "(value: string) => void", desc: "Fires on change." },
      { name: "variant", type: '"plain" | "card"', def: '"plain"', desc: "Card makes the whole row a target." },
      { name: "orientation", type: '"vertical" | "horizontal"', def: '"vertical"', desc: "Layout direction." },
      { name: "meta", type: "ReactNode", desc: "On an item: right-aligned slot for a price or duration." },
    ],
    usage: `<RadioGroup variant="card" defaultValue="express" aria-label="Delivery">
  <RadioGroupItem value="standard" label="Standard" description="4-6 days" meta="Free" />
  <RadioGroupItem value="express" label="Express" description="2 days" meta="£6.00" />
</RadioGroup>`,
  },
  {
    slug: "select",
    title: "Select",
    category: "Interaction",
    drop: "51",
    tagline: "A listbox that still behaves like a native select.",
    why: "A native select cannot show two lines per option or be themed consistently across platforms, which is why everyone rebuilds it — and why most rebuilds lose typeahead, Home/End and form submission. This is a listbox with all of those put back, plus a hidden input so it still posts with the form.",
    interaction:
      "Arrow keys move through enabled options and skip disabled ones, Home and End jump to the ends, typing jumps to the next option starting with those letters, Escape closes and returns focus to the trigger. Opening lands on the current value rather than the top. The list springs open from its top edge and the caret rotates.",
    dependencies: ["motion"],
    props: [
      { name: "options", type: "SelectOption[]", desc: "Value, label, optional description, disabled and group." },
      { name: "value", type: "string", desc: "Controlled selection." },
      { name: "onValueChange", type: "(value: string) => void", desc: "Fires on commit." },
      { name: "placeholder", type: "string", def: '"Select…"', desc: "Shown when nothing is chosen." },
      { name: "name", type: "string", desc: "Submits with the surrounding form via a hidden input." },
      { name: "matchWidth", type: "boolean", def: "true", desc: "Size the list to the trigger." },
    ],
    usage: `<Select
  options={countries}
  value={country}
  onValueChange={setCountry}
  aria-label="Country"
/>`,
  },
  {
    slug: "payment-card-input",
    title: "Payment Card Input",
    category: "Interaction",
    drop: "51",
    tagline: "Card entry with brand detection, Luhn and a flip to the CVC.",
    why: "This is the form every checkout needs and almost every library puts behind a paywall. It formats per brand — Amex is 4-6-5, Diners 4-6-4, everything else 4-4-4-4 — runs a Luhn check to catch transposed digits, sizes the security code to the brand, and rejects expiry dates in the past. Note the file header: for live payments use a processor's hosted fields so the raw number never reaches your origin and you stay out of PCI scope.",
    interaction:
      "The brand mark blurs in as soon as the prefix identifies the network. Focusing the security code flips the card on its Y axis to show the signature strip, and blurring flips it back. Errors only appear after a field has been left, so nothing scolds you mid-typing.",
    dependencies: ["motion"],
    props: [
      { name: "onChange", type: "(value: PaymentCardValue) => void", desc: "Number, expiry, cvc, name, brand and a combined valid flag." },
      { name: "showName", type: "boolean", def: "true", desc: "Hide for processors that do not collect it." },
      { name: "showCard", type: "boolean", def: "true", desc: "Show the card illustration above the fields." },
      { name: "disabled", type: "boolean", def: "false", desc: "Dim and block the whole group." },
    ],
    usage: `<PaymentCardInput
  onChange={(v) => setReady(v.valid)}
/>`,
  },
  {
    slug: "quantity-stepper",
    title: "Quantity Stepper",
    category: "Interaction",
    drop: "52",
    tagline: "A quantity control you can hold down, type into and clamp.",
    why: "Almost every stepper in the wild is two buttons and a number, which falls apart the moment someone holds the button, types 12 directly, or hits the stock limit. This one repeats with acceleration while held, keeps a real typeable input underneath for assistive tech and form submission, and says why it stopped when it reaches the maximum rather than just refusing to move.",
    interaction:
      "Holding a button steps once, waits, then repeats and accelerates until it hits the bound. Arrow keys step from the input, Enter commits, Escape reverts. The digits roll in the direction of travel. At a bound the control nudges once instead of silently ignoring the press, and an optional notice explains the cap.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "number", desc: "Controlled quantity; omit for uncontrolled." },
      { name: "onValueChange", type: "(value: number) => void", desc: "Fires on every committed change." },
      { name: "min / max", type: "number", def: "1 / 99", desc: "Inclusive bounds; buttons disable at them." },
      { name: "step", type: "number", def: "1", desc: "Increment per press." },
      { name: "maxNotice", type: "string", desc: "Shown under the control once pinned to max." },
      { name: "size", type: '"sm" | "md" | "lg"', def: '"md"', desc: "Control height, 32 / 38 / 46px." },
      { name: "name", type: "string", desc: "Submits with the surrounding form." },
    ],
    usage: `<QuantityStepper
  value={qty}
  onValueChange={setQty}
  max={8}
  maxNotice="Only 8 left in stock."
/>`,
  },
  {
    slug: "order-summary",
    title: "Order Summary",
    category: "Interaction",
    drop: "52",
    tagline: "Line items and running totals that animate as the cart changes.",
    why: "The totals panel is the part of a checkout people actually read, and it is almost always paywalled or hand-rolled badly — totals that jump without explanation, a discount row that pops in with no transition, no announcement when a quantity change rewrites the number. This computes subtotal, discount, shipping and tax from the lines, rolls the total when it changes, and announces it politely because the thing that changed it was somewhere else on the page.",
    interaction:
      "The item list collapses behind a toggle for narrow columns. A discount row expands in rather than appearing, and free shipping is called out instead of printed as zero. The total rolls vertically between values and sits in a polite live region, so a quantity change elsewhere is heard, not just seen.",
    dependencies: ["motion"],
    props: [
      { name: "lines", type: "OrderLine[]", desc: "id, name, optional meta, qty and unitPrice in major units." },
      { name: "currency", type: "string", def: '"USD"', desc: "ISO 4217 code." },
      { name: "locale", type: "string", def: '"en-US"', desc: "Fixed so server and client format identically." },
      { name: "discount", type: "{ label, amount }", desc: "Subtracted and shown as a credit row." },
      { name: "shipping", type: 'number | "free"', def: "0", desc: '"free" calls the saving out.' },
      { name: "taxRate", type: "number", desc: "Fraction, not percent — 0.2 is 20%." },
      { name: "collapsible", type: "boolean", def: "false", desc: "Put the line items behind a toggle." },
    ],
    usage: `<OrderSummary
  lines={lines}
  discount={{ label: "GARNET20", amount: 37.2 }}
  shipping="free"
  taxRate={0.0825}
  collapsible
/>`,
    stageHeight: 380,
  },
  {
    slug: "promo-code-field",
    title: "Promo Code Field",
    category: "Interaction",
    drop: "52",
    tagline: "The whole code state machine — idle, checking, applied, rejected.",
    why: "Most promo inputs ship as a text box and a button, leaving every interesting state to the integrator: what shows while the server is deciding, what an applied code looks like, how it is removed, what happens when two applies race. This handles all four states, morphs into a removable chip on success, and ignores a stale response that arrives after a newer one — the bug that silently applies the wrong code.",
    interaction:
      "Apply swaps its label for a spinner while the check runs. Success morphs the whole row into a chip with the code, what it earned and a remove button, drawing the tick as it lands. A rejection shakes the row once and focuses the text ready to correct; typing clears the error rather than leaving it to nag.",
    dependencies: ["motion"],
    props: [
      { name: "onApply", type: "(code: string) => Promise<PromoResult> | PromoResult", desc: "Return { ok, label } or { ok: false, message }. Throwing counts as a failure." },
      { name: "onRemove", type: "(code: string) => void", desc: "Fires when an applied code is removed." },
      { name: "defaultApplied", type: "{ code, label }", desc: "Restore a code already on the cart." },
      { name: "placeholder", type: "string", def: '"Enter code"', desc: "Shown in the empty field." },
    ],
    usage: `<PromoCodeField
  onApply={async (code) => {
    const r = await check(code)
    return r.ok
      ? { ok: true, label: r.label }
      : { ok: false, message: r.reason }
  }}
/>`,
  },
  {
    slug: "address-form",
    title: "Address Form",
    category: "Interaction",
    drop: "52",
    tagline: "A checkout address that changes shape with the country.",
    why: "Address forms are where checkouts leak, and the paid ones are usually United States only — a ZIP label and fifty states, shown to someone in Kerala. This swaps the postal label and its validation per country, offers the right region list where one exists, and carries the autocomplete tokens browsers actually need. Without those tokens no amount of styling will get a saved address filled in.",
    interaction:
      "Changing country rewrites the postal label, its keyboard and its validation, and clears a region that no longer belongs to it. Postal codes are checked on blur, not per keystroke. Autocomplete is scoped to shipping or billing, so two address blocks on one page fill from different records.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "AddressValue", desc: "name, line1, line2, city, region, postal, country." },
      { name: "onChange", type: "(value: AddressValue) => void", desc: "Fires on every field edit." },
      { name: "countries", type: "string[]", desc: "Restrict the country list to the ones you ship to." },
      { name: "section", type: '"shipping" | "billing"', def: '"shipping"', desc: "Scopes the autocomplete tokens." },
      { name: "showLine2", type: "boolean", def: "true", desc: "Hide the apartment line." },
    ],
    usage: `<AddressForm
  value={address}
  onChange={setAddress}
  countries={["US", "GB", "IN"]}
/>`,
    stageHeight: 405,
  },
  {
    slug: "phone-input",
    title: "Phone Input",
    category: "Interaction",
    drop: "53",
    tagline: "Dial code, national formatting and a length that matches the country.",
    why: "Phone fields are where sign-up forms quietly lose people: a US mask applied to an Indian number, no dial code in the value, and a paste of +44 7700 900123 landing as digits in the national box. This keeps the dial code in a real listbox, re-lays the digits when the country changes, recognises a pasted international number and switches to it, and emits E.164 alongside what is displayed.",
    interaction:
      "Typing fills a per-country mask — (###) ###-#### in the US, ##### ##### in India — and stops at that country's maximum. Changing country keeps the digits and re-punctuates them. Pasting anything starting with + is matched against the longest dial code and moves the country with it. The hint below states the expected length until the number is complete, then shows the full E.164 value.",
    dependencies: ["motion"],
    props: [
      { name: "onChange", type: "(value: PhoneValue) => void", desc: "e164, national, country and a valid flag." },
      { name: "defaultCountry", type: "string", def: '"US"', desc: "ISO 3166-1 alpha-2." },
      { name: "countries", type: "string[]", desc: "Restrict the list to where you operate." },
      { name: "name", type: "string", desc: "Submits the E.164 value with the form." },
      { name: "disabled", type: "boolean", def: "false", desc: "Dim and block both controls." },
    ],
    usage: `<PhoneInput
  defaultCountry="IN"
  onChange={(v) => setReady(v.valid)}
/>`,
  },
  {
    slug: "tag-input",
    title: "Tag Input",
    category: "Interaction",
    drop: "53",
    tagline: "Chips, paste-splitting, dedupe, and a backspace that warns first.",
    why: "Every tag field looks the same until you use one: paste fifty comma-separated values and it becomes a single tag, add the same value twice and you get two, press backspace once by accident and the last chip is gone with no undo. This splits a multi-value paste, rejects duplicates case-insensitively, reports the whole batch in one line rather than fifty, and arms the last chip before deleting it.",
    interaction:
      "Enter, comma or semicolon commits; Tab commits and still moves on. A paste containing separators is split, filtered and summarised in one line. Backspace on an empty field highlights the last chip in red and only removes it on a second press. Escape clears the draft. Blurring commits whatever was typed rather than discarding it.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "string[]", desc: "Controlled list; omit for uncontrolled." },
      { name: "onChange", type: "(tags: string[]) => void", desc: "Fires on add and remove." },
      { name: "max", type: "number", desc: "Cap; entry disables at the limit." },
      { name: "validate", type: "(tag: string) => string | null", desc: "Return a message to reject." },
      { name: "allowDuplicates", type: "boolean", def: "false", desc: "Off by default, compared case-insensitively." },
      { name: "name", type: "string", desc: "Submits comma-joined with the form." },
    ],
    usage: `<TagInput
  value={tags}
  onChange={setTags}
  max={8}
  validate={(t) =>
    t.length > 24 ? "Too long." : null
  }
/>`,
  },
  {
    slug: "signature-pad",
    title: "Signature Pad",
    category: "Interaction",
    drop: "53",
    tagline: "Pressure-aware signing that survives a resize — and a typed way in.",
    why: "Signature pads are sold as premium add-ons and still get the two things that matter wrong. They draw into a canvas sized in CSS pixels, so every line is soft on a retina screen; and they store pixels rather than strokes, so a container resize or an undo wipes the signature. This keeps the backing store in device pixels, holds strokes as normalised point data so a resize simply redraws them, and ships a typed alternative because drawing is not something you can do from a keyboard.",
    interaction:
      "Pointer events cover mouse, touch and stylus, with pen pressure widening the line where the device reports it. Midpoint smoothing stops fast strokes looking faceted. Undo pops a stroke rather than a bitmap snapshot. A ResizeObserver re-rasterises on any width change without losing what was drawn. Export composes onto a background copy, so the live canvas is never dirtied.",
    dependencies: [],
    props: [
      { name: "onChange", type: "(value: SignatureValue) => void", desc: "empty, PNG dataUrl, stroke count, and typedName when typed." },
      { name: "penColor", type: "string", def: '"#ededf0"', desc: "Stroke colour." },
      { name: "exportBackground", type: "string", desc: "Painted behind the strokes on export; transparent when omitted." },
      { name: "height", type: "number", def: "170", desc: "Pad height in px." },
      { name: "typedFallback", type: "boolean", def: "true", desc: "Offer a typed signature. Turning it off excludes keyboard users." },
    ],
    usage: `<SignaturePad
  label="Sign to accept"
  exportBackground="#ffffff"
  onChange={(v) => setSigned(!v.empty)}
/>`,
    stageHeight: 330,
  },
  {
    slug: "color-picker",
    title: "Color Picker",
    category: "Interaction",
    drop: "53",
    tagline: "A saturation field you can actually drive from the keyboard.",
    why: "Nearly every colour picker — free or paid — is a mouse-only rectangle. You can see the colour you want and have no way to reach it without a pointer, and the hex box fights you by committing a half-typed value the moment it happens to parse. Here the field takes arrow keys, hue and opacity are native range inputs so they come with real semantics for free, and the hex box holds a draft until you commit it.",
    interaction:
      "Drag or arrow-key the field — arrows move one step, Shift ten, Home and End jump to grey and full saturation. Hue and opacity are real sliders, so they work with a keyboard and announce themselves properly. The hex box keeps what you type until Enter or blur, since #be1 parses as a valid three-digit colour on the way to #be123c. Where the browser provides an EyeDropper, a button appears to sample anything on screen.",
    dependencies: [],
    props: [
      { name: "value", type: "string", desc: "Hex, with or without alpha." },
      { name: "onChange", type: "(hex: string) => void", desc: "Fires on every adjustment." },
      { name: "alpha", type: "boolean", def: "false", desc: "Show opacity and emit 8-digit hex." },
      { name: "presets", type: "string[]", desc: "Swatch row; the active one is ringed." },
      { name: "name", type: "string", desc: "Submits the hex with the form." },
    ],
    usage: `<ColorPicker
  value={color}
  onChange={setColor}
  presets={brand}
  alpha
/>`,
    stageHeight: 360,
  },
  {
    slug: "mention-textarea",
    title: "Mention Textarea",
    category: "Interaction",
    drop: "53",
    tagline: "@-mentions with the menu anchored to the caret, not the box.",
    why: "A textarea tells you the caret's index and nothing about where that is on screen, so almost every mention field pins its menu to a corner of the box and hopes. This mirrors the textarea in a hidden div with identical typography, measures a marker at the trigger, and puts the menu exactly under the character you typed — on any line, at any scroll position.",
    interaction:
      "Typing the trigger at a word boundary opens a filtered list; an address like name@example.com does not, because the character before it is not whitespace. Arrows move, Enter or Tab inserts and restores the caret after the inserted handle, Escape dismisses. Options commit on mousedown rather than click, since the textarea's blur would otherwise close the menu first. The field carries combobox semantics with aria-activedescendant pointing at the highlighted option.",
    dependencies: ["motion"],
    props: [
      { name: "people", type: "MentionPerson[]", desc: "id, name, handle and optional meta." },
      { name: "onChange", type: "(text: string, mentionedIds: string[]) => void", desc: "Text plus everyone currently mentioned in it." },
      { name: "trigger", type: "string", def: '"@"', desc: "Any single character." },
      { name: "maxLength", type: "number", desc: "Shows a counter that warns near the limit." },
      { name: "rows", type: "number", def: "4", desc: "Initial height." },
    ],
    usage: `<MentionTextarea
  people={team}
  value={note}
  onChange={(t, ids) => {
    setNote(t)
    setNotify(ids)
  }}
  maxLength={280}
/>`,
    stageHeight: 320,
  },
  {
    slug: "currency-input",
    title: "Currency Input",
    category: "Interaction",
    drop: "53",
    tagline: "Money that reformats as you type without throwing the caret.",
    why: "Every money field reformats while you type, and almost every one of them sends the caret to the end when it does — try inserting a digit in the middle of 1,250.50 somewhere else and watch. This counts the digits to the left of the caret, reformats, then restores the caret after that many digits, so grouping separators appearing and disappearing never move your place. Separator, symbol and symbol position all come from Intl rather than being hardcoded to dollars.",
    interaction:
      "Grouping is applied live and the caret holds its position relative to the digits either side of it. The decimal mark, grouping mark, symbol and whether the symbol leads or trails are read from the locale — en-IN groups by lakh, de-DE puts the euro after the number. Bounds are applied on blur, not mid-type, so a value can pass through a limit on its way somewhere valid.",
    dependencies: [],
    props: [
      { name: "value", type: "number | null", desc: "Major units; null is empty." },
      { name: "onChange", type: "(value: number | null) => void", desc: "Fires per keystroke." },
      { name: "currency", type: "string", def: '"USD"', desc: "ISO 4217 code." },
      { name: "locale", type: "string", def: '"en-US"', desc: "Decides separators, symbol and its position." },
      { name: "min / max", type: "number", desc: "Clamped on blur, flagged while out of range." },
      { name: "allowNegative", type: "boolean", def: "false", desc: "Permit a leading minus." },
    ],
    usage: `<CurrencyInput
  value={amount}
  onChange={setAmount}
  currency="INR"
  locale="en-IN"
/>`,
    stageHeight: 300,
  },
  {
    slug: "rating-input",
    title: "Rating Input",
    category: "Interaction",
    drop: "53",
    tagline: "Half stars, whole keyboard, and exact fractional display.",
    why: "Star ratings split into two jobs that most components only do one of: taking a rating, and showing an average. Taking one usually means a row of buttons with no keyboard path and no way to undo on a touch screen. Showing 4.3 usually means rounding it to 4.5 and hoping. This drives both from one clipped fill layer, so the aggregate is pixel-exact, and exposes slider semantics so arrows, Home, End and number keys all work.",
    interaction:
      "Pointing previews without committing; the first half of a star reads as a half, not as a whole rounded down. Tapping the value you already have clears it, which is the only undo a touch screen offers. Arrows move by the step, Home and End jump to the ends, and typing a digit sets that many stars. In read-only mode it drops to an image role with a text alternative, since there is nothing to operate.",
    dependencies: [],
    props: [
      { name: "value", type: "number", desc: "Controlled rating; omit for uncontrolled." },
      { name: "step", type: "number", def: "1", desc: "1 for whole, 0.5 for halves, 0.1 for aggregates." },
      { name: "count", type: "number", def: "5", desc: "How many stars." },
      { name: "readOnly", type: "boolean", def: "false", desc: "Static aggregate — no focus or pointer." },
      { name: "clearable", type: "boolean", def: "true", desc: "Re-selecting the current value clears it." },
      { name: "caption", type: "ReactNode", desc: "Shown beside the stars." },
    ],
    usage: `<RatingInput
  value={score}
  onChange={setScore}
  step={0.5}
  caption={score.toFixed(1)}
/>`,
  },
  {
    slug: "shortcut-recorder",
    title: "Shortcut Recorder",
    category: "Interaction",
    drop: "53",
    tagline: "Press the keys you want. The browser does not get to keep them.",
    why: "Letting someone rebind a shortcut means capturing keys the browser has already claimed — press Ctrl+T to record it and you get a new tab instead. This takes the keystroke before the browser can act on it, collapses Cmd and Ctrl into one token so a binding made on a Mac still means the right thing on Windows, refuses combinations already bound elsewhere, and names the ones that can never be captured rather than failing silently.",
    interaction:
      "Click to arm, then press. Modifier-only presses are ignored while you reach for the final key. Escape cancels, Backspace clears the binding. Keys the browser will not surrender — Tab, Escape, Enter — are rejected by name. A plain letter is refused unless a modifier is held, and a clash reports what already owns it. Keycaps render as glyphs on macOS and words elsewhere, decided after mount so the first paint matches the server.",
    dependencies: [],
    props: [
      { name: "value", type: "string | null", desc: 'Normalised, e.g. "Mod+Shift+K".' },
      { name: "onChange", type: "(value: string | null) => void", desc: "Null when cleared." },
      { name: "taken", type: "Record<string, string>", desc: "Combination to the name that owns it." },
      { name: "requireModifier", type: "boolean", def: "true", desc: "Refuse bare keys." },
      { name: "label", type: "string", def: '"Shortcut"', desc: "What is being bound." },
    ],
    usage: `<ShortcutRecorder
  value={combo}
  onChange={setCombo}
  taken={{ "Mod+K": "Command palette" }}
  label="Toggle sidebar"
/>`,
  },
  {
    slug: "segmented-control",
    title: "Segmented Control",
    category: "Interaction",
    drop: "53",
    tagline: "One tab stop, a pill that travels, and the right role for the job.",
    why: "Segmented controls are usually a row of buttons, which means Tab walks through every option instead of past the group, and the indicator fades out in one place and in at another rather than moving. This uses a roving tabindex so the whole control is one stop, a shared layout id so the pill genuinely travels, and radiogroup semantics — because it returns a value and controls no panel, and a tab role without aria-controls is a promise to a screen reader that nothing keeps.",
    interaction:
      "Arrows move between options, wrapping and skipping disabled ones; Home and End jump to the ends. Auto activation selects as focus moves, which is right for switching a view; manual waits for Enter or Space, which is right when selecting costs a request. Focus and selection are tracked separately, so the ring can move without committing.",
    dependencies: ["motion"],
    props: [
      { name: "options", type: "SegmentedOption[]", desc: "value, label, optional icon, disabled, srLabel." },
      { name: "value", type: "string", desc: "Controlled selection." },
      { name: "activation", type: '"auto" | "manual"', def: '"auto"', desc: "Select on focus, or on Enter/Space." },
      { name: "size", type: '"sm" | "md"', def: '"md"', desc: "26px or 30px tall." },
      { name: "fullWidth", type: "boolean", def: "false", desc: "Stretch and share width evenly." },
    ],
    usage: `<SegmentedControl
  options={views}
  value={view}
  onValueChange={setView}
  aria-label="Range"
/>`,
  },
  {
    slug: "duration-input",
    title: "Duration Input",
    category: "Interaction",
    drop: "53",
    tagline: "Type it however you think of it — 1h 30m, 90m, 1:30, or just 90.",
    why: "Duration fields usually demand one notation and reject the other three, or split into two number boxes you have to tab between. People do not think in a fixed format: some type 1h 30m, some type 90, some type 1:30. This accepts all of them, including decimals and days, echoes back how it read your input so a loose parser stays trustworthy, and reverts rather than quietly becoming zero when it truly cannot parse.",
    interaction:
      "Parses as you type and shows the interpretation beneath — both the tidy form and the raw minutes. On commit it normalises, optionally snaps to an interval like 15 minutes for calendar slots, and clamps to range. Enter commits, Escape reverts. The parser and formatter are exported, so the same rules can be reused server-side.",
    dependencies: [],
    props: [
      { name: "value", type: "number | null", desc: "Minutes; null is empty." },
      { name: "onChange", type: "(minutes: number | null) => void", desc: "Fires on commit, not per keystroke." },
      { name: "snap", type: "number", desc: "Round to this many minutes — 15 for calendar slots." },
      { name: "min / max", type: "number", desc: "Clamped on commit, flagged while out of range." },
      { name: "label", type: "string", desc: "Rendered as a real label element." },
    ],
    usage: `<DurationInput
  value={minutes}
  onChange={setMinutes}
  label="Session length"
  snap={15}
  max={480}
/>`,
  },
  {
    slug: "inline-edit",
    title: "Inline Edit",
    category: "Interaction",
    drop: "53",
    tagline: "Click to edit, with a save that can actually fail.",
    why: "Click-to-edit is easy right up to the moment the save fails. Most versions update optimistically and then leave the new text sitting there as though it saved, or throw the user's typing away and show the old value with no explanation. This holds the optimistic value separately from the real one, puts the old text back when the server says no, hands the typing back so nothing is lost, and ignores a stale response that lands after a newer edit.",
    interaction:
      "The resting state is a button, so it is reachable by keyboard and announces its current value. Entering edit focuses and places the caret at the end. Enter saves — Cmd or Ctrl plus Enter when multiline, since plain Enter has to make a new line — and Escape reverts. Blur saves rather than discarding. A rejected save restores the previous text, keeps the draft and says so.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "string", desc: "The committed value." },
      { name: "onSave", type: "(next: string) => boolean | void | Promise<boolean | void>", desc: "Return false to reject; throwing counts as rejection." },
      { name: "validate", type: "(next: string) => string | null", desc: "Blocks the save before it is attempted." },
      { name: "multiline", type: "boolean", def: "false", desc: "Autosizing textarea; Enter makes a line." },
      { name: "emptyText", type: "string", def: '"Empty"', desc: "Shown when the value is blank." },
    ],
    usage: `<InlineEdit
  value={title}
  label="Document title"
  onSave={async (next) => {
    const res = await save(next)
    return res.ok
  }}
/>`,
  },
  {
    slug: "number-scrubber",
    title: "Number Scrubber",
    category: "Interaction",
    drop: "53",
    tagline: "Drag the number, the way a design tool does it.",
    why: "Design and 3D tools let you drag a value left and right, and everyone who has used one misses it everywhere else. The reason it is rare on the web is pointer lock: without it the cursor hits the edge of the screen and the drag dies halfway through. This locks the pointer, banks sub-step movement so a slow drag still moves, and falls back cleanly where lock is unavailable.",
    interaction:
      "Drag horizontally to change the value; Shift makes it fine, Alt coarse. Movement smaller than one step is carried over rather than discarded, so nothing feels dead. Double-click or start typing a digit to enter an exact value, Enter to commit, Escape to abandon. Arrows step, with the same modifiers, and Home and End jump to the bounds when there are any.",
    dependencies: [],
    props: [
      { name: "value", type: "number", desc: "Controlled value." },
      { name: "step", type: "number", def: "1", desc: "Also decides decimal places unless precision is set." },
      { name: "sensitivity", type: "number", def: "4", desc: "Pixels of travel per step; larger feels heavier." },
      { name: "min / max", type: "number", desc: "Optional bounds; Home and End jump to them." },
      { name: "suffix", type: "string", desc: 'Unit shown after the number, e.g. "px".' },
    ],
    usage: `<NumberScrubber
  value={width}
  onValueChange={setWidth}
  label="Width"
  suffix="px"
  min={40}
  max={600}
/>`,
    stageHeight: 330,
  },
  {
    slug: "time-picker",
    title: "Time Picker",
    category: "Interaction",
    drop: "54",
    tagline: "Type 9, 930 or 9:30pm — all three mean the same thing.",
    why: "Time fields usually insist on one notation and silently discard the rest, or force two dropdowns for something that is faster to type. This takes a bare hour, a four-digit time, a colon time and any of them with am or pm, and it reads a bare morning hour in a 12-hour field as working hours — because \"9\" on a booking form has never once meant nine at night. A slot list is still there for people who would rather point.",
    interaction:
      "Typing filters nothing and parses everything; the interpretation is echoed beneath so a loose parser stays trustworthy. The list scrolls to the nearest slot as you type rather than sitting at midnight. Arrows open it and move through it, Enter commits, Escape closes without discarding what was typed, and blur commits. Bounds clamp on commit. The parser and formatter are exported for reuse.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "number | null", desc: "Minutes from midnight, 0–1439." },
      { name: "onChange", type: "(minutes: number | null) => void", desc: "Fires on commit." },
      { name: "step", type: "number", def: "30", desc: "Interval between suggested slots." },
      { name: "hour12", type: "boolean", def: "true", desc: "12-hour display and parsing." },
      { name: "min / max", type: "number", def: "0 / 1439", desc: "Bounds the slots and clamps typed input." },
    ],
    usage: `<TimePicker
  value={start}
  onChange={setStart}
  label="Start"
  step={30}
  min={7 * 60}
  max={21 * 60}
/>`,
    stageHeight: 300,
  },
  {
    slug: "multi-select",
    title: "Multi Select",
    category: "Interaction",
    drop: "54",
    tagline: "Pick several without the menu slamming shut every time.",
    why: "The standard failure of a multi-select is that it behaves like a single select: choose one and the menu closes, so picking five means opening it five times. The second failure is the trigger — once four things are chosen it either wraps to six lines or truncates to nothing useful. This keeps the menu open while you pick, shows the first few as removable chips with a count for the rest, and filters without ever dropping what is already selected.",
    interaction:
      "Opening focuses the filter. Typing narrows the list and never disturbs the selection. Arrows move, Enter toggles, and the menu stays put. Backspace on an empty filter removes the last chip. A chip's own remove button stops the click reaching the trigger, so taking something off does not also close the menu. A cap disables further options rather than silently ignoring the click.",
    dependencies: ["motion"],
    props: [
      { name: "options", type: "MultiSelectOption[]", desc: "value, label, description, group, disabled." },
      { name: "value", type: "string[]", desc: "Controlled selection." },
      { name: "maxVisible", type: "number", def: "3", desc: 'Chips before collapsing to "+n more".' },
      { name: "max", type: "number", desc: "Cap; further options go disabled at the limit." },
      { name: "searchable", type: "boolean", def: "true", desc: "Show the filter field." },
    ],
    usage: `<MultiSelect
  options={teams}
  value={picked}
  onChange={setPicked}
  max={5}
  aria-label="Share with"
/>`,
    stageHeight: 340,
  },
  {
    slug: "slug-input",
    title: "Slug Input",
    category: "Interaction",
    drop: "54",
    tagline: "Follows the title until you take it over — then it stops.",
    why: "Slug fields get one thing wrong and it is always the same thing: they keep regenerating from the title, so the moment someone fixes a typo in a headline the carefully chosen URL is silently rewritten. This tracks the title only until the field is edited by hand, then stops and says so, with a way back. Accents are folded rather than dropped, so Café São Paulo becomes cafe-sao-paulo and not caf-so-paulo.",
    interaction:
      "Typing sanitises on the way in, so the field can never hold something that is not a valid slug. Availability is checked after a pause rather than per keystroke, and a stale answer never overwrites a newer one. A taken slug offers the next numbered variant as a one-click fix, incrementing an existing suffix rather than stacking another on top.",
    dependencies: ["motion"],
    props: [
      { name: "source", type: "string", desc: "The title to derive from while still tracking." },
      { name: "value", type: "string", desc: "Controlled slug." },
      { name: "checkAvailability", type: "(slug: string) => Promise<boolean>", desc: "Debounced; stale answers are discarded." },
      { name: "prefix", type: "string", desc: 'Shown before the slug, e.g. "acme.com/".' },
      { name: "maxLength", type: "number", def: "80", desc: "Truncated without leaving a trailing hyphen." },
    ],
    usage: `<SlugInput
  source={title}
  value={slug}
  onChange={setSlug}
  prefix="acme.com/"
  checkAvailability={isFree}
/>`,
    stageHeight: 300,
  },
  {
    slug: "masked-input",
    title: "Masked Input",
    category: "Interaction",
    drop: "54",
    tagline: "One mask string, and a caret that stays where you put it.",
    why: "Masked fields fail in two predictable ways: the caret jumps to the end whenever a separator is inserted, and backspacing onto a dash deletes nothing because the dash is regenerated instantly. This counts the real characters either side of the caret rather than the raw string offset, so separators appearing and disappearing never move your place, and a backspace landing on a literal removes the character behind it instead.",
    interaction:
      "Characters that do not fit the next slot are dropped rather than stalling the field, so pasting a formatted value works. The unfilled slots show as a ghost underneath, aligned because both layers share monospace metrics. The keyboard switches to numeric when every slot is a digit. onChange reports the masked text, the raw characters and whether every slot is filled.",
    dependencies: [],
    props: [
      { name: "mask", type: "string", desc: "# digit, A letter, * alphanumeric; anything else is literal." },
      { name: "onChange", type: "(v: { masked, raw, complete }) => void", desc: "Displayed text, raw characters, and completeness." },
      { name: "placeholderChar", type: "string", def: '"_"', desc: "Ghost character for empty slots; empty string hides it." },
      { name: "value", type: "string", desc: "Controlled; re-masked on the way in." },
      { name: "name", type: "string", desc: "Submits the raw characters, not the mask." },
    ],
    usage: `<MaskedInput
  mask="####-####-####-####"
  label="Account"
  onChange={({ raw, complete }) =>
    complete && submit(raw)
  }
/>`,
    stageHeight: 300,
  },
  {
    slug: "breadcrumbs",
    title: "Breadcrumbs",
    category: "Interaction",
    drop: "54",
    tagline: "Folds at the width it actually runs out, not at a guessed breakpoint.",
    why: "Breadcrumbs collapse in one of two unsatisfying ways: they wrap onto a second line and shove the page down, or they fold at a media query chosen for one set of labels and wrong for every other. This measures the real trail in a hidden copy, works out precisely how many crumbs fit, and folds exactly that many into a menu — so \"Platform / Billing service\" and \"QA / Web\" behave correctly at the same width.",
    interaction:
      "A ResizeObserver re-measures on any width change, including inside a resizable panel rather than only on window resize. The first crumb and the last always survive; everything between folds into an ellipsis menu that reports how many levels it holds. The current page is marked rather than linked, and the measuring copy is hidden from assistive tech so the trail is never read twice.",
    dependencies: ["motion"],
    props: [
      { name: "items", type: "Crumb[]", desc: "label plus href or onSelect; the last is the current page." },
      { name: "keepLast", type: "number", def: "1", desc: "Trailing crumbs always kept beside the first." },
      { name: "separator", type: "ReactNode", def: '"/"', desc: "Anything; it is measured too." },
    ],
    usage: `<Breadcrumbs
  items={trail}
  keepLast={1}
/>`,
    stageHeight: 300,
  },
  {
    slug: "pagination",
    title: "Pagination",
    category: "Interaction",
    drop: "54",
    tagline: "The row keeps its width, so Next never slides out from under you.",
    why: "Most pagination strips are built by concatenating page numbers and ellipses as needed, which means the control changes width as you move through it — the Next button shifts sideways exactly as you reach for it, and a mis-click sends you two pages on. This always renders the same number of slots, so the geometry is fixed from page one to the last. The slot function is exported and pure, which makes it straightforward to test.",
    interaction:
      "First and last are always reachable, with the current page and its siblings between them. Arrow keys move a page, Home and End jump to the ends. Past a threshold a jump-to field appears, because clicking towards page 400 one at a time is nobody's idea of navigation. The current page is marked, and the position is announced politely so a change is heard as well as seen.",
    dependencies: [],
    props: [
      { name: "page / pageCount", type: "number", desc: "One-based current page and total." },
      { name: "onPageChange", type: "(page: number) => void", desc: "Clamped to range before it fires." },
      { name: "siblings", type: "number", def: "1", desc: "Pages either side of the current one." },
      { name: "jumpAfter", type: "number", def: "20", desc: "Show the jump field past this many pages." },
    ],
    usage: `<Pagination
  page={page}
  pageCount={48}
  onPageChange={setPage}
/>`,
  },
  {
    slug: "popover",
    title: "Popover",
    category: "Interaction",
    drop: "54",
    tagline: "Flips, slides and keeps its arrow pointed at the trigger.",
    why: "Positioning is the reason most teams reach for a library here, and the reason hand-rolled popovers look broken near a window edge: they render at the asked-for side whether or not it fits. This measures first, flips to the opposite side when the room is not there, slides along the cross axis to stay on screen, and keeps the arrow tracking the trigger's centre rather than the panel's — so it still points at the right thing after sliding.",
    interaction:
      "Positioned with fixed coordinates so an ancestor with hidden overflow cannot clip it, and recalculated on scroll in any ancestor, not just the window, by listening in the capture phase. The panel stays hidden until it has been measured, so the first frame is never in the wrong place. Escape closes and returns focus to the trigger; a click outside closes without stealing focus.",
    dependencies: ["motion"],
    props: [
      { name: "trigger", type: "ReactNode", desc: "Contents of the trigger button." },
      { name: "side", type: '"top" | "bottom" | "left" | "right"', def: '"bottom"', desc: "Preferred side; flipped if it will not fit." },
      { name: "align", type: '"start" | "center" | "end"', def: '"center"', desc: "Alignment along the cross axis." },
      { name: "collision", type: "boolean", def: "true", desc: "Flip and slide to stay in the viewport." },
      { name: "offset", type: "number", def: "8", desc: "Gap between trigger and panel." },
    ],
    usage: `<Popover trigger="Details" side="top">
  <strong>Heads up</strong>
  <p>Anything can live in here.</p>
</Popover>`,
  },
  {
    slug: "tree-select",
    title: "Tree Select",
    category: "Interaction",
    drop: "54",
    tagline: "Parents that genuinely know what their children are doing.",
    why: "Hierarchical pickers drift. Store a checked flag per node and within a few interactions a parent claims to be selected while two of its children are not, because two sources of truth were kept in step by hand. Here only leaves are ever stored; a branch derives its state by counting the leaves beneath it, so on, off and mixed are always correct by construction and cannot fall out of sync.",
    interaction:
      "Toggling a branch applies to every selectable leaf under it, skipping disabled ones, and the ancestors above recompute on their own. Filtering keeps the ancestors of a match, so a hit three levels down stays reachable, and expands the path to it. Rows carry treeitem semantics with level, expansion and a mixed checked state, and indentation comes from the node's own depth rather than nested lists.",
    dependencies: [],
    props: [
      { name: "nodes", type: "TreeNode[]", desc: "id, label, optional children and disabled." },
      { name: "value", type: "string[]", desc: "Selected leaf ids; branches are derived." },
      { name: "onChange", type: "(ids: string[]) => void", desc: "Every selected leaf." },
      { name: "searchable", type: "boolean", def: "true", desc: "Filter that keeps ancestors of matches." },
      { name: "defaultExpanded", type: "string[]", desc: "Initially open branches; roots by default." },
    ],
    usage: `<TreeSelect
  nodes={teams}
  value={picked}
  onChange={setPicked}
  aria-label="Teams"
/>`,
    stageHeight: 340,
  },
  {
    slug: "transfer-list",
    title: "Transfer List",
    category: "Interaction",
    drop: "54",
    tagline: "Shift-click ranges, because moving forty items one at a time is not a feature.",
    why: "Dual list boxes are sold as enterprise components and still ship without range selection, which is the only thing that makes them bearable at scale. Here each side keeps its own anchor, so shift extends a range within the list you are actually looking at — including after a filter, where the range follows what is visible rather than the underlying order. Double-click moves an item, because that is what everyone tries first.",
    interaction:
      "Click selects, Cmd or Ctrl adds, Shift extends from the anchor across the filtered view. Both sides filter independently and the counts always report the real totals, not the filtered ones. Move-all respects the current filter, so it moves what you can see rather than silently taking everything. Disabled items are skipped by both range selection and move-all. Below 520px the panes stack and the arrows rotate.",
    dependencies: [],
    props: [
      { name: "items", type: "TransferItem[]", desc: "id, label, optional meta and disabled." },
      { name: "value", type: "string[]", desc: "Ids on the right-hand side." },
      { name: "onChange", type: "(selected: string[]) => void", desc: "Kept in the original item order." },
      { name: "titles", type: "[string, string]", def: '["Available", "Selected"]', desc: "Pane headings." },
      { name: "height", type: "number", def: "210", desc: "List height in px." },
    ],
    usage: `<TransferList
  items={permissions}
  value={granted}
  onChange={setGranted}
  titles={["All", "Granted"]}
/>`,
    stageHeight: 340,
  },
  {
    slug: "virtual-list",
    title: "Virtual List",
    category: "Interaction",
    drop: "54",
    tagline: "Nine thousand rows, a dozen in the DOM.",
    why: "Windowing is the usual reason a project takes on react-window, and the usual reason it then fights the library over row heights and scroll restoration. This is the whole idea in one file: a prefix sum of row offsets, a binary search to find the first visible row, and absolute positioning inside a sized spacer. Variable heights cost one pass rather than a separate code path, and the accessible row count stays the real one rather than the rendered handful.",
    interaction:
      "Only the visible window plus an overscan margin is mounted, so scrolling nine thousand rows costs the same as ninety. scrollToIndex takes start, center or end alignment through an imperative handle. onEndReached is latched, so a burst of scroll events fires one page load instead of one per frame. Rows carry setsize and posinset so a screen reader knows where it is in the real list.",
    dependencies: [],
    props: [
      { name: "items", type: "T[]", desc: "Any array; the component is generic." },
      { name: "itemHeight", type: "number | (i, item) => number", desc: "Fixed px, or per-row for variable heights." },
      { name: "renderItem", type: "(item, index) => ReactNode", desc: "Row contents." },
      { name: "overscan", type: "number", def: "4", desc: "Rows kept mounted beyond the viewport." },
      { name: "onEndReached", type: "() => void", desc: "Latched; fires once per approach to the end." },
    ],
    usage: `<VirtualList
  ref={listRef}
  items={rows}
  itemHeight={34}
  height={190}
  renderItem={(r) => <Row {...r} />}
/>`,
    stageHeight: 320,
  },
  {
    slug: "date-picker",
    title: "Date Picker",
    category: "Interaction",
    drop: "54",
    tagline: "Local dates, locale field order, and a grid you can drive blind.",
    why: "Date pickers go wrong in two places that are easy to miss until someone files a bug from another timezone. Dates built from a parsed string land in UTC, so the first of the month shows as the last of the month before; and typed input is assumed to be month-first, which is wrong almost everywhere. Here every date is constructed from local year, month and day, and typed input follows the order the locale actually uses, asked of Intl rather than guessed.",
    interaction:
      "Arrows move a day, Page moves a month, Shift and Page moves a year, Home and End reach the ends of the week, Enter selects and Escape closes with focus returned. The grid has one tab stop with a roving cell, so the keyboard reaches the calendar and leaves it again cleanly. Month arithmetic clamps, so a month after 31 January is 28 February rather than spilling into March.",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "Date | null", desc: "Local calendar date; time is ignored." },
      { name: "onChange", type: "(date: Date | null) => void", desc: "Null when cleared." },
      { name: "min / max", type: "Date", desc: "Outside the range is disabled, not just rejected." },
      { name: "isDisabled", type: "(date: Date) => boolean", desc: "Block individual days — weekends, holidays." },
      { name: "weekStartsOn", type: "0 | 1", def: "1", desc: "Sunday or Monday." },
    ],
    usage: `<DatePicker
  value={date}
  onChange={setDate}
  label="Ship date"
  isDisabled={(d) => d.getDay() === 0}
/>`,
    stageHeight: 380,
  },
  {
    slug: "context-menu",
    title: "Context Menu",
    category: "Interaction",
    drop: "54",
    tagline: "Opens at the pointer, flips rather than covering what you clicked.",
    why: "A right-click menu that runs off the edge of the window is the usual outcome of positioning at the pointer and hoping. Clamping is the common fix and it is the wrong one: the menu then sits on top of the thing that was right-clicked. This flips back across the pointer instead, so the target stays visible. Submenus open on a short delay, which is what stops one flashing open as the pointer travels diagonally past the row.",
    interaction:
      "Arrows move and skip disabled rows, Right opens a submenu and Left closes it, Enter chooses, Escape dismisses, Home and End reach the ends. Typing a letter jumps to the next item starting with it, from the current position, so pressing it again cycles. Scrolling or resizing closes the menu rather than leaving it stranded where the content used to be.",
    dependencies: ["motion"],
    props: [
      { name: "items", type: "MenuItem[]", desc: "label, icon, shortcut, disabled, danger, separator, nested items." },
      { name: "children", type: "ReactNode", desc: "The area that responds to right-click." },
    ],
    usage: `<ContextMenu items={items}>
  <FileTile {...file} />
</ContextMenu>`,
    stageHeight: 320,
  },
  {
    slug: "avatar-cropper",
    title: "Avatar Cropper",
    category: "Interaction",
    drop: "54",
    tagline: "Frame it on screen, get exactly that out of the canvas.",
    why: "Cropping is where avatar uploads usually stop being free. The hard part is not the circle, it is making the exported image match what was framed — most attempts re-derive the maths for export and end up a few pixels off, or let the picture pull away from the edge of the circle leaving a transparent wedge. Here the export is the on-screen transform multiplied by one scale factor, and the pan is clamped so the image always covers the crop.",
    interaction:
      "Drop or browse, then drag to reposition, wheel or the slider to zoom. The minimum zoom is whatever covers the circle, so there is no way to frame empty space. Arrow keys nudge, Shift nudges further, plus and minus zoom, and the crop area takes focus so none of it needs a pointer. Object URLs are revoked on replace and unmount, because each one pins a decoded bitmap until it is released.",
    dependencies: [],
    props: [
      { name: "size", type: "number", def: "256", desc: "Edge of the exported square, in px." },
      { name: "viewport", type: "number", def: "180", desc: "Diameter of the on-screen crop circle." },
      { name: "maxBytes", type: "number", def: "8 MB", desc: "Rejected above this, with a message." },
      { name: "onChange", type: "(r: { dataUrl, blob } | null) => void", desc: "Both forms; null when removed." },
    ],
    usage: `<AvatarCropper
  size={256}
  onChange={(r) => upload(r?.blob)}
/>`,
    stageHeight: 360,
  },
  {
    slug: "data-table",
    title: "Data Table",
    category: "Interaction",
    drop: "55",
    tagline: "Resize the columns, stack the sorts, keep the header.",
    why: "The data table is the component every library puts behind the paywall, and the three things people actually want from it are the three that are fiddly rather than hard: columns you can drag, sorts that stack, and a header that stays put. Resizing needs a fixed table layout or the browser's auto algorithm fights every drag; stacked sorts need an ordered list rather than a single key; and the sort must copy the array, because sorting the caller's rows in place surfaces later as a stale render somewhere unrelated.",
    interaction:
      "Clicking a header cycles ascending, descending, off. Shift-clicking adds a secondary sort and numbers the badges in priority order. Grips are eleven pixels wide with a hairline drawn inside, so the target is reachable without looking thick, and they take arrow keys too — Shift for bigger steps. Selection supports shift-ranges across the current sort order, and the header checkbox reports a mixed state rather than guessing.",
    dependencies: [],
    props: [
      { name: "columns", type: "Column<T>[]", desc: "key, header, width, minWidth, sortable, align, render, sortValue." },
      { name: "rows", type: "T[]", desc: "Never mutated; sorting works on a copy." },
      { name: "rowKey", type: "(row: T) => string", desc: "Stable identity for selection." },
      { name: "selectable", type: "boolean", def: "false", desc: "Checkbox column with shift-range support." },
      { name: "height", type: "number", def: "320", desc: "Scroll height; the header sticks within it." },
    ],
    usage: `<DataTable
  columns={columns}
  rows={services}
  rowKey={(r) => r.id}
  selectable
  onSelectionChange={setSelected}
/>`,
    stageHeight: 340,
  },
  {
    slug: "file-dropzone",
    title: "File Dropzone",
    category: "Interaction",
    drop: "56",
    tagline: "A highlight that does not flicker, and a rule that applies to drops.",
    why: "Upload is the component where the bugs are all in the event model rather than the markup. dragenter and dragleave both fire as the pointer crosses any child element, so the usual boolean flag turns the highlight on and off the whole time the pointer is inside the zone \u2014 counting enters against leaves is the only thing that actually tracks whether the pointer is in it. The accept attribute filters the picker dialog and nothing else, so a file that arrives by drop never passed the rule the dialog enforced unless the component checks it again itself.",
    interaction:
      "Drop a file, or use the zone as a button \u2014 it is a real file input behind a real label, not a div with a click handler, so it takes focus, opens on Enter and announces itself. Rejected files stay in the list with the reason rather than vanishing, since a file that silently disappears reads as a broken control. Image previews are object URLs and are revoked both on removal and on unmount.",
    dependencies: [],
    props: [
      { name: "accept", type: "string", desc: "Input syntax: \".png,.jpg,image/*\". Applied to drops as well as the picker." },
      { name: "maxSize", type: "number", desc: "Bytes. Oversize files are listed with the reason." },
      { name: "maxFiles", type: "number", def: "10", desc: "Ignored when multiple is false." },
      { name: "multiple", type: "boolean", def: "true", desc: "Single mode replaces rather than appends." },
      { name: "onChange", type: "(files: File[]) => void", desc: "Accepted files only; rejects never reach it." },
    ],
    usage: `<FileDropzone
  accept="image/*,.pdf"
  maxSize={2 * 1024 * 1024}
  maxFiles={4}
  onChange={setFiles}
/>`,
    stageHeight: 340,
  },
  {
    slug: "multi-step-form",
    title: "Multi Step Form",
    category: "Interaction",
    drop: "57",
    tagline: "Enter advances, focus follows, and nothing is lost on the way back.",
    why: "A wizard is four easy things and two that almost everyone gets wrong. The first is focus: when a step unmounts, the element that had focus goes with it and the browser drops focus to the body \u2014 which sends a keyboard user to the very top of the page and tells a screen reader that nothing happened. The second is the form element itself. Pressing Enter in a text input submits the form it sits in, so a wizard built as one real form submits on step one, and a wizard built without a form gets no autofill and no password manager. One form, with Enter routed to advance and submit reached only on the last step, is the way to have both.",
    interaction:
      "Each step moves focus to its own heading, which carries tabIndex -1 so it can take focus without becoming a tab stop that does nothing. Validation runs per step rather than at the end, and a failure focuses the field that failed instead of announcing the problem somewhere the user is not. Errors clear as soon as you start fixing them. Values live in one object above the steps, so going back and forward again finds everything where you left it.",
    dependencies: [],
    props: [
      { name: "steps", type: "FormStep[]", desc: "id, title, description and the fields for each step." },
      { name: "onSubmit", type: "(values) => void | Promise<void>", desc: "Awaited; the button shows a working state." },
      { name: "submitLabel", type: "string", def: "\"Submit\"", desc: "Label on the final step only." },
    ],
    usage: `<MultiStepForm
  steps={steps}
  submitLabel="Create account"
  onSubmit={async (values) => save(values)}
/>`,
    stageHeight: 400,
  },
  {
    slug: "keyboard-shortcuts-dialog",
    title: "Keyboard Shortcuts Dialog",
    category: "Interaction",
    drop: "58",
    tagline: "A real dialog element, so the hard parts are free.",
    why: "Every product with shortcuts needs the sheet that lists them, and almost every one is built as a div. That choice is why so many modals are subtly broken: a div has to reimplement the focus trap, Escape, making the rest of the page inert, and escaping any ancestor with overflow, a transform or a z-index of its own. The focus trap is the one that is hardest to get right and the one nobody tests. A dialog element opened with showModal gets all four from the platform.",
    interaction:
      "Opens on ? \u2014 and not while you are typing in a field, which is what makes a single-character shortcut usable at all. Escape closes it, focus moves into the dialog and returns to the trigger when it shuts, and a click on the backdrop dismisses it: a backdrop click lands on the dialog element itself and never on its contents, which is how the two are told apart without wrapping everything in another div. Keys render for the platform, so a Mac sees the command glyph and everything else sees Ctrl.",
    dependencies: [],
    props: [
      { name: "groups", type: "ShortcutGroup[]", desc: "Sections, each a title and a list of combos." },
      { name: "openWith", type: "string", def: "\"?\"", desc: "Combo that opens it, in the hook's syntax." },
      { name: "title", type: "string", def: "\"Keyboard shortcuts\"", desc: "Dialog heading." },
    ],
    usage: `<KeyboardShortcutsDialog
  openWith="?"
  groups={[{ title: "General", items: [
    { keys: "mod+k", label: "Command palette" },
  ]}]}
/>`,
    stageHeight: 300,
  },
  {
    slug: "image-comparison",
    title: "Image Comparison",
    category: "Interaction",
    drop: "58",
    tagline: "A real range input, so arrow keys work.",
    why: "Before and after, wiped by a divider you drag. Almost every version is a div with a pointer handler, which makes it drag-only \u2014 a keyboard user cannot move it at all, and the pointer maths has to be redone by hand in a way that drifts under page zoom. A real range input, stretched invisibly over the frame, is the whole fix: it is the control, so there is no pointer maths, and arrow keys, Home, End and Page Up or Down all arrive from the platform.",
    interaction:
      "Drag it, or tab to it and use the arrows \u2014 Home and End jump to either extreme. The value is announced as a percentage of the after image rather than a bare number, since \"62\" on its own means nothing. Only the control sets touch-action, so the page still scrolls normally everywhere else in the component.",
    dependencies: [],
    props: [
      { name: "before", type: "ReactNode", desc: "Any content: an img, a figure, a panel. A CSS demo scene if omitted." },
      { name: "after", type: "ReactNode", desc: "The same, revealed from the divider rightwards." },
      { name: "defaultValue", type: "number", def: "50", desc: "Opening position, 0 to 100." },
      { name: "aspect", type: "number", def: "16 / 9", desc: "Reserves the box before anything decodes." },
    ],
    usage: `<ImageComparison
  before={<img src="/raw.jpg" alt="Ungraded" />}
  after={<img src="/graded.jpg" alt="Graded" />}
  beforeLabel="Original"
  afterLabel="Graded"
/>`,
    stageHeight: 330,
  },
  {
    slug: "code-block",
    title: "Code Block",
    category: "Interaction",
    drop: "58",
    tagline: "Line numbers that stay out of your clipboard.",
    why: "Every docs site has one, and most have the same two defects. Line numbers written into the markup are part of the text, so selecting the block and copying it hands you \"1 2 3 4\" interleaved with the code \u2014 the single most irritating thing a code block can do. And a pre that scrolls is a scrollable region with no way to reach it from a keyboard, which is a plain WCAG failure that nobody notices because everyone testing it has a mouse.",
    interaction:
      "Numbers are drawn by a CSS counter, so they are generated content and the clipboard never sees them. The pre takes tabIndex only when it actually overflows \u2014 an unnecessary tab stop is its own problem \u2014 and is labelled as a region when it does. The copy button changes its own accessible name on success rather than relying on a toast somewhere else on the page, and falls back to execCommand where the clipboard API is unavailable, which is every page not served over HTTPS.",
    dependencies: [],
    props: [
      { name: "code", type: "string", desc: "The source. Trailing newline is trimmed." },
      { name: "language", type: "string", def: "\"tsx\"", desc: "Sets the code element's class and the header label." },
      { name: "showLineNumbers", type: "boolean", def: "true", desc: "Counter-drawn, never copied." },
      { name: "highlightLines", type: "number[]", desc: "1-based lines to mark." },
      { name: "maxHeight", type: "number", def: "360", desc: "Scrolls past this." },
    ],
    usage: `<CodeBlock
  code={source}
  language="tsx"
  filename="use-media-query.ts"
  highlightLines={[13, 14, 15]}
/>`,
    stageHeight: 360,
  },
  {
    slug: "scrollspy-toc",
    title: "Scrollspy TOC",
    category: "Interaction",
    drop: "55",
    tagline: "Lights up the last section too, and follows whatever actually scrolls.",
    why: "Two bugs show up in nearly every scrollspy. The last heading never activates, because once you are at the bottom it can no longer reach the line that decides what is current — so the marker sticks on the second-to-last entry forever. And the listener is bound to the window, so in a docs layout where a pane scrolls rather than the page, nothing moves at all. This checks for the bottom explicitly and walks up from the first heading to find the element that is really scrolling.",
    interaction:
      "Headings are collected after mount, since they live in the page rather than in props. Scroll reads are coalesced to one per frame with rAF, because scroll fires far more often than anything needs to be recalculated. Clicking scrolls the right container, respects reduced motion, and rewrites the hash with replaceState so the link is shareable without adding a history entry per click.",
    dependencies: ["motion"],
    props: [
      { name: "selector", type: "string", def: '"h2, h3"', desc: "Which headings to track; they need ids." },
      { name: "rootId", type: "string", desc: "Search within this element rather than the document." },
      { name: "offset", type: "number", def: "90", desc: "Distance from the top that counts as current." },
      { name: "title", type: "string", def: '"On this page"', desc: "Heading above the list." },
    ],
    usage: `<ScrollspyToc
  selector="h2, h3"
  offset={90}
/>`,
    stageHeight: 300,
  },
  {
    slug: "form-field",
    title: "Form Field",
    category: "Interaction",
    drop: "55",
    tagline: "The aria wiring, done once, for whatever control you put in it.",
    why: "Almost every form in the wild gets describedby wrong. The description and the error each get their own id and then only one of them is referenced, or they are joined in the wrong order, or the error is announced politely and missed entirely. This generates the ids, chains them description-then-error so the correction is heard last, marks the control invalid and required, and announces failures assertively — because the next thing someone does after an error appears is press submit.",
    interaction:
      "Pass a render function to receive the wiring, or a single element and it is cloned. Cloning only fills gaps: anything the control already sets wins, so a component with its own describedby is never silently overwritten. A counter turns red past its limit and stays out of the accessibility tree, since the same information is already in the field. The invalid state reaches the control through CSS, so inputs that know nothing about the wrapper still look wrong when they are.",
    dependencies: ["motion"],
    props: [
      { name: "label", type: "string", desc: "Always rendered; hideLabel keeps it for assistive tech only." },
      { name: "children", type: "ReactNode | (parts) => ReactNode", desc: "Cloned, or called with the wiring." },
      { name: "description / error", type: "ReactNode / string", desc: "Chained into describedby in that order." },
      { name: "required / optional", type: "boolean", desc: "Mark one or the other, not both." },
      { name: "count", type: "{ value, max }", desc: "Counter that warns past the limit." },
    ],
    usage: `<FormField
  label="Work email"
  required
  description="Used for receipts."
  error={bad ? "Check that address." : undefined}
>
  <input value={email} onChange={onChange} />
</FormField>`,
    stageHeight: 300,
  },
  {
    slug: "alert",
    title: "Alert",
    category: "Interaction",
    drop: "55",
    tagline: "Severity decides whether it interrupts, not the component's mood.",
    why: "Inline alerts are everywhere and almost all of them announce the same way — usually politely, which means a payment failure waits behind whatever the page is already saying. Politeness here follows severity: warnings and errors interrupt and take role=alert, information and confirmations wait and take role=status. It is one line of logic that nobody writes, and it is the difference between an error being heard and being missed.",
    interaction:
      "Four tones drive every colour from one hue variable, so a custom tone is a single value rather than a new stylesheet. Dismissing collapses the height rather than vanishing, so the layout settles instead of jumping. Actions are styled through the wrapper, which keeps a link and a button looking the same without either needing to know about the alert.",
    dependencies: ["motion"],
    props: [
      { name: "tone", type: '"info" | "success" | "warning" | "danger"', def: '"info"', desc: "Also sets politeness." },
      { name: "title / children", type: "ReactNode", desc: "Heading and body." },
      { name: "action", type: "ReactNode", desc: "One link or button, styled by the wrapper." },
      { name: "dismissible", type: "boolean", def: "false", desc: "Adds a close button and collapses on exit." },
      { name: "live", type: '"assertive" | "polite" | "off"', desc: "Override the severity default." },
    ],
    usage: `<Alert tone="danger" title="Payment failed">
  <p>The card ending 4417 was declined.</p>
</Alert>`,
    stageHeight: 300,
  },
  {
    slug: "empty-state",
    title: "Empty State",
    category: "Interaction",
    drop: "55",
    tagline: "Three different nothings, because they need three different answers.",
    why: "\"No data\" is the least useful sentence in software, and it is what most empty states say for three unrelated situations. Nothing exists yet, so the answer is to create something. Things exist but nothing matched, so the answer is to change the query. Something broke, so the answer is to retry. Each needs a different illustration, a different sentence and a different button, and collapsing them into one generic panel is why empty states so rarely help.",
    interaction:
      "The search variant quotes the failed term back, because people retype rather than reread, and offers to clear filters rather than to create. The error variant tints its mark and leads with retry. It announces as a status rather than an alert — an empty list is a state of the page, not an event, and interrupting for it is noise. A compact mode fits the same structure inside a panel or a card.",
    dependencies: [],
    props: [
      { name: "kind", type: '"first" | "search" | "error"', def: '"first"', desc: "Chooses the mark and the framing." },
      { name: "title / description", type: "string / ReactNode", desc: "What happened and what to do." },
      { name: "query", type: "string", desc: "Quoted back on a search empty." },
      { name: "primary / secondary", type: "ReactNode", desc: "Styled by the wrapper, so links and buttons match." },
      { name: "compact", type: "boolean", def: "false", desc: "Tighter padding for use inside a panel." },
    ],
    usage: `<EmptyState
  kind="search"
  title="No matches"
  query={term}
  secondary={<button>Clear filters</button>}
/>`,
    stageHeight: 320,
  },
]

export const bySlug = (slug: string) => ENTRIES.find((e) => e.slug === slug)
export const byCategory = (c: string) => ENTRIES.filter((e) => e.category === c)
