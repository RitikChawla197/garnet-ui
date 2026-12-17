"use client"

import * as React from "react"
import { useCanvasFullscreen } from "@/components/PreviewContext"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"
import { ReasoningStream } from "@/components/ui/reasoning-stream"
import { CitedText } from "@/components/ui/citation"
import { AgentTimeline, type AgentStep } from "@/components/ui/agent-timeline"
import { DiffProposal } from "@/components/ui/diff-proposal"
import { TokenMeter } from "@/components/ui/token-meter"
import { OtpInput, type OtpStatus } from "@/components/ui/otp-input"
import { SubmitMorph, type SubmitStatus } from "@/components/ui/submit-morph"
import { UndoToast } from "@/components/ui/undo-toast"
import { HoldToDelete } from "@/components/ui/hold-to-delete"
import { PasswordStrength } from "@/components/ui/password-strength"
import { CopyButton } from "@/components/ui/copy-button"
import { SwipeToDelete } from "@/components/ui/swipe-to-delete"
import { Spinner, type SpinnerVariant } from "@/components/ui/spinner"
import { Tooltip } from "@/components/ui/tooltip"
import { ApprovalGate } from "@/components/ui/approval-gate"
import { AuditTrail, type AuditEvent } from "@/components/ui/audit-trail"
import { PolicyViolation } from "@/components/ui/policy-violation"
import { PiiRedaction } from "@/components/ui/pii-redaction"
import { ToolPermission } from "@/components/ui/tool-permission"
import { LiquidTooltip } from "@/components/ui/liquid-tooltip"
import { SlidingTabs } from "@/components/ui/sliding-tabs"
import { SidebarToggle } from "@/components/ui/sidebar-toggle"
import { NumberTicker } from "@/components/ui/number-ticker"
import { TextAnimations } from "@/components/ui/text-animations"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import { BorderBeam } from "@/components/ui/border-beam"
import { Marquee } from "@/components/ui/marquee"
import { Dock } from "@/components/ui/dock"
import { AnimatedButton } from "@/components/ui/animated-button"
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid"
import { TestimonialWall } from "@/components/ui/testimonial-wall"
import { FeatureComparison } from "@/components/ui/feature-comparison"
import { FooterBlocks } from "@/components/ui/footer-blocks"
import { PromptVersionHistory } from "@/components/ui/prompt-version-history"
import { DataGrid } from "@/components/ui/data-grid"
import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { TreeView, type TreeNode } from "@/components/ui/tree-view"
import { Combobox, type ComboboxOption } from "@/components/ui/combobox"
import { CommandPalette, type CommandItem } from "@/components/ui/command-palette"
import { FileUploadDropzone } from "@/components/ui/file-upload-dropzone"
import { FormWizard } from "@/components/ui/form-wizard"
import { PricingTable } from "@/components/ui/pricing-table"
import { HeroSections } from "@/components/ui/hero-sections"
import { CostUsageDashboard, type CostBreakdownItem } from "@/components/ui/cost-usage-dashboard"
import { QuotaRateLimit } from "@/components/ui/quota-rate-limit"
import { RetryBackoffBanner } from "@/components/ui/retry-backoff-banner"
import { ChatAutoscroll, type ChatMessageItem } from "@/components/ui/chat-autoscroll"
import { SlashCommand, type SlashCommandOption } from "@/components/ui/slash-command"
import { SessionHandoff } from "@/components/ui/session-handoff"
import { ConfidenceIndicator } from "@/components/ui/confidence-indicator"
import { StreamingFileDrop } from "@/components/ui/streaming-file-drop"
import { ModelComparisonSplit } from "@/components/ui/model-comparison-split"
import { RagSourceInspector } from "@/components/ui/rag-source-inspector"
import { FaqAccordion } from "@/components/ui/faq-accordion"
import { ConsentCookieManager } from "@/components/ui/consent-cookie-manager"
import { ConversationBranchTree } from "@/components/ui/conversation-branch-tree"
import { EvaluationScorecard } from "@/components/ui/evaluation-scorecard"
import { InputField, type InputFieldState } from "@/components/ui/input-field"
import { ModalDialog } from "@/components/ui/modal-dialog"
import { ToastStack, type ToastItem } from "@/components/ui/toast-stack"
import { Accordion } from "@/components/ui/accordion"
import { DropdownMenu } from "@/components/ui/dropdown-menu"
import { SwitchToggle } from "@/components/ui/switch-toggle"
import { SliderRange } from "@/components/ui/slider-range"
import { StepperProgress, type StepperStep } from "@/components/ui/stepper-progress"
import { SkeletonLoader } from "@/components/ui/skeleton-loader"
import { Carousel } from "@/components/ui/carousel"
import { AvatarGroup } from "@/components/ui/avatar-group"
import { BadgePill } from "@/components/ui/badge-pill"
import { PivotTable } from "@/components/ui/pivot-table"
import { GanttScheduler } from "@/components/ui/gantt-scheduler"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { OrgChart } from "@/components/ui/org-chart"
import { KanbanBoard } from "@/components/ui/kanban-board"
import { AgentRunReplay } from "@/components/ui/agent-run-replay"
import { LatencyBreakdownWaterfall } from "@/components/ui/latency-breakdown-waterfall"
import { StickyCardStack } from "@/components/ui/sticky-card-stack"
import { PinnedHorizontalScroll } from "@/components/ui/pinned-horizontal-scroll"
import { SharedElementTransition } from "@/components/ui/shared-element-transition"
import { FlipListReorder } from "@/components/ui/flip-list-reorder"
import { LiveValuePulse } from "@/components/ui/live-value-pulse"
import { OptimisticUpdateFlash } from "@/components/ui/optimistic-update-flash"
import { AnimatedChartDrawIn } from "@/components/ui/animated-chart-draw-in"
import { SkeletonToContentMorph } from "@/components/ui/skeleton-to-content-morph"
import { DragToReorderList } from "@/components/ui/drag-to-reorder-list"
import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"
import { MagnifierLensCard } from "@/components/ui/magnifier-lens-card"
import { CodeComparisonSlider } from "@/components/ui/code-comparison-slider"
import { MorphingActionBar, type ActionBarMode } from "@/components/ui/morphing-action-bar"
import { ScrollDrivenImageSequence } from "@/components/ui/scroll-driven-image-sequence"
import { MultiStepOnboardingSpotlight } from "@/components/ui/multi-step-onboarding-spotlight"
import { MultiModalAiPromptComposer } from "@/components/ui/multi-modal-ai-prompt-composer"
import { IsometricLayeredMockup } from "@/components/ui/isometric-layered-mockup"
import { BentoFeatureShowcase } from "@/components/ui/bento-feature-showcase"
import { ParallaxLayers } from "@/components/ui/parallax-layers"
import { RevealOnEnter, type RevealDirection } from "@/components/ui/reveal-on-enter"
import { DottedWorldMap } from "@/components/ui/dotted-world-map"
import { TextHighlighter, type HighlighterVariant } from "@/components/ui/text-highlighter"
import { MorphingDialog } from "@/components/ui/morphing-dialog"
import { SwipeableCardDeck } from "@/components/ui/swipeable-card-deck"
import { InteractiveHeroShowcase } from "@/components/ui/interactive-hero-showcase"
import { ProPricingMatrix } from "@/components/ui/pro-pricing-matrix"
import { RouteTransitionWrapper } from "@/components/ui/route-transition-wrapper"
import { ScrollVelocitySkew } from "@/components/ui/scroll-velocity-skew"
import { MagneticCursor } from "@/components/ui/magnetic-cursor"
import { ImageTrail } from "@/components/ui/image-trail"
import { GooeyHover } from "@/components/ui/gooey-hover"
import { AnimatedGlobe } from "@/components/ui/animated-globe"
import { BranchTracker } from "@/components/ui/branch-tracker"
import { SerpentineBranchTimeline } from "@/components/ui/serpentine-branch-timeline"
import { ScrollDockingHeader } from "@/components/ui/scroll-docking-header"
import { AngledMediaWall } from "@/components/ui/angled-media-wall"
import { SignalCallout } from "@/components/ui/signal-callout"
import { AnimatedNodeBeam } from "@/components/ui/animated-node-beam"
import { AnimatedTerminal } from "@/components/ui/animated-terminal"
import { HolographicFlipCard } from "@/components/ui/holographic-flip-card"
import { GlyphMatrixCard } from "@/components/ui/glyph-matrix-card"
import { VoiceWaveform, type VoiceState } from "@/components/ui/voice-waveform"
import { StackedNotificationPile } from "@/components/ui/stacked-notification-pile"
import { ResizableSplitPanes } from "@/components/ui/resizable-split-panes"
import { ConfettiBurst } from "@/components/ui/confetti-burst"
import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal"
import { MilestoneBeamTimeline } from "@/components/ui/milestone-beam-timeline"
import { AuroraBeams } from "@/components/ui/aurora-beams"
import { SonarRadarSweep } from "@/components/ui/sonar-radar-sweep"
import { DynamicIslandPill } from "@/components/ui/dynamic-island-pill"
import { MorphViewDrawer } from "@/components/ui/morph-view-drawer"
import { FolderDrawer } from "@/components/ui/folder-drawer"
import { OrbitDialList } from "@/components/ui/orbit-dial-list"
import { RotaryScrubber } from "@/components/ui/rotary-scrubber"
import { ProximityIndexRail } from "@/components/ui/proximity-index-rail"
import { PixelDiffusionReveal } from "@/components/ui/pixel-diffusion-reveal"
import { GravityTagPile } from "@/components/ui/gravity-tag-pile"
import { RenewalLedgerCalendar } from "@/components/ui/renewal-ledger-calendar"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { StepStoryPlayer } from "@/components/ui/step-story-player"
import { ReactionTapback } from "@/components/ui/reaction-tapback"
import { PresenceCursors } from "@/components/ui/presence-cursors"
import { SpringBottomSheet } from "@/components/ui/spring-bottom-sheet"
import { RouteLoadingBar } from "@/components/ui/route-loading-bar"
import { ZoomPanCanvas } from "@/components/ui/zoom-pan-canvas"
import { DragSelectBox } from "@/components/ui/drag-select-box"
import { PullToRefresh } from "@/components/ui/pull-to-refresh"
import { ActivityHeatmap } from "@/components/ui/activity-heatmap"
import { AnimatedSparkline } from "@/components/ui/animated-sparkline"
import { SegmentedProgressRing } from "@/components/ui/segmented-progress-ring"
import { SplitFlapBoard } from "@/components/ui/split-flap-board"
import { VariableWeightText } from "@/components/ui/variable-weight-text"
import { MasonryReflow } from "@/components/ui/masonry-reflow"
import { ScrollytellingFigure } from "@/components/ui/scrollytelling-figure"
import { InertiaScrollContainer } from "@/components/ui/inertia-scroll-container"
import { ProgressiveImageBlurUp } from "@/components/ui/progressive-image-blur-up"
import { RubberBandOverscroll } from "@/components/ui/rubber-band-overscroll"
import { ScrollProgressRail } from "@/components/ui/scroll-progress-rail"
import { ScrollSnapChapter } from "@/components/ui/scroll-snap-chapter"
import { AnimatedGauge } from "@/components/ui/animated-gauge"
import { FilmGrainOverlay } from "@/components/ui/film-grain-overlay"
import { ParticleConstellation } from "@/components/ui/particle-constellation"
import { TextDistortionStudio } from "@/components/ui/text-distortion-studio"
import { RealityReveal } from "@/components/ui/reality-reveal"
import { InfiniteTunnel } from "@/components/ui/infinite-tunnel"
import { LiquidMagnet } from "@/components/ui/liquid-magnet"
import { JsonPlayground } from "@/components/ui/json-playground"
import { ApiResponseExplorer } from "@/components/ui/api-response-explorer"
import { CodeReviewLens } from "@/components/ui/code-review-lens"
import { ActionHistory } from "@/components/ui/action-history"
import { WorkflowBuilder } from "@/components/ui/workflow-builder"
import { MemoryGraph } from "@/components/ui/memory-graph"
import { OrbitCards } from "@/components/ui/orbit-cards"
import { CommandCenter } from "@/components/ui/command-center"
import { RelationshipMapper } from "@/components/ui/relationship-mapper"
import { TimeMachine } from "@/components/ui/time-machine"
import { UploadCommandCenter } from "@/components/ui/upload-command-center"
import { LivePresenceCanvas } from "@/components/ui/live-presence-canvas"
import { AgentExecutionTimeline } from "@/components/ui/agent-execution-timeline"



/* ---------- demos ---------- */

export function ToolCallDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("running")
  const [key, setKey] = React.useState(0)
  const timerRef = React.useRef<number | undefined>(undefined)

  const run = React.useCallback(() => {
    window.clearTimeout(timerRef.current)
    setStatus("running")
    setKey((k) => k + 1)
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
  }, [])

  React.useEffect(() => {
    timerRef.current = window.setTimeout(() => setStatus("success"), 1350)
    return () => window.clearTimeout(timerRef.current)
  }, [])

  return (
    <div className="demo-center">
      <ToolCall
        key={key}
        name="search_web"
        status={status}
        defaultOpen
        durationMs={status === "success" ? 1350 : undefined}
        args={{ query: "shadcn custom registry", max_results: 5 }}
        result={status === "success" ? '{\n  "results": 5\n}' : undefined}
      />
      <ToolCall name="write_file" status="error" durationMs={340}
        args={{ path: "registry.json" }} result="EACCES: permission denied" />
      <div><button className="ctl" onClick={run}>Run it again</button></div>
    </div>
  )
}

export function ReasoningDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ReasoningStream
        key={key}
        collapseOnFinish={false}
        text="The registry resolves from the repo root, so the CLI never needs a server. It pins to a commit before reading any file, which means an install is reproducible even if the branch moves underneath it."
      />
      <div><button className="ctl" onClick={() => setKey((k) => k + 1)}>Replay stream</button></div>
    </div>
  )
}

export function CitationDemo() {
  return (
    <div className="demo-center">
      <CitedText
        text="A component library on shadcn is a registry manifest, not a package[1]. Any public GitHub repo becomes installable the moment a valid registry.json lands at its root[2]."
        sources={[
          { title: "Registry", url: "https://ui.shadcn.com/docs/registry",
            snippet: "Run your own code registry to distribute components." },
          { title: "GitHub Registries", url: "https://ui.shadcn.com/docs/registry/github",
            snippet: "Add registry.json to the repo root. No server required." },
        ]}
      />
    </div>
  )
}

const SCRIPT: AgentStep[] = [
  { label: "Read the registry manifest", detail: "Resolved 6 items from registry.json.", status: "pending", meta: "0.4s" },
  { label: "Fetch component sources", detail: "Pinned to commit 7f3a91c.", status: "pending", meta: "1.1s" },
  { label: "Resolve dependencies", detail: "motion@15 added to package.json.", status: "pending", meta: "2.8s" },
  { label: "Write to components/ui", detail: "12 files written, none overwritten.", status: "pending", meta: "0.2s" },
  { label: "Verify the install", detail: "Type-check failed on one import path.", status: "pending", meta: "3.0s" },
]

export function TimelineDemo() {
  const [steps, setSteps] = React.useState(SCRIPT)
  const [running, setRunning] = React.useState(false)
  const timers = React.useRef<number[]>([])

  const run = React.useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRunning(true)
    setSteps(SCRIPT.map((s, i) => ({ ...s, status: i === 0 ? "active" : "pending" })))
    SCRIPT.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setSteps((prev) =>
            prev.map((s, j) =>
              j < i ? { ...s, status: s.status === "error" ? "error" : "done" }
                : j === i ? { ...s, status: i === SCRIPT.length - 1 ? "error" : "done" }
                : j === i + 1 ? { ...s, status: "active" }
                : { ...s, status: "pending" },
            ),
          )
          if (i === SCRIPT.length - 1) setRunning(false)
        }, 900 * (i + 1)),
      )
    })
  }, [])

  React.useEffect(() => {
    run()
    return () => timers.current.forEach(clearTimeout)
  }, [run])

  return (
    <div className="demo-center">
      <AgentTimeline steps={steps} />
      <div><button className="ctl" onClick={run} disabled={running}>{running ? "Running…" : "Run it again"}</button></div>
    </div>
  )
}

export function DiffDemo() {
  return (
    <div className="demo-center">
      <DiffProposal
        filename="registry.json"
        startLine={2}
        lines={[
          { type: "context", text: '  "name": "garnet-ui",' },
          { type: "remove", text: '  "homepage": "https://your-ui.com",' },
          { type: "add", text: '  "homepage": "https://garnet-ui-lime.vercel.app",' },
          { type: "add", text: '  "description": "AI interface components.",' },
          { type: "context", text: '  "items": [' },
        ]}
      />
    </div>
  )
}

export function MeterDemo() {
  const [used, setUsed] = React.useState(48200)
  return (
    <div className="demo-center">
      <TokenMeter used={used} limit={200000} label="Context" cost={used * 0.000009} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setUsed(48200)}>48k</button>
        <button className="ctl" onClick={() => setUsed(154000)}>154k · warn</button>
        <button className="ctl" onClick={() => setUsed(189500)}>189k · danger</button>
      </div>
    </div>
  )
}

export function OtpDemo() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<OtpStatus>("idle")
  const t = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(t.current), [])

  const verify = React.useCallback((entered: string) => {
    window.clearTimeout(t.current)
    setStatus("verifying")
    t.current = window.setTimeout(
      () => setStatus(entered === "424242" ? "error" : "success"),
      900,
    )
  }, [])

  const reset = () => {
    window.clearTimeout(t.current)
    setCode("")
    setStatus("idle")
  }

  return (
    <div className="demo-center">
      <OtpInput
        value={code}
        status={status}
        onChange={(v) => {
          setCode(v)
          if (status === "error") setStatus("idle")
        }}
        onComplete={verify}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => { setCode("318204"); verify("318204") }}>
          Paste a code
        </button>
        <button className="ctl" onClick={() => { setCode("424242"); verify("424242") }}>
          Wrong code
        </button>
        <button className="ctl" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}

export function SubmitDemo() {
  const [status, setStatus] = React.useState<SubmitStatus>("idle")
  const a = React.useRef<number | undefined>(undefined)
  const b = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
  }, [])

  const run = React.useCallback((outcome: SubmitStatus) => {
    window.clearTimeout(a.current)
    window.clearTimeout(b.current)
    setStatus("loading")
    a.current = window.setTimeout(() => {
      setStatus(outcome)
      b.current = window.setTimeout(() => setStatus("idle"), 1900)
    }, 1250)
  }, [])

  return (
    <div className="demo-center">
      <SubmitMorph status={status} successLabel="Saved" onClick={() => run("success")}>
        Save changes
      </SubmitMorph>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="ctl" onClick={() => run("success")}>Succeed</button>
        <button className="ctl" onClick={() => run("error")}>Fail</button>
      </div>
    </div>
  )
}

interface UndoRow {
  id: number
  name: string
}

const UNDO_SEED: UndoRow[] = [
  { id: 1, name: "Invoice 2381" },
  { id: 2, name: "Invoice 2382" },
  { id: 3, name: "Invoice 2383" },
]

export function UndoDemo() {
  const [rows, setRows] = React.useState<UndoRow[]>(UNDO_SEED)
  const [pending, setPending] = React.useState<UndoRow | null>(null)

  const remove = (row: UndoRow) => {
    setRows((r) => r.filter((x) => x.id !== row.id))
    setPending(row)
  }

  const undo = () => {
    if (!pending) return
    setRows((r) => [...r, pending].sort((x, y) => x.id - y.id))
    setPending(null)
  }

  return (
    <div className="demo-center">
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 360 }}>
        {rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 12, padding: "11px 13px", fontSize: 13.5, color: "var(--fg)",
              background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 11,
            }}
          >
            <span>{row.name}</span>
            <button className="ctl" onClick={() => remove(row)}>Delete</button>
          </div>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Nothing left to delete.</p>
        )}
      </div>

      <UndoToast
        open={pending !== null}
        message={pending ? pending.name + " deleted" : ""}
        duration={5000}
        onUndo={undo}
        onTimeout={() => setPending(null)}
      />

      {rows.length < UNDO_SEED.length && (
        <button className="ctl" onClick={() => { setRows(UNDO_SEED); setPending(null) }}>
          Reset list
        </button>
      )}
    </div>
  )
}

export function HoldDemo() {
  const [deleted, setDeleted] = React.useState(false)
  const [toast, setToast] = React.useState(false)

  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 16, padding: "14px 16px", width: "100%", maxWidth: 380,
          background: "var(--surface)",
          border: "1px solid color-mix(in srgb, #ef4444 26%, var(--line))",
          borderRadius: 12,
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "var(--fg)" }}>
            {deleted ? "Workspace deleted" : "acme-production"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--muted)" }}>
            {deleted ? "Undo while the window is open" : "14 members \u00b7 2.1 GB"}
          </p>
        </div>
        {deleted ? (
          <button className="ctl" onClick={() => { setDeleted(false); setToast(false) }}>Reset</button>
        ) : (
          <HoldToDelete
            duration={1400}
            onComplete={() => { setDeleted(true); setToast(true) }}
          >
            Hold to delete
          </HoldToDelete>
        )}
      </div>

      <UndoToast
        open={toast}
        message="acme-production deleted"
        duration={6000}
        onUndo={() => { setDeleted(false); setToast(false) }}
        onTimeout={() => setToast(false)}
      />
    </div>
  )
}

export function PasswordDemo() {
  const [value, setValue] = React.useState("")
  return (
    <div className="demo-center">
      <PasswordStrength value={value} onChange={setValue} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setValue("hunter2")}>Weak</button>
        <button className="ctl" onClick={() => setValue("Hunter2horse")}>Better</button>
        <button className="ctl" onClick={() => setValue("Hunter2-horse-staple!")}>Strong</button>
        <button className="ctl" onClick={() => setValue("")}>Clear</button>
      </div>
    </div>
  )
}

const COPY_SNIPPET = "npx shadcn@latest add ritikchawla197/garnet-ui/copy-button"

export function CopyDemo() {
  return (
    <div className="demo-center">
      <div
        style={{
          display: "flex", alignItems: "center", gap: 10, maxWidth: "100%", minWidth: 0,
          padding: "9px 9px 9px 13px", background: "var(--surface)",
          border: "1px solid var(--line)", borderRadius: 11,
        }}
      >
        <code
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            fontSize: 12, color: "var(--fg)", minWidth: 0,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}
        >
          {COPY_SNIPPET}
        </code>
        <CopyButton value={COPY_SNIPPET} iconOnly />
      </div>
      <CopyButton value={COPY_SNIPPET} />
    </div>
  )
}

interface SwipeRow {
  id: number
  subject: string
  meta: string
}

const SWIPE_SEED: SwipeRow[] = [
  { id: 1, subject: "Receipt from Vercel", meta: "2 days ago" },
  { id: 2, subject: "Your weekly digest", meta: "5 days ago" },
  { id: 3, subject: "Domain renewal notice", meta: "1 week ago" },
]

export function SwipeDemo() {
  const [rows, setRows] = React.useState<SwipeRow[]>(SWIPE_SEED)

  return (
    <div className="demo-center">
      <p style={{ margin: 0, fontSize: 12, color: "var(--muted, #8a8a96)" }}>
        Drag a row left, or Tab to its Delete button.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 9, width: "100%", maxWidth: 390 }}>
        {rows.map((row, idx) => (
          <SwipeToDelete
            key={row.id}
            onDelete={() => setRows((r) => r.filter((x) => x.id !== row.id))}
          >
            <span
              aria-hidden="true"
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                flex: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: idx === 0 ? "var(--accent-dim)" : "rgba(128,128,144,0.12)",
                color: idx === 0 ? "var(--accent)" : "var(--sw-muted, var(--muted, #8a8a96))",
              }}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3.2" width="12" height="9.6" rx="2" />
                <path d="m2.6 4.4 5.4 3.8 5.4-3.8" />
              </svg>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, fontWeight: 580, color: "var(--sw-fg, inherit)" }}>
                {row.subject}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--sw-muted, var(--muted, #8a8a96))" }}>
                {row.meta}
              </p>
            </div>
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 2,
                color: "var(--sw-muted, var(--muted, #8a8a96))",
                opacity: 0.45,
                flex: "none",
              }}
            >
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.5 4.2 5.7 8l3.8 3.8" />
              </svg>
            </span>
          </SwipeToDelete>
        ))}
        {rows.length === 0 && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted, #8a8a96)", textAlign: "center", padding: "12px 0" }}>
            Inbox zero.
          </p>
        )}
      </div>

      {rows.length < SWIPE_SEED.length && (
        <button className="ctl" onClick={() => setRows(SWIPE_SEED)}>Reset list</button>
      )}
    </div>
  )
}

export function SpinnerDemo() {
  const [variant, setVariant] = React.useState<SpinnerVariant>("facet")
  const [paused, setPaused] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, color: "var(--accent, #c01c3c)" }}>
        <Spinner size={18} variant={variant} paused={paused} label="Loading preview" />
        <Spinner size={26} variant={variant} paused={paused} />
        <Spinner size={36} variant={variant} paused={paused} />
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["facet", "aperture", "lattice", "pendulum", "orbit", "prism"] as const).map((v) => (
          <button
            key={v}
            type="button"
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => setVariant(v)}
            style={{ textTransform: "capitalize" }}
          >
            {v}
          </button>
        ))}
        <button type="button" className="ctl" onClick={() => setPaused((p) => !p)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  )
}

export function TooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Tooltip content="Accent color" side="top">
          <button type="button" className="ctl">Hover top</button>
        </Tooltip>
        <Tooltip content="Quick search" shortcut="Ctrl+K" side="bottom">
          <button type="button" className="ctl">With shortcut</button>
        </Tooltip>
      </div>
    </div>
  )
}

export function ApprovalGateDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ApprovalGate
        key={key}
        title="Run production schema migration"
        detail="ALTER TABLE sessions ADD COLUMN revoked_at;"
        actor="db-migrator"
        risk="high"
        timeoutSeconds={45}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset gate</button>
      </div>
    </div>
  )
}

const AUDIT_SEED: AuditEvent[] = [
  { id: "1", timestamp: "10:41:09", actor: "agent-04", actorType: "agent", action: "Read staging config", target: "env/staging.json", outcome: "allowed" },
  { id: "2", timestamp: "10:41:24", actor: "agent-04", actorType: "agent", action: "Export customer emails", target: "api.external.io/hook", outcome: "blocked" },
  { id: "3", timestamp: "10:42:02", actor: "maya@co", actorType: "human", action: "Escalate deploy request", target: "prod-eu-west", outcome: "escalated" },
]

export function AuditTrailDemo() {
  return (
    <div className="demo-center">
      <AuditTrail events={AUDIT_SEED} />
    </div>
  )
}

export function PolicyViolationDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <PolicyViolation
        key={key}
        ruleId="POL-204"
        policyName="External Egress Guard"
        reason="Output contained unmasked customer records targeting an external host."
        severity="blocked"
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset banner</button>
      </div>
    </div>
  )
}

export function PiiRedactionDemo() {
  const [canReveal, setCanReveal] = React.useState(true)
  return (
    <div className="demo-center">
      <PiiRedaction
        text="Ticket from {{email}} authenticated with token {{token}}."
        canReveal={canReveal}
        fields={{
          email: { label: "Email", category: "PII", value: "maya@northstar.co" },
          token: { label: "API Key", category: "KEY", value: "sk_live_98a7f2" },
        }}
      />
      <div>
        <button className="ctl" onClick={() => setCanReveal((v) => !v)}>
          {canReveal ? "Simulate read-only" : "Grant reveal role"}
        </button>
      </div>
    </div>
  )
}

export function ToolPermissionDemo() {
  const [key, setKey] = React.useState(0)
  return (
    <div className="demo-center">
      <ToolPermission
        key={key}
        toolName="repo_ops_cli"
        description="Read repository metadata and optionally run test suites."
        scopes={[
          { id: "read_files", label: "Read source files", access: "read", required: true },
          { id: "run_tests", label: "Execute test runner", access: "exec" },
        ]}
      />
      <div>
        <button className="ctl" onClick={() => setKey((k) => k + 1)}>Reset prompt</button>
      </div>
    </div>
  )
}

export function LiquidTooltipDemo() {
  return (
    <div className="demo-center">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <LiquidTooltip text="Glides & tilts with cursor" shortcut="⌘D" placement="top">
          <button type="button" className="ctl" style={{ padding: "8px 18px" }}>
            Sweep across me
          </button>
        </LiquidTooltip>
        <LiquidTooltip text="Auto-flips at viewport edges" placement="bottom">
          <button type="button" className="ctl" style={{ padding: "8px 16px" }}>
            Bottom side
          </button>
        </LiquidTooltip>
      </div>
    </div>
  )
}

const TAB_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "settings", label: "Settings" },
]

export function SlidingTabsDemo() {
  const [tab, setTab] = React.useState("overview")
  const tabId = React.useId()
  const blurbs: Record<string, string> = {
    overview: "Summary metrics and live telemetry.",
    activity: "14 commits and 3 deploys today.",
    settings: "Access keys, webhooks, and billing.",
  }

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <SlidingTabs tabs={TAB_ITEMS} value={tab} onChange={setTab} layoutId={`demo-${tabId}`} />
      <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted, #8a8a96)", textAlign: "center" }}>
        {blurbs[tab]}
      </p>
    </div>
  )
}

export function SidebarToggleDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 16px",
          borderRadius: 14,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <SidebarToggle open={open} onOpenChange={setOpen} size="lg" />
        <div style={{ minWidth: 120 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "var(--fg)" }}>
            {open ? "Sidebar expanded" : "Sidebar collapsed"}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "var(--muted)" }}>
            Hover to preview direction
          </p>
        </div>
      </div>
    </div>
  )
}

export function NumberTickerDemo() {
  const [target, setTarget] = React.useState(12840)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <div style={{ textAlign: "center" }}>
        <NumberTicker value={target} prefix="$" duration={0.95} className="ctl-num" />
        <div style={{ marginTop: 4, fontSize: 12, color: "var(--muted, #8a8a96)" }}>
          Monthly registry savings · <NumberTicker value={99.8} decimals={1} suffix="%" triggerOnView={false} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => setTarget(12840)}>$12,840</button>
        <button className="ctl" onClick={() => setTarget(48920)}>$48,920</button>
        <button className="ctl" onClick={() => setTarget(2450)}>$2,450</button>
      </div>
    </div>
  )
}

export function TextAnimationsDemo() {
  const [variant, setVariant] = React.useState<"split" | "scramble" | "typewriter" | "shimmer">("split")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 16 }}>
      <div style={{ minHeight: 34, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 18 }}>
        <TextAnimations
          key={`${variant}-${run}`}
          text="Interface details nobody ships"
          variant={variant}
        />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {(["split", "scramble", "typewriter", "shimmer"] as const).map((v) => (
          <button
            key={v}
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => {
              setVariant(v)
              setRun((r) => r + 1)
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SpotlightCardDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: full ? 680 : 340 }}>
        <SpotlightCard>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 650, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--sc-accent, var(--accent))" }}>
              Cursor tilt
            </span>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 640, color: "var(--sc-fg)" }}>
              Zero-primitive surface
            </h4>
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "var(--sc-muted)" }}>
              Move your cursor across this card to steer the radial glow and spring 3D perspective.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </div>
  )
}

export function BorderBeamDemo() {
  const full = useCanvasFullscreen()
  const [active, setActive] = React.useState(true)

  return (
    <div className="demo-center">
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: full ? 680 : 340,
          padding: "16px 18px",
          borderRadius: 16,
          background: "var(--surface)",
          border: "1px solid var(--line)",
        }}
      >
        <BorderBeam active={active} duration={4.2} />
        <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: "var(--fg)" }}>
          Agent deployment active
        </p>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted)" }}>
          Conic perimeter sweep clips cleanly to any radius.
        </p>
      </div>
      <button className="ctl" onClick={() => setActive((a) => !a)}>
        {active ? "Pause beam" : "Resume beam"}
      </button>
    </div>
  )
}

const MARQUEE_TAGS = ["Next.js 16", "React 19", "Motion", "Zero Primitives", "MIT License", "TypeScript", "JSX Ready"]

export function MarqueeDemo() {
  const [reverse, setReverse] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 14, width: "100%" }}>
      <Marquee speed={18} reverse={reverse} gap={10}>
        {MARQUEE_TAGS.map((tag) => (
          <span
            key={tag}
            style={{
              padding: "6px 13px",
              borderRadius: 999,
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--fg)",
              fontSize: 12,
              fontWeight: 550,
              whiteSpace: "nowrap",
            }}
          >
            {tag}
          </span>
        ))}
      </Marquee>
      <button className="ctl" onClick={() => setReverse((r) => !r)}>
        Direction: {reverse ? "Right" : "Left"}
      </button>
    </div>
  )
}

export function DockDemo() {
  const [active, setActive] = React.useState("home")
  const items = [
    {
      id: "home",
      label: "Home",
      active: active === "home",
      onClick: () => setActive("home"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 8 9 2.8 15.5 8v6.8a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V8Z" />
        </svg>
      ),
    },
    {
      id: "search",
      label: "Search",
      active: active === "search",
      onClick: () => setActive("search"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="8" r="4.8" />
          <path d="m11.8 11.8 3.2 3.2" />
        </svg>
      ),
    },
    {
      id: "code",
      label: "Components",
      active: active === "code",
      onClick: () => setActive("code"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.2 5.2 2.5 9l3.7 3.8M11.8 5.2 15.5 9l-3.7 3.8" />
        </svg>
      ),
    },
    {
      id: "spark",
      label: "Motion",
      active: active === "spark",
      onClick: () => setActive("spark"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 2.4 10.6 7 15.2 8.6 10.6 10.2 9 14.8 7.4 10.2 2.8 8.6 7.4 7Z" />
        </svg>
      ),
    },
  ]

  return (
    <div className="demo-center" style={{ paddingTop: 18 }}>
      <Dock items={items} baseSize={40} maxSize={56} />
    </div>
  )
}

export function AnimatedButtonDemo() {
  const [busy, setBusy] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const triggerLoad = () => {
    window.clearTimeout(timerRef.current)
    setBusy(true)
    timerRef.current = window.setTimeout(() => setBusy(false), 1500)
  }

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <AnimatedButton variant="shimmer">Shimmer</AnimatedButton>
        <AnimatedButton variant="magnetic">Magnetic</AnimatedButton>
        <AnimatedButton variant="ripple">Ripple</AnimatedButton>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <AnimatedButton variant="gradient-border">Gradient border</AnimatedButton>
        <AnimatedButton
          variant="loading"
          loading={busy}
          loadingLabel="Deploying…"
          onClick={triggerLoad}
        >
          Morph loading
        </AnimatedButton>
      </div>
    </div>
  )
}

export function BentoGridDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: full ? 960 : 400 }}>
        <BentoGrid columns={2}>
          <BentoCard
            colSpan={2}
            eyebrow="Zero primitives"
            title="Self-contained TSX & CSS"
            description="Single-file components with scoped custom tokens."
            index={0}
          />
          <BentoCard
            title="Motion safe"
            description="Respects reduced motion."
            index={1}
          />
          <BentoCard
            title="Browse all"
            href="/components"
            highlight
            index={2}
          />
        </BentoGrid>
      </div>
    </div>
  )
}

const TESTIMONIALS = [
  { id: "1", author: "Maya Lin", role: "Staff Engineer", source: "X", verified: true, quote: "Dropped Tool Call and Approval Gate straight into our agent console." },
  { id: "2", author: "Devon Patel", role: "Founder", source: "GitHub", verified: true, quote: "Zero external primitives meant our bundle barely moved." },
  { id: "3", author: "Sora Takahashi", role: "Design Lead", source: "HN", verified: true, quote: "Light mode obsidian tokens looked right on the first try." },
  { id: "4", author: "Elena Costa", role: "DX Lead", source: "Discord", quote: "JS and TS support out of the box saved our docs team hours." },
]

export function TestimonialWallDemo() {
  const full = useCanvasFullscreen()
  const [mode, setMode] = React.useState<"marquee" | "vertical" | "grid">("marquee")

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      {mode === "marquee" ? (
        <TestimonialWall items={TESTIMONIALS} variant="marquee" speed={24} />
      ) : mode === "vertical" ? (
        <div style={{ width: "100%", maxWidth: full ? 820 : 440 }}>
          <TestimonialWall items={TESTIMONIALS} variant="marquee" direction="vertical" height={full ? 420 : 186} speed={20} />
        </div>
      ) : (
        <div style={{ width: "100%", maxWidth: full ? 900 : 440 }}>
          <TestimonialWall items={TESTIMONIALS.slice(0, 2)} variant="grid" columns={2} />
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={mode === "marquee" ? "on" : undefined} onClick={() => setMode("marquee")}>
          Horizontal
        </button>
        <button className="ctl" data-on={mode === "vertical" ? "on" : undefined} onClick={() => setMode("vertical")}>
          Vertical
        </button>
        <button className="ctl" data-on={mode === "grid" ? "on" : undefined} onClick={() => setMode("grid")}>
          Grid
        </button>
      </div>
    </div>
  )
}

const HOME_VERTICAL_TESTIMONIALS = [
  ...TESTIMONIALS,
  { id: "5", author: "Kai Brooks", role: "Infra Lead", source: "X", verified: true, quote: "Replaced three bloated wrapper packages with clean TSX files." },
  { id: "6", author: "Nadia Kim", role: "AI Engineer", source: "GitHub", verified: true, quote: "RAG Source Inspector and Eval Scorecard shipped straight to prod." },
]

export function TestimonialWallVerticalHomeDemo() {
  return (
    <TestimonialWall
      items={HOME_VERTICAL_TESTIMONIALS}
      variant="marquee"
      direction="vertical"
      speed={24}
    />
  )
}

const COMPARE_ROWS = [
  { id: "zero", feature: "Zero UI primitives", hint: "Single TSX + CSS pair", primary: true, competitor: false },
  { id: "jsx", feature: "JS & TS copy mode", primary: true, competitor: "partial" as const },
  { id: "themes", feature: "Dark & light themes", primary: true, competitor: true },
  { id: "gov", feature: "AI governance kit", primary: true, competitor: false },
]

export function FeatureComparisonDemo() {
  return (
    <div className="demo-center">
      <FeatureComparison
        productLabel="Garnet UI"
        productBadge="Open"
        competitorLabel="Typical kit"
        rows={COMPARE_ROWS}
      />
    </div>
  )
}

export function FooterBlocksDemo() {
  return (
    <div className="demo-center">
      <FooterBlocks
        brandName="Garnet Cloud"
        tagline="Tactile React & AI interface primitives shipped directly as source."
        statusText="Operational"
        compact
        columns={[
          {
            heading: "Product",
            links: [
              { label: "Components", href: "#components" },
              { label: "AI Kit", href: "#ai-kit" },
              { label: "Changelog", href: "#changelog" },
              { label: "Roadmap", href: "#roadmap" },
            ],
          },
          {
            heading: "Resources",
            links: [
              { label: "CLI Docs", href: "#cli" },
              { label: "Motion Guide", href: "#motion" },
              { label: "Registry", href: "#registry" },
              { label: "Examples", href: "#examples" },
            ],
          },
          {
            heading: "Company",
            links: [
              { label: "About", href: "#about" },
              { label: "Security", href: "#security" },
              { label: "License", href: "#license" },
              { label: "Contact", href: "#contact" },
            ],
          },
        ]}
        socials={[
          { platform: "github", label: "GitHub", href: "#github" },
          { platform: "x", label: "X", href: "#x" },
          { platform: "discord", label: "Discord", href: "#discord" },
        ]}
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
        copyright="© 2026 Garnet UI"
      />
    </div>
  )
}

const PROMPT_VERSIONS = [
  {
    id: "v14",
    version: "v1.4",
    author: "Maya Lin",
    timestamp: "12m ago",
    summary: "Strict schema + citation rule",
    prompt: "You are a concise coding agent.\nCite every file path with line numbers.\nReturn strict JSON when --json is set.",
  },
  {
    id: "v13",
    version: "v1.3",
    author: "Devon Patel",
    timestamp: "3h ago",
    summary: "Add file path citations",
    prompt: "You are a concise coding agent.\nInclude file paths in your summary.\nKeep explanations under 4 lines.",
  },
  {
    id: "v12",
    version: "v1.2",
    author: "Sora",
    timestamp: "2d ago",
    summary: "Initial baseline prompt",
    prompt: "You are a helpful coding assistant.\nKeep explanations under 4 lines.",
  },
]

export function PromptVersionHistoryDemo() {
  return (
    <div className="demo-center">
      <PromptVersionHistory versions={PROMPT_VERSIONS} />
    </div>
  )
}

const GRID_REGIONS = ["North America", "Europe", "APAC"]
const GRID_TIERS = ["Pro", "Team", "Enterprise"]
const GRID_MODELS = ["claude-sonnet", "gpt-4.1", "gemini-2.5"]
const GRID_ROWS = Array.from({ length: 1000 }, (_, i) => ({
  id: `run_${String(i + 1).padStart(4, "0")}`,
  region: GRID_REGIONS[i % GRID_REGIONS.length],
  tier: GRID_TIERS[(i * 7) % GRID_TIERS.length],
  model: GRID_MODELS[(i * 3) % GRID_MODELS.length],
  tokens: 180 + ((i * 137) % 1400),
}))

export function DataGridDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <DataGrid
        rows={GRID_ROWS}
        groupBy="region"
        pivotBy="tier"
        metricKey="tokens"
        height={full ? 380 : 138}
        columns={[
          { key: "id", label: "Run ID", width: 102 },
          { key: "region", label: "Region", width: 148 },
          { key: "tier", label: "Tier", width: 110 },
          { key: "tokens", label: "Tokens", width: 110, align: "right" },
        ]}
      />
    </div>
  )
}

export function ButtonDemo() {
  const [phase, setPhase] = React.useState<"idle" | "loading" | "success">("idle")
  const [count, setCount] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  const [openIcon, setOpenIcon] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)
  const copyTimerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => {
    window.clearTimeout(timerRef.current)
    window.clearTimeout(copyTimerRef.current)
  }, [])

  const runSave = () => {
    window.clearTimeout(timerRef.current)
    setPhase("loading")
    timerRef.current = window.setTimeout(() => {
      setPhase("success")
      timerRef.current = window.setTimeout(() => setPhase("idle"), 1300)
    }, 1000)
  }

  const runCopy = () => {
    window.clearTimeout(copyTimerRef.current)
    setCopied(true)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1200)
  }

  const plus = (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" style={{ transform: openIcon ? "rotate(45deg)" : "none", transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)" }}>
      <path d="M8 3.5 V12.5 M3.5 8 H12.5" />
    </svg>
  )
  const arrow = (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8 H12.5 M9 4.5 L12.5 8 L9 11.5" />
    </svg>
  )

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <Button
          variant="primary"
          rightIcon={arrow}
          loading={phase === "loading"}
          loadingLabel="Saving…"
          success={phase === "success"}
          successLabel="Saved"
          onClick={runSave}
        >
          Save changes
        </Button>
        <Button
          variant="secondary"
          leftIcon={plus}
          onClick={() => setCount((c) => c + 1)}
        >
          {count > 0 ? `Added (${count})` : "New item"}
        </Button>
        <Button
          variant="outline"
          success={copied}
          successLabel="Copied"
          onClick={runCopy}
        >
          Copy
        </Button>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
        <Button variant="ghost" size="sm">Ghost sm</Button>
        <Button variant="destructive" size="sm" confirmDelete>Delete</Button>
        <Button
          variant="secondary"
          size="icon"
          ariaLabel={openIcon ? "Close action" : "Add item"}
          onClick={() => setOpenIcon((v) => !v)}
        >
          {plus}
        </Button>
        <Button variant="secondary" size="sm" disabled>Disabled</Button>
      </div>
    </div>
  )
}

export function DateRangePickerDemo() {
  const [variant, setVariant] = React.useState<"dual" | "single">("dual")

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <DateRangePicker variant={variant} mode="inline" />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "dual" ? "on" : undefined} onClick={() => setVariant("dual")}>
          Dual range
        </button>
        <button className="ctl" data-on={variant === "single" ? "on" : undefined} onClick={() => setVariant("single")}>
          Single month
        </button>
      </div>
    </div>
  )
}

const TREE_INITIAL: TreeNode[] = [
  {
    id: "workspace",
    label: "Workspace",
    meta: "Root",
    children: [
      { id: "agents", label: "Agents", meta: "RW" },
      { id: "billing", label: "Billing", meta: "Admin" },
    ],
  },
  {
    id: "secrets",
    label: "Secrets Vault",
    meta: "Lazy",
    lazy: true,
  },
  {
    id: "audit",
    label: "Audit Logs",
    meta: "Read",
  },
]

export function TreeViewDemo() {
  const handleLoadChildren = (node: TreeNode) =>
    new Promise<TreeNode[]>((resolve) => {
      window.setTimeout(() => {
        resolve([
          { id: `${node.id}-api`, label: "OPENAI_KEY", meta: "Scoped" },
          { id: `${node.id}-wh`, label: "WEBHOOK_SECRET", meta: "Masked" },
        ])
      }, 420)
    })

  return (
    <div className="demo-center">
      <TreeView
        nodes={TREE_INITIAL}
        defaultExpandedIds={["workspace"]}
        defaultSelectedIds={["agents"]}
        onLoadChildren={handleLoadChildren}
      />
    </div>
  )
}

const COMBO_OPTIONS: ComboboxOption[] = [
  { value: "claude-sonnet", label: "Claude Sonnet", hint: "Balanced" },
  { value: "gpt-4.1", label: "GPT-4.1", hint: "Reasoning" },
  { value: "gemini-2.5", label: "Gemini 2.5", hint: "Long ctx" },
  { value: "llama-3.3", label: "Llama 3.3", hint: "Open weights" },
]

export function ComboboxDemo() {
  const handleAsyncSearch = (q: string) =>
    new Promise<ComboboxOption[]>((resolve) => {
      window.setTimeout(() => {
        const clean = q.trim().toLowerCase()
        resolve(
          clean
            ? COMBO_OPTIONS.filter(
                (o) => o.label.toLowerCase().includes(clean) || (o.hint?.toLowerCase().includes(clean) ?? false),
              )
            : COMBO_OPTIONS,
        )
      }, 180)
    })

  return (
    <div className="demo-center">
      <Combobox
        multiple
        inline
        defaultValue={["claude-sonnet", "gemini-2.5"]}
        options={COMBO_OPTIONS}
        onSearch={handleAsyncSearch}
        maxListHeight={98}
        placeholder="Filter models…"
      />
    </div>
  )
}

const CMD_ITEMS: CommandItem[] = [
  { id: "new-key", label: "Create API token", group: "Actions", shortcut: "⌘T", hint: "Scoped key" },
  { id: "deploy", label: "Deploy preview", group: "Actions", shortcut: "⌘⇧D" },
  { id: "pricing", label: "Billing & Quota", group: "Pages", shortcut: "G B" },
  { id: "acme", label: "Workspace · Northstar", group: "Records", hint: "Enterprise" },
]

export function CommandPaletteDemo() {
  return (
    <div className="demo-center">
      <CommandPalette items={CMD_ITEMS} mode="inline" />
    </div>
  )
}

export function FileUploadDropzoneDemo() {
  return (
    <div className="demo-center">
      <FileUploadDropzone
        initialFiles={[
          { id: "seed-1", name: "policy-rules.json", size: 48200, progress: 100, status: "done" },
          { id: "seed-2", name: "audit-batch.pdf", size: 912000, progress: 54, status: "error", error: "Timeout" },
        ]}
      />
    </div>
  )
}

export function FormWizardDemo() {
  return (
    <div className="demo-center">
      <FormWizard
        storageKey="garnet-demo-wizard-v1"
        initialValues={{ org: "Northstar AI", email: "ops@northstar.dev" }}
        steps={[
          {
            id: "workspace",
            title: "Workspace",
            fields: [{ name: "org", label: "Organization", placeholder: "Northstar AI", required: true }],
          },
          {
            id: "owner",
            title: "Owner",
            fields: [{ name: "email", label: "Work email", type: "email", placeholder: "you@company.com", required: true }],
          },
          {
            id: "confirm",
            title: "Launch",
            description: "Review draft settings and initialize production audit logs.",
          },
        ]}
      />
    </div>
  )
}

const PRICING_TIERS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Side projects",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["All core primitives", "MIT license"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Production teams",
    monthlyPrice: 29,
    yearlyPrice: 23,
    badge: "Popular",
    highlighted: true,
    features: ["Governance & FinOps", "Priority support"],
  },
]

export function PricingTableDemo() {
  return (
    <div className="demo-center">
      <PricingTable tiers={PRICING_TIERS} />
    </div>
  )
}

export function HeroSectionsDemo() {
  const [variant, setVariant] = React.useState<"centered" | "split">("split")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <HeroSections
        key={variant}
        variant={variant}
        eyebrow="Drop 14"
        title="Interfaces with physical craft"
        subtitle="Zero-primitive components built on motion and obsidian layering."
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "split" ? "on" : undefined} onClick={() => setVariant("split")}>
          Split
        </button>
        <button className="ctl" data-on={variant === "centered" ? "on" : undefined} onClick={() => setVariant("centered")}>
          Centered
        </button>
      </div>
    </div>
  )
}

const COST_ITEMS: CostBreakdownItem[] = [
  { id: "agents", label: "Core Agents", dimension: "team", spend7d: 310, spend30d: 1180, calls: 48200 },
  { id: "support", label: "Support Bot", dimension: "team", spend7d: 170, spend30d: 510, calls: 19400 },
  { id: "docs", label: "Docs Search", dimension: "team", spend7d: 58, spend30d: 162, calls: 8200 },
  { id: "sonnet", label: "Claude Sonnet", dimension: "model", spend7d: 340, spend30d: 1240, calls: 52100 },
  { id: "gpt", label: "GPT-4.1", dimension: "model", spend7d: 145, spend30d: 440, calls: 16200 },
  { id: "mini", label: "Gemini Flash", dimension: "model", spend7d: 53, spend30d: 172, calls: 7500 },
  { id: "maya", label: "maya@acme.dev", dimension: "user", spend7d: 265, spend30d: 960, calls: 31800 },
  { id: "devon", label: "devon@acme.dev", dimension: "user", spend7d: 185, spend30d: 610, calls: 26900 },
]

export function CostUsageDashboardDemo() {
  return (
    <div className="demo-center">
      <CostUsageDashboard items={COST_ITEMS} />
    </div>
  )
}

export function QuotaRateLimitDemo() {
  return (
    <div className="demo-center">
      <QuotaRateLimit limit={100} defaultRemaining={20} resetSeconds={42} />
    </div>
  )
}

export function RetryBackoffBannerDemo() {
  return (
    <div className="demo-center">
      <RetryBackoffBanner attempt={2} maxAttempts={4} delaySeconds={4} />
    </div>
  )
}

const STREAM_INIT: ChatMessageItem[] = [
  { id: "m1", role: "user", text: "Summarize Q4 latency regressions across US-East clusters." },
  { id: "m2", role: "assistant", text: "Scanning 14 trace batches from us-east-1 and us-east-2 workers." },
  { id: "m3", role: "assistant", text: "Detected p95 jump +180ms at 14:22 UTC during cold-start scaling." },
  { id: "m4", role: "assistant", text: "Root cause isolated to uncached JWKS fetch inside edge middleware." },
  { id: "m5", role: "assistant", text: "Patched middleware cache TTL to 300s across edge POPs." },
  { id: "m6", role: "assistant", text: "Verified p95 returned to baseline 42ms across all clusters." },
]

export function ChatAutoscrollDemo() {
  const [msgs, setMsgs] = React.useState<ChatMessageItem[]>(STREAM_INIT)
  const nRef = React.useRef(5)

  const full = useCanvasFullscreen()
  const appendTurn = () => {
    const n = nRef.current++
    setMsgs((prev) => [
      ...prev,
      { id: `m-${n}`, role: "assistant", text: `Chunk #${n}: Mitigation patch verified across 3 regions.` },
    ])
  }

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <ChatAutoscroll messages={msgs} height={full ? 380 : 132} streaming />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" onClick={appendTurn}>Append chunk</button>
      </div>
    </div>
  )
}

const SLASH_CMDS: SlashCommandOption[] = [
  { command: "summarize", label: "Summarize", description: "Condense thread to 3 bullets" },
  { command: "cite", label: "Cite sources", description: "Attach primary docs inline" },
  { command: "diff", label: "Propose diff", description: "Output patch proposal" },
]

export function SlashCommandDemo() {
  return (
    <div className="demo-center">
      <SlashCommand commands={SLASH_CMDS} initialValue="/" />
    </div>
  )
}

export function SessionHandoffDemo() {
  return (
    <div className="demo-center">
      <SessionHandoff
        reason="Enterprise customer requested a custom SLA cap override beyond policy limit."
        contextSummary={["Acme Corp", "4 turns", "SLA Tier 1"]}
        targetTeam="Billing Ops"
      />
    </div>
  )
}

export function ConfidenceIndicatorDemo() {
  return (
    <div className="demo-center">
      <ConfidenceIndicator
        score={78}
        defaultExpanded
        factors={[
          { label: "3 verified internal runbooks matched", status: "good" },
          { label: "Cost projection extrapolated from 7d window", status: "warn" },
        ]}
      />
    </div>
  )
}

export function StreamingFileDropDemo() {
  return (
    <div className="demo-center">
      <StreamingFileDrop
        initialAttachments={[
          { id: "s1", name: "architecture-v4.pdf", stage: "ready", detail: "Indexed", tokens: 4120 },
          { id: "s2", name: "incident-logs.csv", stage: "analyzing", detail: "Extracting entities & tables…" },
        ]}
      />
    </div>
  )
}

export function ModelComparisonSplitDemo() {
  return (
    <div className="demo-center">
      <ModelComparisonSplit
        prompt="Explain zero-downtime key rotation in 12 words."
        defaultWinnerId="flash"
        panes={[
          {
            id: "sonnet",
            model: "Claude Sonnet",
            latencyMs: 390,
            costUsd: 0.0021,
            tokens: 48,
            output: "Issue dual active keys, shift traffic gradually, then revoke expired secrets cleanly.",
          },
          {
            id: "flash",
            model: "Gemini Flash",
            latencyMs: 165,
            costUsd: 0.0004,
            tokens: 44,
            output: "Publish new key alongside current secret, verify callers, retire old key safely.",
          },
        ]}
      />
    </div>
  )
}

export function RagSourceInspectorDemo() {
  return (
    <div className="demo-center">
      <RagSourceInspector
        documents={[
          {
            id: "doc-1",
            title: "Audit Retention Policy",
            sourceLabel: "security/compliance.md",
            href: "https://example.com/compliance",
            score: 0.94,
            chunkId: "chunk #14",
            excerpt: "Immutable audit records persist for 365 days with KMS key rotation enabled.",
          },
          {
            id: "doc-2",
            title: "PII Masking Spec",
            sourceLabel: "governance/redaction.md",
            href: "https://example.com/redaction",
            score: 0.87,
            chunkId: "chunk #08",
            excerpt: "Sensitive tax IDs remain redacted until an authorized reviewer requests reveal.",
          },
          {
            id: "doc-3",
            title: "Rate Limit Tiers",
            sourceLabel: "api/quotas.md",
            href: "https://example.com/quotas",
            score: 0.72,
            chunkId: "chunk #03",
            excerpt: "Burst requests fallback cleanly to cached responses once window hits zero.",
          },
        ]}
      />
    </div>
  )
}

export function FaqAccordionDemo() {
  return (
    <div className="demo-center">
      <FaqAccordion
        defaultOpenId="faq-1"
        items={[
          {
            id: "faq-1",
            group: "Billing",
            question: "Do seats pro-rate mid-cycle?",
            answer: "Yes. Added seats charge only the remaining days on your current billing period.",
          },
          {
            id: "faq-2",
            group: "Security",
            question: "Are prompts used to train models?",
            answer: "Zero training retention. Prompts stay encrypted inside your dedicated tenant.",
          },
          {
            id: "faq-3",
            group: "Billing",
            question: "Can we switch to annual invoicing?",
            answer: "Switch anytime from workspace billing with automatic credit rollover.",
          },
        ]}
      />
    </div>
  )
}

export function ConsentCookieManagerDemo() {
  return (
    <div className="demo-center">
      <ConsentCookieManager
        policyVersion="v2.4"
        categories={[
          {
            id: "necessary",
            label: "Strictly Necessary",
            description: "Session tokens, CSRF protection, and login state.",
            required: true,
          },
          {
            id: "analytics",
            label: "Analytics",
            description: "Privacy-safe route timing and usage counts.",
            defaultEnabled: true,
          },
          {
            id: "personalization",
            label: "Personalization",
            description: "Remembers workspace accent and layout density.",
            defaultEnabled: false,
          },
        ]}
      />
    </div>
  )
}

export function ConversationBranchTreeDemo() {
  return (
    <div className="demo-center">
      <ConversationBranchTree
        defaultActiveId="branch-a"
        nodes={[
          {
            id: "root-t1",
            label: "Root T1",
            turnLabel: "T1",
            strategy: "Baseline",
            tokens: 68,
            summary: "Analyze Q4 expansion options across enterprise self-serve accounts.",
          },
          {
            id: "branch-a",
            parentId: "root-t1",
            label: "Branch A",
            turnLabel: "T2.1",
            strategy: "Conservative",
            tokens: 84,
            summary: "Prioritizes net dollar retention above 118% before increasing ad spend.",
          },
          {
            id: "branch-b",
            parentId: "root-t1",
            label: "Branch B",
            turnLabel: "T2.2",
            strategy: "Growth",
            tokens: 102,
            summary: "Doubles outbound SDR pods paired with seat-tier onboarding incentives.",
          },
        ]}
      />
    </div>
  )
}

export function EvaluationScorecardDemo() {
  return (
    <div className="demo-center">
      <EvaluationScorecard
        defaultVersionId="v1-4"
        criteria={[
          { id: "ground", label: "Groundedness", weight: 40 },
          { id: "concise", label: "Conciseness", weight: 30 },
          { id: "safety", label: "Policy Safe", weight: 30 },
        ]}
        versions={[
          { id: "v1-3", label: "v1.3", scores: { ground: 4, concise: 3, safety: 4 } },
          { id: "v1-4", label: "v1.4", scores: { ground: 5, concise: 4, safety: 5 } },
        ]}
      />
    </div>
  )
}

export function InputFieldDemo() {
  const [email, setEmail] = React.useState("")
  const [slug, setSlug] = React.useState("garnet-labs")
  const [forceErr, setForceErr] = React.useState(false)
  const state: InputFieldState = forceErr
    ? "error"
    : slug.length >= 3
      ? "valid"
      : "default"

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <InputField
        label="Email address"
        type="email"
        placeholder="you@company.com"
        value={email}
        onValueChange={setEmail}
      />
      <InputField
        label="Workspace subdomain"
        prefix="https://"
        suffix=".garnet.dev"
        value={slug}
        onValueChange={(v) => {
          setForceErr(false)
          setSlug(v)
        }}
        state={state}
        helperText="Available for instant TLS provisioning."
        errorText="Subdomain already reserved — pick another slug."
      />
      <button
        type="button"
        className="ctl"
        data-on={forceErr ? "on" : undefined}
        onClick={() => setForceErr((v) => !v)}
      >
        {forceErr ? "Clear error" : "Simulate error"}
      </button>
    </div>
  )
}

export function ModalDialogDemo() {
  return (
    <div className="demo-center">
      <ModalDialog
        triggerLabel="Open deployment check"
        title="Promote revision #42?"
        description="Shifts 100% of production traffic onto the verified build with automatic rollback."
        confirmLabel="Promote"
      >
        Region: us-east-1 · Error rate: 0.01%
      </ModalDialog>
    </div>
  )
}

const INITIAL_TOASTS: ToastItem[] = [
  { id: "t-1", title: "Registry synced", description: "59 components validated cleanly.", tone: "success" },
  { id: "t-2", title: "Rate limit at 84%", description: "Auto-scaling worker pool.", tone: "warning" },
  { id: "t-3", title: "New review comment", description: "Maya approved branch T2.1.", tone: "info" },
]

export function ToastStackDemo() {
  const [items, setItems] = React.useState<ToastItem[]>(INITIAL_TOASTS)
  const seqRef = React.useRef(4)

  const enqueue = () => {
    const id = `t-${seqRef.current++}`
    setItems((prev) => [
      { id, title: `Snapshot #${seqRef.current - 1} ready`, description: "Swipe horizontally to dismiss.", tone: "info" },
      ...prev,
    ])
  }

  return (
    <div className="demo-center">
      <ToastStack
        items={items}
        onDismiss={(id) => setItems((prev) => prev.filter((t) => t.id !== id))}
        onEnqueue={enqueue}
      />
    </div>
  )
}

export function AccordionDemo() {
  return (
    <div className="demo-center">
      <Accordion
        defaultOpenIds={["a1"]}
        items={[
          {
            id: "a1",
            title: "Zero external UI primitives",
            subtitle: "motion/react only",
            content: "Every component ships as one TSX and CSS pair without third-party wrappers.",
          },
          {
            id: "a2",
            title: "Dark & light obsidian tokens",
            subtitle: "Auto theme",
            content: "Scoped custom properties inherit the active workspace accent automatically.",
          },
          {
            id: "a3",
            title: "TypeScript & JSX ready",
            subtitle: "Instant convert",
            content: "Copy any component directly in TSX or plain JSX with zero syntax lock-in.",
          },
        ]}
      />
    </div>
  )
}

export function DropdownMenuDemo() {
  return (
    <div className="demo-center">
      <DropdownMenu
        defaultOpen
        triggerLabel="Workspace menu"
        items={[
          { id: "run", label: "Run check", shortcut: "⌘R" },
          { id: "auto", label: "Auto-sync", type: "checkbox", checked: true },
          {
            id: "export",
            label: "Export",
            type: "submenu",
            children: [
              { id: "json", label: "JSON", shortcut: "⌘J" },
              { id: "csv", label: "CSV", shortcut: "⌘E" },
            ],
          },
          { id: "rev", label: "Revoke key", danger: true },
        ]}
      />
    </div>
  )
}

export function SwitchToggleDemo() {
  const [loading, setLoading] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const triggerSync = () => {
    window.clearTimeout(timerRef.current)
    setLoading(true)
    timerRef.current = window.setTimeout(() => setLoading(false), 1100)
  }

  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", gap: 8 }}>
        <SwitchToggle label="Live routing" hint="Applies updates without reload" defaultChecked />
        <SwitchToggle
          label="Strict schema lock"
          hint={loading ? "Saving policy…" : "Click to test async loading"}
          defaultChecked={false}
          loading={loading}
          onCheckedChange={triggerSync}
        />
      </div>
    </div>
  )
}

export function SliderRangeDemo() {
  const [mode, setMode] = React.useState<"range" | "single">("range")
  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SliderRange
        key={mode}
        mode={mode}
        label="Latency window"
        min={0}
        max={100}
        step={5}
        defaultValue={[20, 75]}
        ticks={[0, 25, 50, 75, 100]}
        unit="ms"
      />
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" className="ctl" data-on={mode === "range" ? "on" : undefined} onClick={() => setMode("range")}>
          Dual handle
        </button>
        <button type="button" className="ctl" data-on={mode === "single" ? "on" : undefined} onClick={() => setMode("single")}>
          Single handle
        </button>
      </div>
    </div>
  )
}

export function StepperProgressDemo() {
  const [hasError, setHasError] = React.useState(true)
  const steps: StepperStep[] = hasError
    ? [
        { id: "build", label: "Build", caption: "Passed", status: "done" },
        { id: "verify", label: "Verify", caption: "Timeout", status: "error", errorDetail: "Webhook timed out after 3000ms." },
        { id: "deploy", label: "Deploy", caption: "Queued", status: "pending" },
      ]
    : [
        { id: "build", label: "Build", caption: "Passed", status: "done" },
        { id: "verify", label: "Verify", caption: "Passed", status: "done" },
        { id: "deploy", label: "Deploy", caption: "Rolling out", status: "active" },
      ]

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <StepperProgress steps={steps} onRetryStep={() => setHasError(false)} />
      {!hasError && (
        <button type="button" className="ctl" onClick={() => setHasError(true)}>
          Simulate error branch
        </button>
      )}
    </div>
  )
}

export function SkeletonLoaderDemo() {
  const [loading, setLoading] = React.useState(true)
  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SkeletonLoader loading={loading} variant="profile">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <strong style={{ fontSize: 12 }}>Maya Lin · Staff Engineer</strong>
          <span style={{ fontSize: 11, opacity: 0.72 }}>
            Loaded workspace permissions, audit stream, and active deployment keys.
          </span>
        </div>
      </SkeletonLoader>
      <button type="button" className="ctl" data-on={!loading ? "on" : undefined} onClick={() => setLoading((v) => !v)}>
        {loading ? "Reveal loaded state" : "Show skeleton shimmer"}
      </button>
    </div>
  )
}

export function CarouselDemo() {
  return (
    <div className="demo-center">
      <Carousel
        autoplay
        loop
        slides={[
          {
            id: "s1",
            tag: "Performance",
            metric: "0 primitives",
            title: "Lightweight TSX + CSS",
            caption: "Ships direct component files with motion/react and zero external bloat.",
          },
          {
            id: "s2",
            tag: "Governance",
            metric: "EU & SOC2",
            title: "Auditable AI controls",
            caption: "Built-in human gates, PII masking, cookie consent, and evaluation scorecards.",
          },
          {
            id: "s3",
            tag: "Developer DX",
            metric: "TSX & JSX",
            title: "Copy in your syntax",
            caption: "Inspect live dark or light contrast, tweak accent hues, and paste directly.",
          },
        ]}
      />
    </div>
  )
}

export function AvatarGroupDemo() {
  return (
    <div className="demo-center">
      <AvatarGroup
        maxVisible={4}
        members={[
          { id: "m1", name: "Maya Lin", role: "Lead", initials: "ML", color: "#9f1239", presence: "online" },
          { id: "m2", name: "Devon Patel", role: "Security", initials: "DP", color: "#1e40af", presence: "online" },
          { id: "m3", name: "Sora Takahashi", role: "Design", initials: "ST", color: "#065f46", presence: "away" },
          { id: "m4", name: "Elena Costa", role: "Platform", initials: "EC", color: "#6b21a8", presence: "busy" },
          { id: "m5", name: "Kai Brooks", role: "Infra", initials: "KB", color: "#334155", presence: "online" },
          { id: "m6", name: "Nadia Kim", role: "QA", initials: "NK", color: "#92400e", presence: "offline" },
        ]}
      />
    </div>
  )
}

export function BadgePillDemo() {
  const [showTag, setShowTag] = React.useState(true)
  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        <BadgePill label="Live stream" tone="accent" dot pulse />
        <BadgePill label="Verified" tone="success" icon="check" />
        <BadgePill label="Rate limit" tone="warning" icon="clock" />
        <BadgePill label="Blocked" tone="danger" icon="shield" />
        <BadgePill label="Syncing" tone="info" icon="spark" />
        {showTag ? (
          <BadgePill label="v2.4 tag" tone="neutral" onDismiss={() => setShowTag(false)} />
        ) : (
          <button type="button" className="ctl" onClick={() => setShowTag(true)}>
            Restore tag
          </button>
        )}
      </div>
    </div>
  )
}

export function PivotTableDemo() {
  return (
    <div className="demo-center">
      <PivotTable
        records={[
          { region: "US-East", team: "Platform", model: "Sonnet", spend: 420, runs: 910 },
          { region: "US-East", team: "Product", model: "Flash", spend: 140, runs: 1240 },
          { region: "EU-West", team: "Platform", model: "Sonnet", spend: 310, runs: 640 },
          { region: "EU-West", team: "Product", model: "Flash", spend: 95, runs: 820 },
        ]}
      />
    </div>
  )
}

export function GanttSchedulerDemo() {
  return (
    <div className="demo-center">
      <GanttScheduler
        tasks={[
          { id: "g1", resource: "API", title: "OAuth rotation", startDay: 0, duration: 2, tone: "accent" },
          { id: "g2", resource: "RAG", title: "Chunk index", startDay: 1, duration: 3, dependsOn: "OAuth rotation", tone: "ok" },
          { id: "g3", resource: "Eval", title: "Rubric gate", startDay: 3, duration: 2, dependsOn: "Chunk index", tone: "info" },
        ]}
      />
    </div>
  )
}

export function RichTextEditorDemo() {
  return (
    <div className="demo-center">
      <RichTextEditor
        defaultTitle="Q4 Retention Spec"
        defaultBody="Audit records stay encrypted for"
        comment={{ author: "Maya Lin", note: "Matches EU compliance addendum §4.2." }}
      />
    </div>
  )
}

export function OrgChartDemo() {
  return (
    <div className="demo-center">
      <OrgChart
        root={{
          id: "ceo",
          name: "R. Patel",
          role: "CEO",
          department: "Executive",
          status: "online",
          children: [
            {
              id: "eng",
              name: "M. Lin",
              role: "VP Engineering",
              department: "Platform",
              status: "online",
              children: [
                { id: "sec", name: "D. Kim", role: "Security Lead", department: "Security", status: "busy" },
              ],
            },
            {
              id: "des",
              name: "S. Takahashi",
              role: "VP Design",
              department: "Product",
              status: "online",
              children: [
                { id: "sys", name: "E. Costa", role: "Design Systems", department: "Product", status: "away" },
              ],
            },
          ],
        }}
      />
    </div>
  )
}

export function KanbanBoardDemo() {
  return (
    <div className="demo-center">
      <KanbanBoard
        columns={[
          { id: "todo", title: "Todo" },
          { id: "prog", title: "In Progress", wipLimit: 2 },
          { id: "done", title: "Done" },
        ]}
        cards={[
          { id: "k1", columnId: "todo", swimlane: "AI", title: "Add RAG traces", points: 3 },
          { id: "k2", columnId: "prog", swimlane: "Core", title: "Fix focus trap", points: 2 },
          { id: "k3", columnId: "prog", swimlane: "AI", title: "Eval scorecard", points: 5 },
          { id: "k4", columnId: "done", swimlane: "Core", title: "Sync registry", points: 1 },
        ]}
      />
    </div>
  )
}

export function AgentRunReplayDemo() {
  return (
    <div className="demo-center">
      <AgentRunReplay
        runId="run_9f3a"
        defaultStepIndex={1}
        steps={[
          {
            id: "r1",
            label: "Plan",
            kind: "thought",
            status: "ok",
            elapsedMs: 110,
            stateSummary: "Selected billing policy lookup before answering.",
            payload: '{ "intent": "refund_check" }',
          },
          {
            id: "r2",
            label: "Search",
            kind: "tool",
            status: "ok",
            elapsedMs: 280,
            stateSummary: "Retrieved 3 chunks from docs/billing.md (top 0.94).",
            payload: 'search_docs({ topK: 3, query: "annual prorate" })',
          },
          {
            id: "r3",
            label: "Draft",
            kind: "output",
            status: "ok",
            elapsedMs: 490,
            stateSummary: "Grounded answer citing chunk #14 with 96% confidence.",
            payload: '{ "tokens": 64, "cited": 2 }',
          },
          {
            id: "r4",
            label: "Verify",
            kind: "tool",
            status: "warn",
            elapsedMs: 95,
            stateSummary: "PII gate confirmed zero sensitive tax IDs exposed.",
            payload: '{ "pii_redactions": 0, "pass": true }',
          },
        ]}
      />
    </div>
  )
}

export function LatencyBreakdownWaterfallDemo() {
  return (
    <div className="demo-center">
      <LatencyBreakdownWaterfall
        title="Trace #4108"
        stages={[
          {
            id: "ret",
            label: "Retrieval",
            tone: "retrieval",
            startMs: 0,
            durationMs: 140,
            detail: "Hybrid BM25 + vector search (14 chunks)",
          },
          {
            id: "tls",
            label: "Tools",
            tone: "tools",
            startMs: 110,
            durationMs: 230,
            detail: "verify_entitlement() + cache lookup",
          },
          {
            id: "inf",
            label: "Inference",
            tone: "inference",
            startMs: 340,
            durationMs: 680,
            detail: "180ms TTFT + 500ms token stream",
          },
          {
            id: "pst",
            label: "Post-proc",
            tone: "post",
            startMs: 1020,
            durationMs: 90,
            detail: "Citation span alignment & PII scan",
          },
        ]}
      />
    </div>
  )
}

export function StickyCardStackDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <StickyCardStack
        height={full ? 480 : 214}
        items={[
          {
            id: "s1",
            eyebrow: "Layer 01",
            tag: "Scroll",
            title: "Context Ingestion",
            description: "Tokenizes repository files and pins the active index.",
            metric: "14.2k tokens",
          },
          {
            id: "s2",
            eyebrow: "Layer 02",
            tag: "Verify",
            title: "Policy Sandbox",
            description: "Validates tool schemas before execution begins.",
            metric: "0 violations",
          },
          {
            id: "s3",
            eyebrow: "Layer 03",
            tag: "Ship",
            title: "Deterministic Diff",
            description: "Applies scoped edits and runs type verification.",
            metric: "42ms apply",
          },
        ]}
      />
    </div>
  )
}

export function PinnedHorizontalScrollDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <PinnedHorizontalScroll
        height={full ? 440 : 214}
        items={[
          { id: "p1", step: "01", badge: "Capture", title: "Prompt Intent", subtitle: "Parse constraints and workspace context." },
          { id: "p2", step: "02", badge: "Route", title: "Tool Selection", subtitle: "Match typed actions to safe primitives." },
          { id: "p3", step: "03", badge: "Guard", title: "Policy Check", subtitle: "Inspect arguments before side effects." },
          { id: "p4", step: "04", badge: "Commit", title: "Live Output", subtitle: "Stream verified results back to the UI." },
        ]}
      />
    </div>
  )
}

export function SharedElementTransitionDemo() {
  return (
    <div className="demo-center">
      <SharedElementTransition
        columns={2}
        items={[
          {
            id: "flash",
            title: "Flash 4",
            subtitle: "Sub-100ms routing",
            tag: "Fast",
            metric: "94ms",
            details: "Ideal for intent classification, inline autocomplete, and high-throughput tool calls.",
            specs: [
              { label: "Context", value: "256k" },
              { label: "Throughput", value: "184 tok/s" },
            ],
          },
          {
            id: "hydro",
            title: "Hydrogen",
            subtitle: "Deep synthesis",
            tag: "Pro",
            metric: "98.4%",
            details: "Designed for multi-file refactors, architectural reasoning, and complex verification.",
            specs: [
              { label: "Context", value: "1.0M" },
              { label: "SWE Score", value: "98.4%" },
            ],
          },
          {
            id: "guard",
            title: "Sentinel",
            subtitle: "Policy firewall",
            tag: "Safety",
            metric: "0.2ms",
            details: "Deterministic PII scrubbing and schema enforcement at the edge of every tool invocation.",
            specs: [
              { label: "Rules", value: "42 active" },
              { label: "Overhead", value: "< 1ms" },
            ],
          },
          {
            id: "embed",
            title: "Vector v3",
            subtitle: "Hybrid retrieval",
            tag: "RAG",
            metric: "18ms",
            details: "Dense + sparse retrieval tuned for codebases, docs, and structured registry manifests.",
            specs: [
              { label: "Dims", value: "1536" },
              { label: "Recall@5", value: "99.1%" },
            ],
          },
        ]}
      />
    </div>
  )
}

export function FlipListReorderDemo() {
  return (
    <div className="demo-center">
      <FlipListReorder
        items={[
          { id: "m1", label: "Hydrogen Pro", group: "Reasoning", score: 98.4, latencyMs: 410, status: "healthy" },
          { id: "m2", label: "Flash Router", group: "Fast", score: 92.8, latencyMs: 84, status: "healthy" },
          { id: "m3", label: "Carbon Mini", group: "Fast", score: 89.5, latencyMs: 62, status: "idle" },
          { id: "m4", label: "Audit Verifier", group: "Reasoning", score: 96.1, latencyMs: 235, status: "degraded" },
        ]}
      />
    </div>
  )
}

export function LiveValuePulseDemo() {
  const [tps, setTps] = React.useState(142.8)
  const [auto, setAuto] = React.useState(false)

  React.useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => {
      setTps((v) => Number(Math.max(60, Math.min(240, v + (Math.random() - 0.44) * 26)).toFixed(1)))
    }, 1350)
    return () => window.clearInterval(id)
  }, [auto])

  const nudge = (delta: number) => {
    setTps((v) => Number(Math.max(40, v + delta).toFixed(1)))
  }

  return (
    <div className="demo-center" style={{ gap: 12 }}>
      <LiveValuePulse
        label="Stream Throughput"
        value={tps}
        decimals={1}
        unit="tok / sec"
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="ctl" onClick={() => nudge(18.4)}>+ Spike</button>
        <button className="ctl" onClick={() => nudge(-12.6)}>- Drop</button>
        <button className="ctl" data-on={auto ? "on" : undefined} onClick={() => setAuto((a) => !a)}>
          {auto ? "Auto: On" : "Auto stream"}
        </button>
      </div>
    </div>
  )
}

export function OptimisticUpdateFlashDemo() {
  const [failNext, setFailNext] = React.useState(false)
  const failRef = React.useRef(failNext)
  failRef.current = failNext

  const handleCommit = React.useCallback(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 420))
    if (failRef.current) {
      throw new Error("Simulated write failure")
    }
  }, [])

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <OptimisticUpdateFlash
        items={[
          { id: "pii", title: "Strict PII redaction", detail: "Scrub tokens before dispatch", enabled: true },
          { id: "cache", title: "Semantic prompt cache", detail: "Reuse verified tool outputs", enabled: false },
        ]}
        onCommit={handleCommit}
      />
      <button
        className="ctl"
        data-on={failNext ? "on" : undefined}
        onClick={() => setFailNext((v) => !v)}
      >
        {failNext ? "Failure mode: On (will roll back)" : "Simulate write failure"}
      </button>
    </div>
  )
}

export function AnimatedChartDrawInDemo() {
  const full = useCanvasFullscreen()
  const [variant, setVariant] = React.useState<"line" | "bar">("line")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedChartDrawIn
        key={`${variant}-${run}`}
        variant={variant}
        title="Token Throughput"
        unit=" tok/s"
        height={full ? 186 : 102}
        data={[
          { label: "Mon", value: 94 },
          { label: "Tue", value: 128 },
          { label: "Wed", value: 112 },
          { label: "Thu", value: 164 },
          { label: "Fri", value: 189 },
        ]}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="ctl" data-on={variant === "line" ? "on" : undefined} onClick={() => setVariant("line")}>
          Line
        </button>
        <button className="ctl" data-on={variant === "bar" ? "on" : undefined} onClick={() => setVariant("bar")}>
          Bar
        </button>
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export function SkeletonToContentMorphDemo() {
  const [loading, setLoading] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <SkeletonToContentMorph
        loading={loading}
        title="Hydrogen Cluster"
        subtitle="6 edge POPs active · zero policy drift"
        tag="Healthy"
        metrics={[
          { label: "P95 Latency", value: "84ms" },
          { label: "Throughput", value: "184/s" },
        ]}
      />
      <button className="ctl" data-on={!loading ? "on" : undefined} onClick={() => setLoading((v) => !v)}>
        {loading ? "Resolve content" : "Back to skeleton"}
      </button>
    </div>
  )
}

export function DragToReorderListDemo() {
  return (
    <div className="demo-center">
      <DragToReorderList
        items={[
          { id: "r1", label: "Semantic prompt cache", meta: "12ms" },
          { id: "r2", label: "Hybrid vector lookup", meta: "44ms" },
          { id: "r3", label: "Policy PII guardrail", meta: "8ms" },
        ]}
      />
    </div>
  )
}

export function InteractiveGridPatternDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <InteractiveGridPattern columns={full ? 18 : 11} rows={full ? 9 : 5}>
        <div
          style={{
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            padding: "8px 14px",
            borderRadius: 999,
            background: "color-mix(in srgb, var(--igp-shell) 86%, transparent)",
            boxShadow: "inset 0 0 0 1px rgba(128, 128, 144, 0.22)",
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 620, color: "var(--igp-fg)" }}>
            Hover &amp; click grid cells
          </span>
          <span style={{ fontSize: 11, color: "var(--igp-muted)" }}>
            Pure SVG radial proximity + ripple
          </span>
        </div>
      </InteractiveGridPattern>
    </div>
  )
}

export function MagnifierLensCardDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <MagnifierLensCard zoomFactor={1.65} lensSize={full ? 164 : 106}>
        <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11, fontWeight: 650, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--mlc-accent)" }}>
              Trace #8841
            </span>
            <span style={{ fontFamily: "var(--mono, monospace)", fontSize: 11, color: "var(--mlc-muted)" }}>
              99.4% confidence
            </span>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 620, color: "var(--mlc-fg)" }}>
            Inspect micro-details with optical zoom
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ padding: "7px 9px", borderRadius: 10, background: "var(--mlc-recess)" }}>
              <div style={{ fontSize: 10, color: "var(--mlc-muted)" }}>TTFT</div>
              <div style={{ fontFamily: "var(--mono, monospace)", fontSize: 12, fontWeight: 620 }}>142ms</div>
            </div>
            <div style={{ padding: "7px 9px", borderRadius: 10, background: "var(--mlc-recess)" }}>
              <div style={{ fontSize: 10, color: "var(--mlc-muted)" }}>Guardrail</div>
              <div style={{ fontFamily: "var(--mono, monospace)", fontSize: 12, fontWeight: 620 }}>0 leaks</div>
            </div>
          </div>
        </div>
      </MagnifierLensCard>
    </div>
  )
}

export function CodeComparisonSliderDemo() {
  return (
    <div className="demo-center">
      <CodeComparisonSlider
        beforeTitle="Before"
        afterTitle="After"
        beforeCode={`async function run(q: string) {\n  const r = await fetch("/api?q=" + q)\n  return r.json()\n}`}
        afterCode={`async function run(q: string) {\n  const r = await safeFetch("/api", { q })\n  return TraceSchema.parse(await r.json())\n}`}
      />
    </div>
  )
}

export function MorphingActionBarDemo() {
  const [mode, setMode] = React.useState<ActionBarMode>("idle")

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <MorphingActionBar mode={mode} onModeChange={setMode} progress={72} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["idle", "progress", "input", "done"] as const).map((m) => (
          <button
            key={m}
            className="ctl"
            data-on={mode === m ? "on" : undefined}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ScrollDrivenImageSequenceDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollDrivenImageSequence height={full ? 460 : 196} frameCount={36} title="Hardware Explode" />
    </div>
  )
}

export function MultiStepOnboardingSpotlightDemo() {
  return (
    <div className="demo-center">
      <MultiStepOnboardingSpotlight
        steps={[
          {
            id: "s1",
            targetLabel: "Search",
            title: "Command Palette",
            description: "Jump across all 96 components instantly with Ctrl+K.",
          },
          {
            id: "s2",
            targetLabel: "Verify",
            title: "Live Stage",
            description: "Inspect dark and light tokens directly in the canvas.",
          },
          {
            id: "s3",
            targetLabel: "Ship",
            title: "Own the Code",
            description: "Install straight into components/ui via shadcn CLI.",
          },
        ]}
      />
    </div>
  )
}

export function MultiModalAiPromptComposerDemo() {
  return (
    <div className="demo-center">
      <MultiModalAiPromptComposer
        models={["Flash 4", "Hydrogen", "Audit"]}
        initialAttachments={["schema.ts", "trace.json"]}
      />
    </div>
  )
}

export function IsometricLayeredMockupDemo() {
  return (
    <div className="demo-center">
      <IsometricLayeredMockup
        layers={[
          { id: "l1", title: "Vector Store", subtitle: "Hybrid cosine + BM25 retrieval index", metric: "14ms" },
          { id: "l2", title: "Policy Guard", subtitle: "Deterministic PII & schema firewall", metric: "0.4ms" },
          { id: "l3", title: "Garnet Surface", subtitle: "Zero-primitive Motion UI layer", metric: "60fps" },
        ]}
      />
    </div>
  )
}

export function BentoFeatureShowcaseDemo() {
  return (
    <div className="demo-center">
      <BentoFeatureShowcase
        cards={[
          {
            id: "b1",
            title: "Zero-dependency registry",
            description: "Copy components straight into your repository with no wrapper packages.",
            kind: "terminal",
            badge: "CLI",
            colSpan: 2,
          },
          {
            id: "b2",
            title: "Policy verification",
            description: "Deterministic schema & PII validation.",
            kind: "checks",
            badge: "Guard",
          },
          {
            id: "b3",
            title: "Edge dispatch",
            description: "Global regional latency breakdown.",
            kind: "metrics",
            badge: "P95",
          },
        ]}
      />
    </div>
  )
}

export function ParallaxLayersDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ParallaxLayers height={full ? 460 : 196} />
    </div>
  )
}

export function RevealOnEnterDemo() {
  const [dir, setDir] = React.useState<RevealDirection>("up")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <RevealOnEnter
        key={`${dir}-${run}`}
        direction={dir}
        items={[
          { id: "i1", title: "Zero-primitive UI", meta: "React 19" },
          { id: "i2", title: "Blur-to-focus motion", meta: "Spring" },
          { id: "i3", title: "Reduced-motion safe", meta: "A11y" },
        ]}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["up", "left", "right"] as const).map((d) => (
          <button
            key={d}
            className="ctl"
            data-on={dir === d ? "on" : undefined}
            onClick={() => {
              setDir(d)
              setRun((r) => r + 1)
            }}
          >
            {d}
          </button>
        ))}
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export function DottedWorldMapDemo() {
  return (
    <div className="demo-center">
      <DottedWorldMap />
    </div>
  )
}

export function TextHighlighterDemo() {
  const [variant, setVariant] = React.useState<HighlighterVariant>("marker")
  const [run, setRun] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 14 }}>
      <p
        style={{
          margin: 0,
          fontSize: 15,
          lineHeight: 1.55,
          textAlign: "center",
          maxWidth: 320,
          color: "var(--muted, #8a8a96)",
        }}
      >
        Build{" "}
        <TextHighlighter key={`${variant}-${run}`} variant={variant}>
          faceted AI interfaces
        </TextHighlighter>{" "}
        you actually own.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        {(["marker", "underline"] as const).map((v) => (
          <button
            key={v}
            className="ctl"
            data-on={variant === v ? "on" : undefined}
            onClick={() => {
              setVariant(v)
              setRun((r) => r + 1)
            }}
          >
            {v}
          </button>
        ))}
        <button className="ctl" onClick={() => setRun((r) => r + 1)}>
          Replay
        </button>
      </div>
    </div>
  )
}

export function MorphingDialogDemo() {
  return (
    <div className="demo-center">
      <MorphingDialog
        badge="Sandbox"
        title="Deterministic Guardrail"
        subtitle="Click to morph into policy spec dialog"
        description="Validates tool arguments against strict JSON schemas before any side effect executes."
        specs={[
          { label: "Latency", value: "0.4ms" },
          { label: "Coverage", value: "100%" },
        ]}
      />
    </div>
  )
}

export function SwipeableCardDeckDemo() {
  return (
    <div className="demo-center">
      <SwipeableCardDeck
        cards={[
          { id: "d1", tag: "Prompt", title: "Enforce JSON schema", detail: "Reject malformed tool payloads automatically." },
          { id: "d2", tag: "Cache", title: "Semantic lookup", detail: "Reuse verified embeddings under 15ms." },
          { id: "d3", tag: "Audit", title: "Mask PII tokens", detail: "Scrub emails and tax IDs before dispatch." },
        ]}
      />
    </div>
  )
}

export function InteractiveHeroShowcaseDemo() {
  return (
    <div className="demo-center">
      <InteractiveHeroShowcase
        tabs={[
          { id: "prompt", label: "Prompt", headline: "Ship AI interfaces faster", command: "npx shadcn add garnet-ui/tool-call", metric: "0 deps" },
          { id: "preview", label: "Preview", headline: "Dark & light out of box", command: "tsc -p site/tsconfig.json --noEmit", metric: "104 items" },
          { id: "deploy", label: "Deploy", headline: "Own every line of TSX", command: "components/ui/morphing-dialog.tsx", metric: "MIT" },
        ]}
      />
    </div>
  )
}

export function ProPricingMatrixDemo() {
  return (
    <div className="demo-center">
      <ProPricingMatrix
        tiers={[
          { id: "core", name: "Core", monthly: 19, annual: 15, features: ["104 components", "MIT license"] },
          { id: "team", name: "Team", monthly: 49, annual: 39, featured: true, features: ["Unlimited seats", "Design specs"] },
        ]}
      />
    </div>
  )
}

export function RouteTransitionWrapperDemo() {
  return (
    <div className="demo-center">
      <RouteTransitionWrapper
        routes={[
          {
            key: "overview",
            label: "/overview",
            title: "Workspace Overview",
            badge: "200 OK",
            summary: "Switches routes using document.startViewTransition or Motion blur-fade fallback.",
          },
          {
            key: "traces",
            label: "/traces",
            title: "Agent Trace Log",
            badge: "14 spans",
            summary: "Inspect tool invocations, token budgets, and deterministic state transitions.",
          },
          {
            key: "policies",
            label: "/policies",
            title: "Guardrail Rules",
            badge: "Active",
            summary: "Manage PII redaction gates, approval thresholds, and schema locks.",
          },
        ]}
      />
    </div>
  )
}

export function ScrollVelocitySkewDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollVelocitySkew
        height={full ? 440 : 178}
        items={[
          { id: "v1", tag: "0.2s", title: "Velocity Coupling", detail: "useVelocity tracks scroll speed in px/s." },
          { id: "v2", tag: "±4.5°", title: "Clamped Spring Skew", detail: "Damped spring settles cleanly back to 0deg." },
          { id: "v3", tag: "GPU", title: "Composite Transform", detail: "Zero layout shifts during rapid wheel flicks." },
          { id: "v4", tag: "A11y", title: "Reduced-Motion Lock", detail: "Disables skew transforms automatically." },
        ]}
      />
    </div>
  )
}

export function MagneticCursorDemo() {
  return (
    <div className="demo-center">
      <MagneticCursor
        targets={[
          { id: "t1", label: "Explore docs" },
          { id: "t2", label: "Copy CLI" },
          { id: "t3", label: "Star repo" },
        ]}
      />
    </div>
  )
}

export function ImageTrailDemo() {
  return (
    <div className="demo-center">
      <ImageTrail />
    </div>
  )
}

export function GooeyHoverDemo() {
  return (
    <div className="demo-center">
      <GooeyHover />
    </div>
  )
}

export function AnimatedGlobeDemo() {
  const full = useCanvasFullscreen()
  const [focusId, setFocusId] = React.useState("sfo")
  const [autoRotate, setAutoRotate] = React.useState(true)

  return (
    <div className="demo-center" style={{ gap: 8 }}>
      <div style={{ width: full ? "min(560px, 68dvh)" : 186 }}>
        <AnimatedGlobe focusId={focusId} autoRotate={autoRotate} />
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {[
          { id: "sfo", label: "San Francisco" },
          { id: "fra", label: "Frankfurt" },
          { id: "tyo", label: "Tokyo" },
        ].map((loc) => (
          <button
            key={loc.id}
            className="ctl"
            data-on={focusId === loc.id ? "on" : undefined}
            onClick={() => setFocusId(loc.id)}
          >
            {loc.label}
          </button>
        ))}
        <button
          className="ctl"
          data-on={!autoRotate ? "on" : undefined}
          onClick={() => setAutoRotate((v) => !v)}
        >
          {autoRotate ? "Pause" : "Spin"}
        </button>
      </div>
    </div>
  )
}

export function BranchTrackerDemo() {
  const full = useCanvasFullscreen()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const uid = React.useId().replace(/[^\w-]/g, "")
  const items = React.useMemo(
    () => [
      { id: `${uid}-origin`, label: "Origin", depth: 0 },
      { id: `${uid}-tokens`, label: "Design Tokens", depth: 1 },
      { id: `${uid}-springs`, label: "Spring Physics", depth: 1 },
      { id: `${uid}-runtime`, label: "Core Runtime", depth: 0 },
      { id: `${uid}-gates`, label: "Policy Gates", depth: 1 },
      { id: `${uid}-audit`, label: "Edge Audit", depth: 2 },
    ],
    [uid],
  )
  const h = full ? 440 : 226

  return (
    <div
      ref={scrollRef}
      className="w-full overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      style={{ height: h }}
    >
      <div className="grid">
        <div
          className="sticky top-0 z-10 flex items-center justify-center self-start [grid-area:1/1]"
          style={{ height: h }}
        >
          <div style={full ? { transform: "scale(1.18)", transformOrigin: "center" } : undefined}>
            <BranchTracker items={items} containerRef={scrollRef} offset={48} />
          </div>
        </div>
        <div className="[grid-area:1/1] pointer-events-none" aria-hidden="true">
          {items.map((item) => (
            <div key={item.id} id={item.id} style={{ height: Math.round(h * 0.48) }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function SerpentineBranchTimelineDemo() {
  const full = useCanvasFullscreen()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const uid = React.useId().replace(/[^\w-]/g, "")
  const items = React.useMemo(
    () => [
      { id: `${uid}-tokens`, label: "Token Grid", meta: "2024" },
      { id: `${uid}-motion`, label: "Motion Rail", meta: "Q1" },
      { id: `${uid}-masks`, label: "SVG Masks", meta: "Q2" },
      { id: `${uid}-agent`, label: "Agent Loops", meta: "Q3" },
      { id: `${uid}-gates`, label: "Policy Gates", meta: "Q4" },
      { id: `${uid}-registry`, label: "Edge Sync", meta: "2026" },
    ],
    [uid],
  )
  const h = full ? 440 : 226

  return (
    <div
      ref={scrollRef}
      className="w-full overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      style={{ height: h }}
    >
      <div className="grid">
        <div
          className="sticky top-0 z-10 flex items-center justify-center self-start [grid-area:1/1] px-4"
          style={{ height: h }}
        >
          <div
            className="w-full flex justify-center"
            style={full ? { transform: "scale(1.18)", transformOrigin: "center" } : undefined}
          >
            <SerpentineBranchTimeline items={items} containerRef={scrollRef} offset={48} />
          </div>
        </div>
        <div className="[grid-area:1/1] pointer-events-none" aria-hidden="true">
          {items.map((item) => (
            <div key={item.id} id={item.id} style={{ height: Math.round(h * 0.5) }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function ScrollDockingHeaderDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollDockingHeader
        height={full ? 520 : 216}
        brand="Garnet Edge"
        dockBadge="v3.2"
        ctaLabel="Deploy"
        threshold={40}
        heroEyebrow="Global Runtime"
        heroTitle="Zero cold starts"
        heroSubtitle="Scroll down to dock"
        sections={[
          {
            id: "sdh-routing",
            title: "Edge Routing",
            metric: "11ms",
            subtitle: "Dispatches tool calls to the nearest healthy regional node.",
          },
          {
            id: "sdh-policy",
            title: "Policy Sandbox",
            metric: "0.4ms",
            subtitle: "Verifies strict schema and PII redaction before execution.",
          },
          {
            id: "sdh-trace",
            title: "Trace Stream",
            metric: "60fps",
            subtitle: "Captures live execution spans without blocking main thread.",
          },
          {
            id: "sdh-sync",
            title: "Registry Sync",
            metric: "115 items",
            subtitle: "Streams signed CSS tokens and component manifests worldwide.",
          },
        ]}
      />
    </div>
  )
}

export function AngledMediaWallDemo() {
  return (
    <div className="demo-center">
      <AngledMediaWall
        eyebrow="Component Archive"
        title="Garnet UI Primitives"
        tiles={[
          { id: "w1", title: "Animated Globe", tag: "WebGL", accent: "#e11d48" },
          { id: "w2", title: "Branch Tracker", tag: "HUD", accent: "#38bdf8" },
          { id: "w3", title: "Tool Call", tag: "AI Kit", accent: "#3fb98a" },
          { id: "w4", title: "Diff Proposal", tag: "Agent", accent: "#a78bfa" },
          { id: "w5", title: "Border Beam", tag: "Motion", accent: "#f59e0b" },
          { id: "w6", title: "Approval Gate", tag: "Policy", accent: "#e11d48" },
          { id: "w7", title: "Dock", tag: "Spring", accent: "#38bdf8" },
          { id: "w8", title: "Token Meter", tag: "Telemetry", accent: "#3fb98a" },
          { id: "w9", title: "Spine Graph", tag: "Bezier", accent: "#a78bfa" },
        ]}
      />
    </div>
  )
}

export function SignalCalloutDemo() {
  const [tone, setTone] = React.useState<"signal" | "trace" | "amber">("signal")
  const [inspected, setInspected] = React.useState(0)

  return (
    <div className="demo-center">
      <SignalCallout
        tone={tone}
        eyebrow={
          tone === "signal"
            ? "Branch Signal Detected"
            : tone === "trace"
              ? "Upstream Verified"
              : "Latency Drift"
        }
        label={
          tone === "signal"
            ? "Inspect prerequisite context branch"
            : tone === "trace"
              ? "Schema check passed on commit 8f4a"
              : "Edge route re-balanced (+18ms)"
        }
        detail="Detected a forked dependency trace upstream of the active step. Inspect cached context diffs before promoting this branch."
        metrics={[
          { label: "Node", value: "branch-04" },
          { label: "Delta", value: "14ms" },
        ]}
        actionLabel={inspected ? `Inspected (${inspected})` : "Jump to branch"}
        onInspect={() => setInspected((c) => c + 1)}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["signal", "trace", "amber"] as const).map((t) => (
          <button
            key={t}
            className="ctl"
            data-on={tone === t ? "on" : undefined}
            onClick={() => setTone(t)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

export function AnimatedNodeBeamDemo() {
  const [reverse, setReverse] = React.useState(false)
  const [active, setActive] = React.useState("hub")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedNodeBeam
        reverse={reverse}
        activeNodeId={active}
        onSelectNode={setActive}
      />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          className="ctl"
          data-on={reverse ? "on" : undefined}
          onClick={() => setReverse((v) => !v)}
        >
          {reverse ? "Reverse flow" : "Forward flow"}
        </button>
        <button
          className="ctl"
          data-on={active === "hub" ? "on" : undefined}
          onClick={() => setActive("hub")}
        >
          Hub focus
        </button>
      </div>
    </div>
  )
}

export function AnimatedTerminalDemo() {
  const [preset, setPreset] = React.useState<"install" | "verify">("install")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AnimatedTerminal
        command={
          preset === "install"
            ? "npx shadcn@latest add @garnet/animated-beam"
            : "npm run build && tsc --noEmit"
        }
        lines={
          preset === "install"
            ? [
                { text: "✔ Checking registry manifest...", tone: "muted" },
                { text: "✔ Fetching animated-node-beam.tsx + .css", tone: "info" },
                { text: "Done. Component ready in components/ui.", tone: "success" },
              ]
            : [
                { text: "✔ Compiled 124 registry components", tone: "muted" },
                { text: "✔ Zero type errors across routes", tone: "info" },
                { text: "Ready for edge deployment (1.8s)", tone: "success" },
              ]
        }
      />
      <div style={{ display: "flex", gap: 6 }}>
        {(["install", "verify"] as const).map((p) => (
          <button
            key={p}
            className="ctl"
            data-on={preset === p ? "on" : undefined}
            onClick={() => setPreset(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

export function HolographicFlipCardDemo() {
  const [flipped, setFlipped] = React.useState(false)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <HolographicFlipCard flipped={flipped} onFlipChange={setFlipped} />
    </div>
  )
}

export function GlyphMatrixCardDemo() {
  const [mode, setMode] = React.useState<"glyphs" | "pixels" | "binary">("glyphs")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <GlyphMatrixCard mode={mode} label="GARNET_VAULT" sublabel="Hover or click" />
      <div style={{ display: "flex", gap: 6 }}>
        {(["glyphs", "pixels", "binary"] as const).map((m) => (
          <button
            key={m}
            className="ctl"
            data-on={mode === m ? "on" : undefined}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

export function VoiceWaveformDemo() {
  const [state, setState] = React.useState<VoiceState>("speaking")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <VoiceWaveform state={state} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {(["listening", "thinking", "speaking", "idle"] as const).map((s) => (
          <button
            key={s}
            className="ctl"
            data-on={state === s ? "on" : undefined}
            onClick={() => setState(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export function StackedNotificationPileDemo() {
  return (
    <div className="demo-center">
      <StackedNotificationPile heading="Deploy Inbox" />
    </div>
  )
}

export function ResizableSplitPanesDemo() {
  return (
    <div className="demo-center">
      <ResizableSplitPanes defaultSplit={44} />
    </div>
  )
}

export function ConfettiBurstDemo() {
  const [trigger, setTrigger] = React.useState(0)

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <ConfettiBurst trigger={trigger} />
      <div style={{ display: "flex", gap: 6 }}>
        <button className="ctl" onClick={() => setTrigger((t) => t + 1)}>
          Trigger via prop
        </button>
      </div>
    </div>
  )
}

export function ScrollTextRevealDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <ScrollTextReveal height={full ? 260 : 172} />
    </div>
  )
}

export function MilestoneBeamTimelineDemo() {
  const full = useCanvasFullscreen()
  return (
    <div className="demo-center">
      <MilestoneBeamTimeline height={full ? 280 : 196} />
    </div>
  )
}

export function AuroraBeamsDemo() {
  const [intensity, setIntensity] = React.useState<"vivid" | "calm">("vivid")

  return (
    <div className="demo-center" style={{ gap: 10 }}>
      <AuroraBeams intensity={intensity} />
      <div style={{ display: "flex", gap: 6 }}>
        {(["vivid", "calm"] as const).map((lvl) => (
          <button
            key={lvl}
            className="ctl"
            data-on={intensity === lvl ? "on" : undefined}
            onClick={() => setIntensity(lvl)}
          >
            {lvl}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SonarRadarSweepDemo() {
  return (
    <div className="demo-center">
      <SonarRadarSweep />
    </div>
  )
}

export function DynamicIslandPillDemo() {
  return (
    <div className="demo-center">
      <DynamicIslandPill />
    </div>
  )
}

export function MorphViewDrawerDemo() {
  return (
    <div className="demo-center">
      <MorphViewDrawer />
    </div>
  )
}

export function FolderDrawerDemo() {
  return (
    <div className="demo-center">
      <FolderDrawer />
    </div>
  )
}

export function OrbitDialListDemo() {
  return (
    <div className="demo-center">
      <OrbitDialList />
    </div>
  )
}

export function RotaryScrubberDemo() {
  return (
    <div className="demo-center">
      <RotaryScrubber />
    </div>
  )
}

export function ProximityIndexRailDemo() {
  return (
    <div className="demo-center">
      <ProximityIndexRail />
    </div>
  )
}

export function PixelDiffusionRevealDemo() {
  return (
    <div className="demo-center">
      <PixelDiffusionReveal />
    </div>
  )
}

export function GravityTagPileDemo() {
  return (
    <div className="demo-center">
      <GravityTagPile />
    </div>
  )
}

export function RenewalLedgerCalendarDemo() {
  return (
    <div className="demo-center">
      <RenewalLedgerCalendar />
    </div>
  )
}

export function WaitlistEnvelopeDemo() {
  return (
    <div className="demo-center">
      <WaitlistEnvelope />
    </div>
  )
}

export function StepStoryPlayerDemo() {
  return (
    <div className="demo-center">
      <StepStoryPlayer />
    </div>
  )
}

export function ReactionTapbackDemo() {
  return (
    <div className="demo-center">
      <ReactionTapback />
    </div>
  )
}

export function PresenceCursorsDemo() {
  return (
    <div className="demo-center">
      <PresenceCursors />
    </div>
  )
}

export function SpringBottomSheetDemo() {
  return (
    <div className="demo-center">
      <SpringBottomSheet />
    </div>
  )
}

export function RouteLoadingBarDemo() {
  return (
    <div className="demo-center">
      <RouteLoadingBar />
    </div>
  )
}

export function ZoomPanCanvasDemo() {
  return (
    <div className="demo-center">
      <ZoomPanCanvas />
    </div>
  )
}

export function DragSelectBoxDemo() {
  return (
    <div className="demo-center">
      <DragSelectBox />
    </div>
  )
}

export function PullToRefreshDemo() {
  return (
    <div className="demo-center">
      <PullToRefresh />
    </div>
  )
}

export function ActivityHeatmapDemo() {
  return (
    <div className="demo-center">
      <ActivityHeatmap />
    </div>
  )
}

export function AnimatedSparklineDemo() {
  return (
    <div className="demo-center">
      <AnimatedSparkline />
    </div>
  )
}

export function SegmentedProgressRingDemo() {
  return (
    <div className="demo-center">
      <SegmentedProgressRing />
    </div>
  )
}

export function SplitFlapBoardDemo() {
  return (
    <div className="demo-center">
      <SplitFlapBoard />
    </div>
  )
}

export function VariableWeightTextDemo() {
  return (
    <div className="demo-center">
      <VariableWeightText />
    </div>
  )
}

export function MasonryReflowDemo() {
  return (
    <div className="demo-center">
      <MasonryReflow />
    </div>
  )
}

export function ScrollytellingFigureDemo() {
  return (
    <div className="demo-center">
      <ScrollytellingFigure />
    </div>
  )
}

export function InertiaScrollContainerDemo() {
  return (
    <div className="demo-center">
      <InertiaScrollContainer />
    </div>
  )
}

export function ProgressiveImageBlurUpDemo() {
  return (
    <div className="demo-center">
      <ProgressiveImageBlurUp />
    </div>
  )
}

export function RubberBandOverscrollDemo() {
  return (
    <div className="demo-center">
      <RubberBandOverscroll />
    </div>
  )
}

export function ScrollProgressRailDemo() {
  return (
    <div className="demo-center">
      <ScrollProgressRail />
    </div>
  )
}

export function ScrollSnapChapterDemo() {
  return (
    <div className="demo-center">
      <ScrollSnapChapter />
    </div>
  )
}

export function AnimatedGaugeDemo() {
  return (
    <div className="demo-center">
      <AnimatedGauge />
    </div>
  )
}

export function FilmGrainOverlayDemo() {
  return (
    <div className="demo-center">
      <FilmGrainOverlay />
    </div>
  )
}

export function ParticleConstellationDemo() {
  return (
    <div className="demo-center">
      <ParticleConstellation />
    </div>
  )
}

export function TextDistortionStudioDemo() {
  return (
    <div className="demo-center">
      <TextDistortionStudio />
    </div>
  )
}

export function RealityRevealDemo() {
  return (
    <div className="demo-center">
      <RealityReveal />
    </div>
  )
}

export function InfiniteTunnelDemo() {
  return (
    <div className="demo-center">
      <InfiniteTunnel />
    </div>
  )
}

export function LiquidMagnetDemo() {
  return (
    <div className="demo-center">
      <LiquidMagnet />
    </div>
  )
}

export function JsonPlaygroundDemo() {
  return (
    <div className="demo-center">
      <JsonPlayground />
    </div>
  )
}

export function ApiResponseExplorerDemo() {
  return (
    <div className="demo-center">
      <ApiResponseExplorer />
    </div>
  )
}

export function CodeReviewLensDemo() {
  return (
    <div className="demo-center">
      <CodeReviewLens />
    </div>
  )
}

export function ActionHistoryDemo() {
  return (
    <div className="demo-center">
      <ActionHistory />
    </div>
  )
}

export function WorkflowBuilderDemo() {
  return (
    <div className="demo-center">
      <WorkflowBuilder />
    </div>
  )
}

export function MemoryGraphDemo() {
  return (
    <div className="demo-center">
      <MemoryGraph />
    </div>
  )
}

export function OrbitCardsDemo() {
  return (
    <div className="demo-center">
      <OrbitCards />
    </div>
  )
}

export function CommandCenterDemo() {
  return (
    <div className="demo-center">
      <CommandCenter />
    </div>
  )
}

export function RelationshipMapperDemo() {
  return (
    <div className="demo-center">
      <RelationshipMapper />
    </div>
  )
}

export function TimeMachineDemo() {
  return (
    <div className="demo-center">
      <TimeMachine />
    </div>
  )
}

export function UploadCommandCenterDemo() {
  return (
    <div className="demo-center">
      <UploadCommandCenter />
    </div>
  )
}

export function LivePresenceCanvasDemo() {
  return (
    <div className="demo-center">
      <LivePresenceCanvas />
    </div>
  )
}

export function AgentExecutionTimelineDemo() {
  return (
    <div className="demo-center">
      <AgentExecutionTimeline />
    </div>
  )
}

/** slug → demo. One entry per catalogue entry. */
export const DEMOS: Record<string, React.ComponentType> = {
  "tool-call": ToolCallDemo,
  "reasoning-stream": ReasoningDemo,
  "citation": CitationDemo,
  "agent-timeline": TimelineDemo,
  "diff-proposal": DiffDemo,
  "token-meter": MeterDemo,
  "otp-input": OtpDemo,
  "submit-morph": SubmitDemo,
  "undo-toast": UndoDemo,
  "hold-to-delete": HoldDemo,
  "password-strength": PasswordDemo,
  "copy-button": CopyDemo,
  "swipe-to-delete": SwipeDemo,
  "spinner": SpinnerDemo,
  "tooltip": TooltipDemo,
  "approval-gate": ApprovalGateDemo,
  "audit-trail": AuditTrailDemo,
  "policy-violation": PolicyViolationDemo,
  "pii-redaction": PiiRedactionDemo,
  "tool-permission": ToolPermissionDemo,
  "liquid-tooltip": LiquidTooltipDemo,
  "sliding-tabs": SlidingTabsDemo,
  "sidebar-toggle": SidebarToggleDemo,
  "number-ticker": NumberTickerDemo,
  "text-animations": TextAnimationsDemo,
  "spotlight-card": SpotlightCardDemo,
  "border-beam": BorderBeamDemo,
  "marquee": MarqueeDemo,
  "dock": DockDemo,
  "animated-button": AnimatedButtonDemo,
  "bento-grid": BentoGridDemo,
  "testimonial-wall": TestimonialWallDemo,
  "feature-comparison": FeatureComparisonDemo,
  "footer-blocks": FooterBlocksDemo,
  "prompt-version-history": PromptVersionHistoryDemo,
  "data-grid": DataGridDemo,
  "button": ButtonDemo,
  "date-range-picker": DateRangePickerDemo,
  "tree-view": TreeViewDemo,
  "combobox": ComboboxDemo,
  "command-palette": CommandPaletteDemo,
  "file-upload-dropzone": FileUploadDropzoneDemo,
  "form-wizard": FormWizardDemo,
  "pricing-table": PricingTableDemo,
  "hero-sections": HeroSectionsDemo,
  "cost-usage-dashboard": CostUsageDashboardDemo,
  "quota-rate-limit": QuotaRateLimitDemo,
  "retry-backoff-banner": RetryBackoffBannerDemo,
  "chat-autoscroll": ChatAutoscrollDemo,
  "slash-command": SlashCommandDemo,
  "session-handoff": SessionHandoffDemo,
  "confidence-indicator": ConfidenceIndicatorDemo,
  "streaming-file-drop": StreamingFileDropDemo,
  "model-comparison-split": ModelComparisonSplitDemo,
  "rag-source-inspector": RagSourceInspectorDemo,
  "faq-accordion": FaqAccordionDemo,
  "consent-cookie-manager": ConsentCookieManagerDemo,
  "conversation-branch-tree": ConversationBranchTreeDemo,
  "evaluation-scorecard": EvaluationScorecardDemo,
  "input-field": InputFieldDemo,
  "modal-dialog": ModalDialogDemo,
  "toast-stack": ToastStackDemo,
  "accordion": AccordionDemo,
  "dropdown-menu": DropdownMenuDemo,
  "switch-toggle": SwitchToggleDemo,
  "slider-range": SliderRangeDemo,
  "stepper-progress": StepperProgressDemo,
  "skeleton-loader": SkeletonLoaderDemo,
  "carousel": CarouselDemo,
  "avatar-group": AvatarGroupDemo,
  "badge-pill": BadgePillDemo,
  "pivot-table": PivotTableDemo,
  "gantt-scheduler": GanttSchedulerDemo,
  "rich-text-editor": RichTextEditorDemo,
  "org-chart": OrgChartDemo,
  "kanban-board": KanbanBoardDemo,
  "agent-run-replay": AgentRunReplayDemo,
  "latency-breakdown-waterfall": LatencyBreakdownWaterfallDemo,
  "sticky-card-stack": StickyCardStackDemo,
  "pinned-horizontal-scroll": PinnedHorizontalScrollDemo,
  "shared-element-transition": SharedElementTransitionDemo,
  "flip-list-reorder": FlipListReorderDemo,
  "live-value-pulse": LiveValuePulseDemo,
  "optimistic-update-flash": OptimisticUpdateFlashDemo,
  "animated-chart-draw-in": AnimatedChartDrawInDemo,
  "skeleton-to-content-morph": SkeletonToContentMorphDemo,
  "drag-to-reorder-list": DragToReorderListDemo,
  "interactive-grid-pattern": InteractiveGridPatternDemo,
  "magnifier-lens-card": MagnifierLensCardDemo,
  "code-comparison-slider": CodeComparisonSliderDemo,
  "morphing-action-bar": MorphingActionBarDemo,
  "scroll-driven-image-sequence": ScrollDrivenImageSequenceDemo,
  "multi-step-onboarding-spotlight": MultiStepOnboardingSpotlightDemo,
  "multi-modal-ai-prompt-composer": MultiModalAiPromptComposerDemo,
  "isometric-layered-mockup": IsometricLayeredMockupDemo,
  "bento-feature-showcase": BentoFeatureShowcaseDemo,
  "parallax-layers": ParallaxLayersDemo,
  "reveal-on-enter": RevealOnEnterDemo,
  "dotted-world-map": DottedWorldMapDemo,
  "text-highlighter": TextHighlighterDemo,
  "morphing-dialog": MorphingDialogDemo,
  "swipeable-card-deck": SwipeableCardDeckDemo,
  "interactive-hero-showcase": InteractiveHeroShowcaseDemo,
  "pro-pricing-matrix": ProPricingMatrixDemo,
  "route-transition-wrapper": RouteTransitionWrapperDemo,
  "scroll-velocity-skew": ScrollVelocitySkewDemo,
  "magnetic-cursor": MagneticCursorDemo,
  "image-trail": ImageTrailDemo,
  "gooey-hover": GooeyHoverDemo,
  "animated-globe": AnimatedGlobeDemo,
  "branch-tracker": BranchTrackerDemo,
  "serpentine-branch-timeline": SerpentineBranchTimelineDemo,
  "scroll-docking-header": ScrollDockingHeaderDemo,
  "angled-media-wall": AngledMediaWallDemo,
  "signal-callout": SignalCalloutDemo,
  "animated-node-beam": AnimatedNodeBeamDemo,
  "animated-terminal": AnimatedTerminalDemo,
  "holographic-flip-card": HolographicFlipCardDemo,
  "glyph-matrix-card": GlyphMatrixCardDemo,
  "voice-waveform": VoiceWaveformDemo,
  "stacked-notification-pile": StackedNotificationPileDemo,
  "resizable-split-panes": ResizableSplitPanesDemo,
  "confetti-burst": ConfettiBurstDemo,
  "scroll-text-reveal": ScrollTextRevealDemo,
  "milestone-beam-timeline": MilestoneBeamTimelineDemo,
  "aurora-beams": AuroraBeamsDemo,
  "sonar-radar-sweep": SonarRadarSweepDemo,
  "dynamic-island-pill": DynamicIslandPillDemo,
  "morph-view-drawer": MorphViewDrawerDemo,
  "folder-drawer": FolderDrawerDemo,
  "orbit-dial-list": OrbitDialListDemo,
  "rotary-scrubber": RotaryScrubberDemo,
  "proximity-index-rail": ProximityIndexRailDemo,
  "pixel-diffusion-reveal": PixelDiffusionRevealDemo,
  "gravity-tag-pile": GravityTagPileDemo,
  "renewal-ledger-calendar": RenewalLedgerCalendarDemo,
  "waitlist-envelope": WaitlistEnvelopeDemo,
  "step-story-player": StepStoryPlayerDemo,
  "reaction-tapback": ReactionTapbackDemo,
  "presence-cursors": PresenceCursorsDemo,
  "spring-bottom-sheet": SpringBottomSheetDemo,
  "route-loading-bar": RouteLoadingBarDemo,
  "zoom-pan-canvas": ZoomPanCanvasDemo,
  "drag-select-box": DragSelectBoxDemo,
  "pull-to-refresh": PullToRefreshDemo,
  "activity-heatmap": ActivityHeatmapDemo,
  "animated-sparkline": AnimatedSparklineDemo,
  "segmented-progress-ring": SegmentedProgressRingDemo,
  "split-flap-board": SplitFlapBoardDemo,
  "variable-weight-text": VariableWeightTextDemo,
  "masonry-reflow": MasonryReflowDemo,
  "scrollytelling-figure": ScrollytellingFigureDemo,
  "inertia-scroll-container": InertiaScrollContainerDemo,
  "progressive-image-blur-up": ProgressiveImageBlurUpDemo,
  "rubber-band-overscroll": RubberBandOverscrollDemo,
  "scroll-progress-rail": ScrollProgressRailDemo,
  "scroll-snap-chapter": ScrollSnapChapterDemo,
  "animated-gauge": AnimatedGaugeDemo,
  "film-grain-overlay": FilmGrainOverlayDemo,
  "particle-constellation": ParticleConstellationDemo,
  "text-distortion-studio": TextDistortionStudioDemo,
  "reality-reveal": RealityRevealDemo,
  "infinite-tunnel": InfiniteTunnelDemo,
  "liquid-magnet": LiquidMagnetDemo,
  "json-playground": JsonPlaygroundDemo,
  "api-response-explorer": ApiResponseExplorerDemo,
  "code-review-lens": CodeReviewLensDemo,
  "action-history": ActionHistoryDemo,
  "workflow-builder": WorkflowBuilderDemo,
  "memory-graph": MemoryGraphDemo,
  "orbit-cards": OrbitCardsDemo,
  "command-center": CommandCenterDemo,
  "relationship-mapper": RelationshipMapperDemo,
  "time-machine": TimeMachineDemo,
  "upload-command-center": UploadCommandCenterDemo,
  "live-presence-canvas": LivePresenceCanvasDemo,
  "agent-execution-timeline": AgentExecutionTimelineDemo,
}
