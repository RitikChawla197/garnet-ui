"use client"

import * as React from "react"
import "./syncboard-multiplayer-canvas.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AvatarGroup, type AvatarMember } from "@/components/ui/avatar-group"
import { PresenceCursors, type PresenceUser } from "@/components/ui/presence-cursors"
import { LivePresenceCanvas, type PresenceCollaborator } from "@/components/ui/live-presence-canvas"
import { DragSelectBox, type SelectItem } from "@/components/ui/drag-select-box"
import { KanbanBoard, type KanbanColumnDef, type KanbanCardItem } from "@/components/ui/kanban-board"
import { FilterBuilder, type Filter, type FilterField } from "@/components/ui/filter-query-builder"
import { FloatingToolbarEditor } from "@/components/ui/floating-toolbar-editor"
import { ReactionTapback } from "@/components/ui/reaction-tapback"
import { OptimisticUpdateFlash, type OptimisticItem } from "@/components/ui/optimistic-update-flash"
import { UndoToast } from "@/components/ui/undo-toast"

/* --------------------------------------------------------------------- data */

const MEMBERS: AvatarMember[] = [
  { id: "m1", name: "Ada Okafor", role: "Design", initials: "AO", color: "#f0509a", presence: "online" },
  { id: "m2", name: "Tomas Reiner", role: "Engineering", initials: "TR", color: "#5cc8e8", presence: "online" },
  { id: "m3", name: "Lin Wei", role: "Research", initials: "LW", color: "#3dd68c", presence: "busy" },
  { id: "m4", name: "Sana Rahimi", role: "Product", initials: "SR", color: "#f5a524", presence: "online" },
  { id: "m5", name: "Jonas Vik", role: "Engineering", initials: "JV", color: "#a78bfa", presence: "away" },
  { id: "m6", name: "Priya Nair", role: "Design", initials: "PN", color: "#f07c9e", presence: "offline" },
]

const CURSOR_USERS: PresenceUser[] = [
  { id: "c1", name: "Ada", color: "#f0509a", status: "editing the brief" },
  { id: "c2", name: "Tomas", color: "#5cc8e8", status: "in the canvas" },
  { id: "c3", name: "Sana", color: "#f5a524", status: "reading" },
]

const COLLABORATORS: PresenceCollaborator[] = [
  { id: "p1", name: "Ada", state: "editing", color: "#f0509a", selectedBlock: "Problem statement" },
  { id: "p2", name: "Tomas", state: "editing", color: "#5cc8e8", selectedBlock: "Rollout plan" },
  { id: "p3", name: "Sana", state: "idle", color: "#f5a524", selectedBlock: "Success metrics" },
]

const BLOCKS: SelectItem[] = [
  { id: "b1", label: "Problem statement" },
  { id: "b2", label: "Prior art" },
  { id: "b3", label: "Proposed shape" },
  { id: "b4", label: "Rollout plan" },
  { id: "b5", label: "Success metrics" },
  { id: "b6", label: "Open questions" },
  { id: "b7", label: "Risks" },
  { id: "b8", label: "Appendix" },
]

const COLUMNS: KanbanColumnDef[] = [
  { id: "k1", title: "Triage" },
  { id: "k2", title: "In progress", wipLimit: 3 },
  { id: "k3", title: "Review", wipLimit: 2 },
  { id: "k4", title: "Done" },
]

const CARDS: KanbanCardItem[] = [
  { id: "t1", columnId: "k1", swimlane: "Canvas", title: "Block drag handles", points: 3 },
  { id: "t2", columnId: "k1", swimlane: "Canvas", title: "Multi-select marquee", points: 5 },
  { id: "t3", columnId: "k2", swimlane: "Canvas", title: "Cursor interpolation", points: 5 },
  { id: "t4", columnId: "k2", swimlane: "Sync", title: "Conflict resolution", points: 8 },
  { id: "t5", columnId: "k3", swimlane: "Sync", title: "Offline queue replay", points: 5 },
  { id: "t6", columnId: "k4", swimlane: "Canvas", title: "Presence avatars", points: 2 },
  { id: "t7", columnId: "k4", swimlane: "Sync", title: "Room membership", points: 3 },
]

const FILTER_FIELDS: FilterField[] = [
  { id: "lane", label: "Swimlane", type: "enum", options: ["Canvas", "Sync"] },
  { id: "column", label: "Column", type: "enum", options: ["Triage", "In progress", "Review", "Done"] },
  { id: "points", label: "Points", type: "number" },
  { id: "title", label: "Title", type: "string" },
  { id: "blocked", label: "Blocked", type: "boolean" },
]

const SETTINGS: OptimisticItem[] = [
  { id: "s1", title: "Live cursors", detail: "Broadcast pointer position to the room", enabled: true },
  { id: "s2", title: "Follow mode", detail: "Viewport follows whoever you are following", enabled: false },
  { id: "s3", title: "Comment notifications", detail: "Email when someone replies to you", enabled: true },
  { id: "s4", title: "Public read link", detail: "Anyone with the link can view this board", enabled: false },
]

const BRIEF = `## Problem statement

Teams keep two tools open: one for the board and one for the document that
explains it. The board loses the reasoning, the document loses the state.

Select any sentence here and the formatting bar finds it.`

type Panel = "canvas" | "board" | "brief"

/* ----------------------------------------------------------------- template */

export function SyncboardMultiplayerCanvasTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [panel, setPanel] = React.useState<Panel>("canvas")
  const [filters, setFilters] = React.useState<Filter[]>([
    { id: "seed", field: "lane", operator: "is", value: "Canvas" },
  ])
  const [brief, setBrief] = React.useState(BRIEF)
  const [undoOpen, setUndoOpen] = React.useState(false)
  const [railOpen, setRailOpen] = React.useState(true)

  return (
    <div className="gt-syn" data-theme="dark">
      <h1 className="gt-syn__sr-title">SyncBoard — multiplayer canvas</h1>
      {/* ------------------------------------------------------------ top */}
      <header className="gt-syn__top">
        <div className="gt-syn__top-left">
          <button
            type="button"
            className="gt-syn__icon"
            aria-label={railOpen ? "Hide room panel" : "Show room panel"}
            aria-expanded={railOpen}
            onClick={() => setRailOpen((v) => !v)}
          >
            <span className="gt-syn__icon-bars" aria-hidden />
          </button>
          <span className="gt-syn__brand">
            <span className="gt-syn__brand-mark" aria-hidden />
            SyncBoard
          </span>
          <span className="gt-syn__room">
            <span className="gt-syn__room-dot" aria-hidden />
            Canvas sync · live
          </span>
        </div>

        <div className="gt-syn__top-right">
          <AvatarGroup members={MEMBERS} maxVisible={4} />
          <button
            type="button"
            className="gt-syn__btn"
            onClick={() => setUndoOpen(true)}
          >
            Delete block
          </button>
          <button type="button" className="gt-syn__btn gt-syn__btn--primary">Share</button>
        </div>
      </header>

      {/* ----------------------------------------------------------- body */}
      <div className="gt-syn__body">
        <main className="gt-syn__main">
          <div className="gt-syn__tabs" role="tablist" aria-label="Board view">
            {(
              [
                ["canvas", "Canvas"],
                ["board", "Board"],
                ["brief", "Brief"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={panel === id}
                className="gt-syn__tab"
                data-on={panel === id ? "true" : "false"}
                onClick={() => setPanel(id)}
              >
                {label}
              </button>
            ))}
            <span className="gt-syn__tabs-spacer" />
            {panel === "board" && (
              <span className="gt-syn__filters">
                <FilterBuilder fields={FILTER_FIELDS} value={filters} onChange={setFilters} />
              </span>
            )}
          </div>

          <div className="gt-syn__stage">
            {panel === "canvas" && (
              <div className="gt-syn__stack">
                <div className="gt-syn__panel gt-syn__panel--canvas">
                  <div className="gt-syn__panel-head">
                    <span>Shared blocks</span>
                    <span className="gt-syn__count">drag to marquee-select</span>
                  </div>
                  <DragSelectBox items={BLOCKS} />
                </div>
                <div className="gt-syn__panel">
                  <div className="gt-syn__panel-head">
                    <span>Who has what</span>
                    <span className="gt-syn__count">3 editing</span>
                  </div>
                  <LivePresenceCanvas collaborators={COLLABORATORS} />
                </div>
              </div>
            )}

            {panel === "board" && (
              <div className="gt-syn__stack">
                <KanbanBoard columns={COLUMNS} cards={CARDS} />
              </div>
            )}

            {panel === "brief" && (
              <div className="gt-syn__stack gt-syn__stack--brief">
                <FloatingToolbarEditor value={brief} onChange={setBrief} rows={12} />
                <div className="gt-syn__panel">
                  <div className="gt-syn__panel-head">
                    <span>Reactions</span>
                    <span className="gt-syn__count">press and hold</span>
                  </div>
                  <ReactionTapback />
                </div>
              </div>
            )}
          </div>
        </main>

        <AnimatePresence initial={false}>
          {railOpen && (
            <motion.aside
              className="gt-syn__rail"
              initial={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { width: 330, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              <div className="gt-syn__rail-in">
                <div className="gt-syn__panel-head">
                  <span>In this room</span>
                  <span className="gt-syn__count">6</span>
                </div>
                <div className="gt-syn__rail-body">
                  <PresenceCursors users={CURSOR_USERS} />
                  <div className="gt-syn__panel">
                    <div className="gt-syn__panel-head">
                      <span>Room settings</span>
                      <span className="gt-syn__count">optimistic</span>
                    </div>
                    <OptimisticUpdateFlash
                      items={SETTINGS}
                      onCommit={async (id) => {
                        await new Promise((r) => setTimeout(r, 520))
                        // the public link is the one that fails, to show rollback
                        if (id === "s4") throw new Error("Workspace policy blocks public links")
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      <UndoToast
        open={undoOpen}
        message="Deleted “Open questions”"
        actionLabel="Undo"
        duration={6000}
        floating
        onUndo={() => setUndoOpen(false)}
        onTimeout={() => setUndoOpen(false)}
      />
    </div>
  )
}

export default SyncboardMultiplayerCanvasTemplate
