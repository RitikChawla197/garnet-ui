"use client"

import * as React from "react"
import "./file-upload-dropzone.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type UploadFileStatus = "uploading" | "done" | "error"

export interface UploadFileItem {
  id: string
  name: string
  size: number
  progress: number
  status: UploadFileStatus
  error?: string
}

export interface FileUploadDropzoneProps {
  /** Accepted file extensions or MIME prefixes (e.g. [".png", ".pdf", "image/*"]). */
  accept?: string[]
  /** Maximum file size in bytes. Defaults to 5 MB. */
  maxSizeBytes?: number
  /** Pre-populated file queue rows (optional). */
  initialFiles?: UploadFileItem[]
  /** Optional async uploader overriding the built-in simulated progress runner. */
  onUpload?: (file: File, onProgress: (pct: number) => void) => Promise<void>
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function matchesAccept(name: string, type: string, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true
  const lower = name.toLowerCase()
  return accept.some((rule) => {
    const r = rule.trim().toLowerCase()
    if (r.startsWith(".")) return lower.endsWith(r)
    if (r.endsWith("/*")) return type.toLowerCase().startsWith(r.slice(0, -1))
    return type.toLowerCase() === r
  })
}

export function FileUploadDropzone({
  accept = [".png", ".jpg", ".pdf", ".json"],
  maxSizeBytes = 5 * 1024 * 1024,
  initialFiles = [],
  onUpload,
  className = "",
}: FileUploadDropzoneProps) {
  const reduce = useReducedMotion()
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const fileMapRef = React.useRef<Map<string, File>>(new Map())
  const seqRef = React.useRef(0)

  const [dragging, setDragging] = React.useState(false)
  const [files, setFiles] = React.useState<UploadFileItem[]>(initialFiles)
  const [zoneError, setZoneError] = React.useState<string | null>(null)

  const runSimulated = (id: string, failOnce: boolean) => {
    let pct = 12
    const timer = window.setInterval(() => {
      pct += 24
      if (failOnce && pct >= 58) {
        window.clearInterval(timer)
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, progress: 52, status: "error", error: "Network interrupted" } : f,
          ),
        )
        return
      }
      if (pct >= 100) {
        window.clearInterval(timer)
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: 100, status: "done", error: undefined } : f)),
        )
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: pct, status: "uploading", error: undefined } : f)),
        )
      }
    }, 180)
  }

  const startUpload = async (id: string, rawFile?: File, failOnce = false) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, progress: 8, status: "uploading", error: undefined } : f)),
    )
    if (onUpload && rawFile) {
      try {
        await onUpload(rawFile, (pct) => {
          setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, progress: Math.min(100, pct) } : f)))
        })
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: 100, status: "done", error: undefined } : f)),
        )
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id
              ? { ...f, status: "error", error: err instanceof Error ? err.message : "Upload failed" }
              : f,
          ),
        )
      }
      return
    }
    runSimulated(id, failOnce)
  }

  const ingest = (incoming: FileList | File[]) => {
    setZoneError(null)
    const list = Array.from(incoming)
    for (const file of list) {
      if (!matchesAccept(file.name, file.type, accept)) {
        setZoneError(`Unsupported type: ${file.name} (allowed: ${accept.join(", ")})`)
        continue
      }
      if (file.size > maxSizeBytes) {
        setZoneError(`${file.name} exceeds ${formatBytes(maxSizeBytes)} limit`)
        continue
      }
      const id = `up-${++seqRef.current}`
      fileMapRef.current.set(id, file)
      setFiles((prev) => [{ id, name: file.name, size: file.size, progress: 8, status: "uploading" }, ...prev.slice(0, 3)])
      startUpload(id, file)
    }
  }

  const addDemoSample = (simulateError = false) => {
    setZoneError(null)
    const id = `demo-${++seqRef.current}`
    const name = simulateError ? "trace-dump.json" : "garnet-spec.pdf"
    const size = simulateError ? 342_000 : 184_200
    setFiles((prev) => [{ id, name, size, progress: 10, status: "uploading" }, ...prev.slice(0, 2)])
    startUpload(id, undefined, simulateError)
  }

  const retryFile = (id: string) => {
    const raw = fileMapRef.current.get(id)
    startUpload(id, raw, false)
  }

  const removeFile = (id: string) => {
    fileMapRef.current.delete(id)
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  return (
    <div className={`rg-fup ${className}`}>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept.join(",")}
        className="rg-fup__hidden"
        onChange={(e) => {
          if (e.target.files) ingest(e.target.files)
          e.currentTarget.value = ""
        }}
      />

      <motion.div
        className="rg-fup__zone"
        data-drag={dragging ? "on" : undefined}
        data-err={zoneError ? "on" : undefined}
        role="button"
        tabIndex={0}
        aria-label="Upload files by dropping or browsing"
        animate={zoneError && !reduce ? { x: [0, -5, 4, -2, 0] } : { x: 0 }}
        transition={zoneError ? { duration: 0.3 } : INSTANT}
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
          if (e.dataTransfer.files?.length) ingest(e.dataTransfer.files)
        }}
      >
        <div className="rg-fup__zone-main">
          <span className="rg-fup__ico" aria-hidden="true">↑</span>
          <div className="rg-fup__copy">
            <span className="rg-fup__title">{dragging ? "Release to upload" : "Drop files or click to browse"}</span>
            <span className="rg-fup__sub">{accept.join(" · ")} up to {formatBytes(maxSizeBytes)}</span>
          </div>
        </div>
        <div className="rg-fup__demo-btns" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="rg-fup__mini-btn" onClick={() => addDemoSample(false)}>
            + Sample
          </button>
          <button type="button" className="rg-fup__mini-btn" onClick={() => addDemoSample(true)}>
            Fail test
          </button>
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {zoneError && (
          <motion.div
            key="err"
            className="rg-fup__alert"
            initial={reduce ? false : { height: 0, opacity: 0, filter: "blur(3px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {zoneError}
          </motion.div>
        )}
      </AnimatePresence>

      {files.length > 0 && (
        <div className="rg-fup__queue">
          <AnimatePresence initial={false}>
            {files.map((item) => (
              <motion.div
                key={item.id}
                className="rg-fup__item"
                data-status={item.status}
                initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -8, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                <div className="rg-fup__row-top">
                  <span className="rg-fup__name">{item.name}</span>
                  <div className="rg-fup__row-right">
                    <span className="rg-fup__size">
                      {item.status === "error"
                        ? item.error ?? "Failed"
                        : item.status === "done"
                          ? formatBytes(item.size)
                          : `${item.progress}%`}
                    </span>
                    {item.status === "error" && (
                      <motion.button
                        type="button"
                        className="rg-fup__retry"
                        onClick={() => retryFile(item.id)}
                        whileTap={reduce ? undefined : { scale: 0.94 }}
                        transition={PRESS}
                      >
                        Retry
                      </motion.button>
                    )}
                    {item.status === "done" && (
                      <svg className="rg-fup__ok" viewBox="0 0 16 16" width="12" height="12" fill="none" aria-label="Uploaded">
                        <motion.path
                          d="M3.5 8.5 L6.7 11.4 L12.5 4.8"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduce ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={reduce ? INSTANT : { duration: 0.25, ease: EASE_OUT }}
                        />
                      </svg>
                    )}
                    <button
                      type="button"
                      className="rg-fup__rm"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeFile(item.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className="rg-fup__track">
                  <motion.span
                    className="rg-fup__bar"
                    data-status={item.status}
                    animate={{ width: `${item.progress}%` }}
                    transition={reduce ? INSTANT : { duration: 0.2, ease: EASE_OUT }}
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

export default FileUploadDropzone
