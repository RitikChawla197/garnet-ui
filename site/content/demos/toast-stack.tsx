"use client"

import * as React from "react"
import { ToastStack, type ToastItem } from "@/components/ui/toast-stack"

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

export default ToastStackDemo
