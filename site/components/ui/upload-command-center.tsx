"use client"

import * as React from "react"
import "./upload-command-center.css"
import { motion, useReducedMotion } from "motion/react"

export type QueueUploadState = "uploading" | "paused" | "error" | "done"

export interface QueuedUploadItem {
  id: string
  name: string
  size: string
  progress: number
  state: QueueUploadState
}

export interface UploadCommandCenterProps {
  initialQueue?: QueuedUploadItem[]
  className?: string
}

const DEFAULT_QUEUE: QueuedUploadItem[] = [
  { id: "u1", name: "model-weights.bin", size: "18.4 MB", progress: 74, state: "uploading" },
  { id: "u2", name: "schema-spec.json", size: "42 KB", progress: 100, state: "done" },
  { id: "u3", name: "eval-corpus.csv", size: "3.1 MB", progress: 38, state: "error" },
]

/**
 * Upload Command Center — Multi-file upload queue with aggregate progress,
 * per-file Pause/Resume/Retry controls, queue priority promotion, and drop state.
 */
export function UploadCommandCenter({
  initialQueue = DEFAULT_QUEUE,
  className = "",
}: UploadCommandCenterProps) {
  const reduced = Boolean(useReducedMotion())
  const [queue, setQueue] = React.useState<QueuedUploadItem[]>(initialQueue)
  const [dragOver, setDragOver] = React.useState(false)

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setQueue((prev) =>
        prev.map((item) => {
          if (item.state !== "uploading") return item
          const next = Math.min(100, item.progress + 9)
          return {
            ...item,
            progress: next,
            state: next >= 100 ? "done" : "uploading",
          }
        })
      )
    }, 850)
    return () => window.clearInterval(id)
  }, [])

  const totalPct =
    queue.length === 0
      ? 0
      : Math.round(queue.reduce((acc, q) => acc + q.progress, 0) / queue.length)

  const toggleItem = (id: string) => {
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        if (item.state === "uploading") return { ...item, state: "paused" }
        if (item.state === "paused" || item.state === "error") {
          return { ...item, state: "uploading" }
        }
        return item
      })
    )
  }

  const moveTop = (idx: number) => {
    if (idx <= 0) return
    setQueue((prev) => {
      const next = [...prev]
      const [picked] = next.splice(idx, 1)
      next.unshift(picked)
      return next
    })
  }

  const addMockFile = (label?: string) => {
    const name = label || `chunk-${(queue.length + 1).toString().padStart(2, "0")}.parquet`
    setQueue((prev) => [
      { id: `u-${Date.now()}`, name, size: "1.8 MB", progress: 12, state: "uploading" },
      ...prev.slice(0, 3),
    ])
  }

  return (
    <div
      className={`rg-ucc ${className}`.trim()}
      data-drop={dragOver ? "on" : undefined}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const fileName = e.dataTransfer?.files?.[0]?.name
        addMockFile(fileName)
      }}
    >
      <div className="rg-ucc__head">
        <span className="rg-ucc__agg">Batch {totalPct}% · {queue.length} files</span>
        <button type="button" className="rg-ucc__add" onClick={() => addMockFile()}>
          + Enqueue
        </button>
      </div>

      <div className="rg-ucc__agg-track" aria-hidden="true">
        <motion.div
          className="rg-ucc__agg-fill"
          animate={{ width: `${totalPct}%` }}
          transition={{ duration: reduced ? 0 : 0.25 }}
        />
      </div>

      <div className="rg-ucc__list">
        {queue.map((item, i) => (
          <div key={item.id} className="rg-ucc__row" data-state={item.state}>
            <div className="rg-ucc__top">
              <span className="rg-ucc__name">{item.name}</span>
              <span className="rg-ucc__size">{item.size}</span>
              <div className="rg-ucc__acts">
                {i > 0 ? (
                  <button
                    type="button"
                    aria-label={`Move ${item.name} to top`}
                    onClick={() => moveTop(i)}
                  >
                    ↑
                  </button>
                ) : null}
                {item.state !== "done" ? (
                  <button type="button" onClick={() => toggleItem(item.id)}>
                    {item.state === "uploading" ? "Pause" : item.state === "error" ? "Retry" : "Resume"}
                  </button>
                ) : (
                  <span className="rg-ucc__ok">Done</span>
                )}
              </div>
            </div>
            <div className="rg-ucc__bar">
              <span
                className="rg-ucc__bar-fill"
                data-state={item.state}
                style={{ width: `${item.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UploadCommandCenter
