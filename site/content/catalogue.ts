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
  category: "AI Kit" | "Agent" | "Governance" | "Interaction"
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

export const CATEGORIES = ["AI Kit", "Agent", "Governance", "Interaction"] as const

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
    credits: ["Tactile card & status pill craft inspired by Rare UI","Tool invocation disclosure seen in Claude, Cursor, and modern agent chats"],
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
    credits: ["Shimmer header & recessed text well craft inspired by Rare UI","Collapsible thinking stream pattern seen in Claude and reasoning chat UIs"],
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
    credits: ["Portaled hover card & tonal badge craft inspired by Rare UI","Inline numeric citation pattern popularized by Perplexity"],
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
    credits: ["Checkmark draw & completion nudge inspired by Rare UI Task List","Step-rail error tracing designed for multi-step AI workflows"],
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
    credits: ["Code well & tactile action pills inspired by Rare UI","Inline accept/reject diff review flow seen in Cursor and AI code editors"],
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
    credits: ["Specular capsule progress & threshold badge craft inspired by Rare UI"],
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
    credits: ["Measured caret & borderless tonal cell craft informed by Rare UI OTP Input","Single real <input> architecture built for native iOS one-time-code autofill"],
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
    credits: ["Morphing button pill physics inspired by Rare UI interactive controls"],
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
    credits: ["Concentric squircle toast surface inspired by Rare UI Toast and Sonner by Emil Kowalski"],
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
    credits: ["Tactile destructive pill craft inspired by Rare UI Delete Button"],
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
    credits: ["Animated SVG eyelid toggle & password UX inspired by Rare UI Password Input"],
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
    credits: ["Blurred glyph & label crossfade inspired by Rare UI Copy Button"],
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
    credits: ["Recessed drawer & squircle surface craft inspired by iOS swipe gestures and Rare UI"],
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
    credits: ["Faceted orbital & prism SVG loader custom-crafted for Garnet UI"],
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
    credits: ["Portaled spring bubble & keycap craft inspired by Rare UI Tooltip"],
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
    credits: ["Tactile obsidian card & blur-swap transitions inspired by Rare UI"],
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
    credits: ["Gliding hover-highlight tracker & pill tabs inspired by Rare UI"],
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
    credits: ["Specular surface layering & blur disclosure inspired by Rare UI"],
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
    credits: ["Tactile masked token & reveal transition craft inspired by Rare UI"],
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
    credits: ["Scoped permission pill toggle & rim elevation craft inspired by Rare UI"],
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
      { label: "ShitUI", href: "https://shitui.in", note: "Pointer-tracking tooltip craft" },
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
    slug: "liquid-button",
    title: "Liquid Button",
    category: "Interaction",
    drop: "06",
    tagline: "A tactile gooey pill button with cursor-tracked liquid droplets.",
    why: "Hero actions often settle for a flat hover tint. Layering an SVG gooey filter beneath razor-sharp text lets viscous droplets merge out of the pill toward the cursor without blurring the label.",
    interaction:
      "Applies an SVG Gaussian blur and alpha contrast filter to the button pill and droplets while keeping the foreground label separate. Tracks pointer X across the button to steer a trailing droplet and disables drip loops under reduced motion.",
    dependencies: ["motion"],
    credits: [
      "Adapted from PhiTech UI by Saurabh Jaiswal",
      { label: "ShitUI", href: "https://shitui.in", note: "Gooey SVG liquid droplet CTA craft" },
    ],
    contributors: [{ name: "Saurabh Jaiswal", github: "Saurabh-J14", role: "Creator" }],
    props: [
      { name: "label", type: "string", def: '"Hover me"', desc: "Button label shown when children are omitted." },
      { name: "variant", type: '"accent" | "obsidian"', def: '"accent"', desc: "Garnet accent pill or tactile obsidian/white neutral surface." },
      { name: "dripping", type: "boolean", def: "false", desc: "Keep liquid droplet motion active even when not hovered." },
      { name: "disabled", type: "boolean", def: "false", desc: "Locks interaction and disables droplet motion." },
      { name: "onClick", type: "MouseEventHandler<HTMLButtonElement>", desc: "Click handler forwarded to the underlying button." },
    ],
    usage: `import { LiquidButton } from "@/components/ui/liquid-button"

export function LaunchCta() {
  return <LiquidButton label="Deploy release" onClick={() => console.log("deploy")} />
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
      { label: "ShitUI", href: "https://shitui.in", note: "Dual-pill gliding tabs craft" },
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
      "Animated window-pane sidebar icon built in PhiTech UI by Saurabh Jaiswal",
      { label: "ShitUI", href: "https://shitui.in", note: "UI component ecosystem & motion credit" },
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
]

export const bySlug = (slug: string) => ENTRIES.find((e) => e.slug === slug)
export const byCategory = (c: string) => ENTRIES.filter((e) => e.category === c)
