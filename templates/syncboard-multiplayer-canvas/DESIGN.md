# SyncBoard Multiplayer Canvas (`syncboard-multiplayer-canvas`)

- **Reference shape:** Linear's board and Figma's collaboration surface. No shadcn.io Pro equivalent — their Pro tier is marketing pages only.
- **Visual System:** Cool violet-black — `#0b0b0f` canvas, `#121218` / `#17171f` surfaces, `rgba(236, 236, 242, 0.1)` hairlines, `#ececf2` ink, **`#f0509a`** magenta accent, with per-collaborator colours carried in the data rather than the theme. `--accent` is re-scoped on the root.
- **Category:** Collaboration & Project Board
- **Status:** Production Ready. Source of truth is `site/components/templates/syncboard-multiplayer-canvas.{tsx,css}`; published to the registry as `syncboard-multiplayer-canvas`.
- **Typography:** Sans for titles and prose; monospace for the room status, counts and block labels. No display type — this is a tool.

## Shell

Two rows — room bar, body — with the body a flex pair of a tabbed stage and a 330px room rail.

1. **Room bar (`AvatarGroup`):** six members with presence states, four visible plus an overflow count, beside a live room indicator with a pulsing dot.
2. **Canvas (`DragSelectBox` + `LivePresenceCanvas`):** eight shared blocks with marquee multi-select, over a presence map showing which collaborator is holding which block and who has gone idle.
3. **Board (`KanbanBoard` + `FilterBuilder`):** four columns with WIP limits on two of them, seven cards across two swimlanes, and a typed filter builder living in the tab strip rather than above the board — operators follow the field type, so Points offers comparators and Swimlane offers its enum.
4. **Brief (`FloatingToolbarEditor` + `ReactionTapback`):** the document the board is about, with a formatting bar that finds the selection, and a tapback row beneath.
5. **Room rail (`PresenceCursors` + `OptimisticUpdateFlash`):** live cursors over the file being edited, and four room settings that commit optimistically. The public-link toggle is wired to a server that refuses it, so the rollback path is visible rather than theoretical.
6. **`UndoToast`:** floating, six-second countdown, fired by the Delete block action.

## Motion

The rail animates on a width spring under `AnimatePresence`; the room dot pulses on a 2.2s cycle. Everything else is the components' own motion. The rail animation falls back to a 0.1s fade and the pulse stops entirely under `prefers-reduced-motion`.

## Two layout problems worth recording

- **An `auto` grid track sizes to max-content.** With the body as `grid-template-columns: minmax(0, 1fr) auto`, the rail track took 922px of a 1262px body — sized by the settings list's max-content width — leaving the main column 340px. `minmax(0, auto)` did not fix it, and a `max-width` on the rail did not either, because neither reduces the track's max-content contribution. The body is now flex, where the rail's animated width governs directly and the main column takes what is left. Anything animating a sibling's width inside a grid will hit this.
- **Flex needs `min-width: 0` to shrink.** The main column carries it so the kanban and the editor can scroll internally rather than forcing the body wider.

## Component built for this template

**`floating-toolbar-editor`** did not exist and was built here. A textarea exposes no rectangle for its selection, so the text is mirrored into a hidden twin with identical font, padding, leading and wrapping, a marker span is wrapped around the selected range, and that span is measured. Actions wrap *and* unwrap, so Bold twice returns the text to where it started, and blur is delayed 140ms so a toolbar click lands before the bar disappears.
