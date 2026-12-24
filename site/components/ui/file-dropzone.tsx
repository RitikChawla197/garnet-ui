"use client"

import * as React from "react"
import "./file-dropzone.css"

export interface DropFile {
  id: string
  file: File
  /** Set when the file was rejected; the entry is kept so the user is told why. */
  error?: string
  previewUrl?: string
}

export interface FileDropzoneProps {
  /** Same syntax as the input attribute: ".png,.jpg,image/*" */
  accept?: string
  /** Bytes. */
  maxSize?: number
  maxFiles?: number
  multiple?: boolean
  label?: string
  hint?: string
  onChange?: (files: File[]) => void
  className?: string
}

const bytes = (n: number) => {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

/**
 * The accept attribute filters the file PICKER and nothing else. A file
 * dropped onto the zone never went through the picker, so without this the
 * same rule the dialog enforced is silently not enforced on drop.
 */
function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token)
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1))
      return type === token
    })
}

export function FileDropzone({
  accept,
  maxSize,
  maxFiles = 10,
  multiple = true,
  label = "Drop files here",
  hint,
  onChange,
  className,
}: FileDropzoneProps) {
  const [files, setFiles] = React.useState<DropFile[]>([])
  const [active, setActive] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  /* Scoped, or a second dropzone on the page steals the first one's label
     and clicking either opens the wrong picker. */
  const inputId = `rg-fd-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`

  /* dragenter and dragleave both fire as the pointer crosses any CHILD
     element, so a boolean flag flickers the highlight on and off the whole
     time the pointer is inside. Counting enters against leaves is the only
     thing that actually tracks "is the pointer within the zone". */
  const depth = React.useRef(0)

  /* Object URLs are held until revoked. Without this the previews leak for
     as long as the page is open. */
  const urls = React.useRef<string[]>([])
  React.useEffect(
    () => () => {
      urls.current.forEach((u) => URL.revokeObjectURL(u))
      urls.current = []
    },
    [],
  )

  const accepted = React.useCallback(
    (list: DropFile[]) => list.filter((f) => !f.error).map((f) => f.file),
    [],
  )

  const add = React.useCallback(
    (incoming: FileList | File[]) => {
      const arr = Array.from(incoming)
      setFiles((prev) => {
        const room = multiple ? maxFiles - prev.length : 1
        const base = multiple ? prev : []
        const next: DropFile[] = [...base]

        for (const file of arr) {
          if (next.length - base.length >= Math.max(0, room)) break
          let error: string | undefined
          /* A dropped folder arrives as a File with an empty type and a
             size of zero, and fails on read. Naming it is kinder than
             letting the upload fail later. */
          if (file.size === 0 && file.type === "") error = "Folders cannot be uploaded"
          else if (!matchesAccept(file, accept)) error = "Wrong file type"
          else if (maxSize && file.size > maxSize) error = `Larger than ${bytes(maxSize)}`

          let previewUrl: string | undefined
          if (!error && file.type.startsWith("image/")) {
            previewUrl = URL.createObjectURL(file)
            urls.current.push(previewUrl)
          }
          next.push({
            id: `${file.name}-${file.size}-${file.lastModified}-${next.length}`,
            file,
            error,
            previewUrl,
          })
        }
        onChange?.(accepted(next))
        return next
      })
    },
    [accept, maxSize, maxFiles, multiple, onChange, accepted],
  )

  const remove = (id: string) => {
    setFiles((prev) => {
      const gone = prev.find((f) => f.id === id)
      if (gone?.previewUrl) {
        URL.revokeObjectURL(gone.previewUrl)
        urls.current = urls.current.filter((u) => u !== gone.previewUrl)
      }
      const next = prev.filter((f) => f.id !== id)
      onChange?.(accepted(next))
      return next
    })
  }

  const okCount = files.filter((f) => !f.error).length
  const full = multiple ? okCount >= maxFiles : okCount >= 1

  return (
    <div className={["rg-fd", className].filter(Boolean).join(" ")}>
      <div
        className="rg-fd__zone"
        data-active={active || undefined}
        data-full={full || undefined}
        onDragEnter={(e) => {
          e.preventDefault()
          depth.current += 1
          setActive(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          depth.current -= 1
          if (depth.current <= 0) {
            depth.current = 0
            setActive(false)
          }
        }}
        /* Without preventDefault on dragover the browser treats the drop as
           a navigation and replaces the page with the file. */
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          depth.current = 0
          setActive(false)
          if (e.dataTransfer?.files?.length) add(e.dataTransfer.files)
        }}
      >
        {/* A real input with a real label, not a div with a click handler.
            This is what makes the control reachable by keyboard, operable
            with a screen reader, and able to open the picker at all. */}
        <input
          ref={inputRef}
          id={inputId}
          className="rg-fd__input"
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={full}
          onChange={(e) => {
            if (e.target.files?.length) add(e.target.files)
            /* Reset, or picking the same file twice in a row fires no
               change event the second time. */
            e.target.value = ""
          }}
        />
        <label htmlFor={inputId} className="rg-fd__label">
          <span className="rg-fd__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 16V4m0 0L8 8m4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 15v3a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-3" strokeLinecap="round" />
            </svg>
          </span>
          <strong>{full ? "Limit reached" : label}</strong>
          <span className="rg-fd__hint">
            {hint ?? (
              <>
                {accept ? `${accept} ` : ""}
                {maxSize ? `up to ${bytes(maxSize)} ` : ""}
                {multiple ? `, ${maxFiles} files max` : ""}
              </>
            )}
          </span>
        </label>
      </div>

      {files.length > 0 ? (
        <ul className="rg-fd__list">
          {files.map((f) => (
            <li key={f.id} data-error={f.error ? "" : undefined}>
              {f.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.previewUrl} alt="" className="rg-fd__thumb" />
              ) : (
                <span className="rg-fd__thumb rg-fd__thumb--blank" aria-hidden="true" />
              )}
              <span className="rg-fd__meta">
                <b>{f.file.name}</b>
                <i>{f.error ?? bytes(f.file.size)}</i>
              </span>
              <button type="button" onClick={() => remove(f.id)} aria-label={`Remove ${f.file.name}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="rg-sr" aria-live="polite">
        {okCount} {okCount === 1 ? "file" : "files"} ready
        {files.length - okCount > 0 ? `, ${files.length - okCount} rejected` : ""}
      </p>
    </div>
  )
}
