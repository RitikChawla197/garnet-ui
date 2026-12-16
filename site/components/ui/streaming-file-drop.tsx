"use client"

import * as React from "react"
import "./streaming-file-drop.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type FileAnalysisStage = "uploading" | "indexing" | "analyzing" | "ready"

export interface StreamingAttachment {
  id: string
  name: string
  stage: FileAnalysisStage
  detail: string
  tokens?: number
}

export interface StreamingFileDropProps {
  initialAttachments?: StreamingAttachment[]
  accept?: string[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

const STAGE_PROGRESS: Record<FileAnalysisStage, number> = {
  uploading: 28,
  indexing: 60,
  analyzing: 86,
  ready: 100,
}

export function StreamingFileDrop({
  initialAttachments = [],
  accept = [".pdf", ".md", ".csv", ".txt"],
  className = "",
}: StreamingFileDropProps) {
  const reduce = useReducedMotion()
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const seqRef = React.useRef(0)
  const [dragging, setDragging] = React.useState(false)
  const [items, setItems] = React.useState<StreamingAttachment[]>(initialAttachments)

  const streamAnalysis = (id: string) => {
    window.setTimeout(() => {
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, stage: "indexing", detail: "Chunking paragraphs…" } : it)),
      )
    }, 320)
    window.setTimeout(() => {
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, stage: "analyzing", detail: "Extracting entities & tables…" } : it)),
      )
    }, 760)
    window.setTimeout(() => {
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, stage: "ready", detail: "Indexed in context", tokens: 3420 }
            : it,
        ),
      )
    }, 1250)
  }

  const enqueueName = (name: string) => {
    const id = `sfd-${++seqRef.current}`
    setItems((prev) => [
      { id, name, stage: "uploading", detail: "Uploading bytes…" },
      ...prev.slice(0, 2),
    ])
    streamAnalysis(id)
  }

  return (
    <div className={`rg-sfd ${className}`}>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept.join(",")}
        className="rg-sfd__hidden"
        onChange={(e) => {
          if (e.target.files) {
            Array.from(e.target.files).forEach((f) => enqueueName(f.name))
          }
          e.currentTarget.value = ""
        }}
      />

      <div
        className="rg-sfd__drop"
        data-drag={dragging ? "on" : undefined}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          Array.from(e.dataTransfer.files ?? []).forEach((f) => enqueueName(f.name))
        }}
      >
        <div className="rg-sfd__left">
          <span className="rg-sfd__title">{dragging ? "Drop to analyze" : "Attach docs for live analysis"}</span>
          <span className="rg-sfd__sub">{accept.join(" · ")}</span>
        </div>
        <button
          type="button"
          className="rg-sfd__attach"
          onClick={(e) => {
            e.stopPropagation()
            enqueueName(`q4-brief-${seqRef.current + 1}.pdf`)
          }}
        >
          + Attach sample
        </button>
      </div>

      {items.length > 0 && (
        <div className="rg-sfd__list">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                className="rg-sfd__item"
                data-stage={item.stage}
                initial={reduce ? false : { opacity: 0, y: 5, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -6, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <div className="rg-sfd__row">
                  <span className="rg-sfd__name">{item.name}</span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`${item.id}-${item.stage}`}
                      className="rg-sfd__badge"
                      data-stage={item.stage}
                      initial={reduce ? false : { y: 4, opacity: 0, filter: "blur(2px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={reduce ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(2px)" }}
                      transition={reduce ? INSTANT : SWAP}
                    >
                      {item.stage === "ready" && item.tokens
                        ? `Ready · ${item.tokens.toLocaleString()} tok`
                        : item.detail}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="rg-sfd__track">
                  <motion.span
                    className="rg-sfd__bar"
                    data-stage={item.stage}
                    animate={{ width: `${STAGE_PROGRESS[item.stage]}%` }}
                    transition={reduce ? INSTANT : { duration: 0.28, ease: EASE_OUT }}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

export default StreamingFileDrop
