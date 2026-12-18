"use client"

import { KanbanBoard } from "@/components/ui/kanban-board"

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

export default KanbanBoardDemo
