import type { Metadata } from "next"

import { SyncboardMultiplayerCanvasTemplate } from "@/components/templates/syncboard-multiplayer-canvas"

export const metadata: Metadata = {
  title: "SyncBoard — Multiplayer Canvas — Garnet UI",
  description:
    "Collaborative canvas and project board composed from Garnet components: presence avatars and cursors, marquee block selection, kanban with filters, a selection formatting bar and optimistic room settings.",
}

export default function SyncboardMultiplayerCanvasPage() {
  return <SyncboardMultiplayerCanvasTemplate />
}
