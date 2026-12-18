"use client"

import { TreeView, type TreeNode } from "@/components/ui/tree-view"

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

export default TreeViewDemo
