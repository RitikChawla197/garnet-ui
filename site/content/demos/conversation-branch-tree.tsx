"use client"

import { ConversationBranchTree } from "@/components/ui/conversation-branch-tree"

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

export default ConversationBranchTreeDemo
