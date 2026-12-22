"use client"

import * as React from "react"
import "./avatar-cropper.css"

export interface AvatarCropperProps {
  /** Edge length of the exported square, in px. */
  size?: number
  /** Diameter of the on-screen crop circle. */
  viewport?: number
  maxBytes?: number
  accept?: string
  onChange?: (result: { dataUrl: string; blob: Blob } | null) => void
  label?: string
  disabled?: boolean
  className?: string
}

export function AvatarCropper({
  size = 256,
  viewport = 180,
  maxBytes = 8 * 1024 * 1024,
  accept = "image/png,image/jpeg,image/webp",
  onChange,
  label = "Profile picture",
  disabled = false,
  className,
}: AvatarCropperProps) {
  const [src, setSrc] = React.useState<string | null>(null)
  const [img, setImg] = React.useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = React.useState(1)
  const [offset, setOffset] = React.useState({ x: 0, y: 0 })
  const [error, setError] = React.useState<string | null>(null)
  const [dragging, setDragging] = React.useState(false)

  const inputRef = React.useRef<HTMLInputElement>(null)
  const dragFrom = React.useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  // The drag flag is a ref, not state: a pointermove arriving in the same
  // tick as the pointerdown would otherwise read the pre-render value and
  // be dropped. State is kept only for the cursor.
  const dragRef = React.useRef(false)

  // Revoke on replace and on unmount: an object URL pins the whole decoded
  // image in memory until it is released.
  React.useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [src])

  /** Smallest zoom that still covers the circle — never show empty corners. */
  const minZoom = React.useMemo(() => {
    if (!img) return 1
    return Math.max(viewport / img.naturalWidth, viewport / img.naturalHeight)
  }, [img, viewport])

  const clampOffset = React.useCallback(
    (next: { x: number; y: number }, z: number) => {
      if (!img) return next
      const w = img.naturalWidth * z
      const h = img.naturalHeight * z
      const maxX = Math.max(0, (w - viewport) / 2)
      const maxY = Math.max(0, (h - viewport) / 2)
      return {
        x: Math.min(maxX, Math.max(-maxX, next.x)),
        y: Math.min(maxY, Math.max(-maxY, next.y)),
      }
    },
    [img, viewport],
  )

  function load(file: File) {
    setError(null)
    if (!file.type.startsWith("image/")) {
      setError("That is not an image.")
      return
    }
    if (file.size > maxBytes) {
      setError(`Keep it under ${Math.round(maxBytes / 1024 / 1024)} MB.`)
      return
    }
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      setImg(image)
      const z = Math.max(viewport / image.naturalWidth, viewport / image.naturalHeight)
      setZoom(z)
      setOffset({ x: 0, y: 0 })
      setSrc((old) => {
        if (old) URL.revokeObjectURL(old)
        return url
      })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      setError("That image could not be read.")
    }
    image.src = url
  }

  const render = React.useCallback(async () => {
    if (!img) return null
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext("2d")
    if (!ctx) return null

    // The on-screen circle maps to the export square, so what is framed is
    // exactly what comes out — scale the transform rather than re-deriving it.
    const k = size / viewport
    ctx.save()
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.translate(size / 2 + offset.x * k, size / 2 + offset.y * k)
    const w = img.naturalWidth * zoom * k
    const h = img.naturalHeight * zoom * k
    ctx.drawImage(img, -w / 2, -h / 2, w, h)
    ctx.restore()

    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"))
    if (!blob) return null
    return { dataUrl: canvas.toDataURL("image/png"), blob }
  }, [img, offset.x, offset.y, size, viewport, zoom])

  async function apply() {
    const out = await render()
    onChange?.(out)
  }

  function clear() {
    if (src) URL.revokeObjectURL(src)
    setSrc(null)
    setImg(null)
    setError(null)
    onChange?.(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!img) return
    const step = e.shiftKey ? 12 : 4
    if (e.key === "ArrowLeft") { e.preventDefault(); setOffset((o) => clampOffset({ ...o, x: o.x + step }, zoom)) }
    else if (e.key === "ArrowRight") { e.preventDefault(); setOffset((o) => clampOffset({ ...o, x: o.x - step }, zoom)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setOffset((o) => clampOffset({ ...o, y: o.y + step }, zoom)) }
    else if (e.key === "ArrowDown") { e.preventDefault(); setOffset((o) => clampOffset({ ...o, y: o.y - step }, zoom)) }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoom((z) => Math.min(minZoom * 5, z * 1.12)) }
    else if (e.key === "-") {
      e.preventDefault()
      setZoom((z) => {
        const next = Math.max(minZoom, z / 1.12)
        setOffset((o) => clampOffset(o, next))
        return next
      })
    }
  }

  return (
    <div className={["rg-av", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <span className="rg-av__label">{label}</span>

      {!img ? (
        <div
          className="rg-av__drop"
          style={{ width: viewport, height: viewport }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files?.[0]
            if (f) load(f)
          }}
        >
          <button type="button" className="rg-av__pick" disabled={disabled} onClick={() => inputRef.current?.click()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 16V5m0 0L8 9m4-4 4 4" />
              <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            <span>Drop an image or browse</span>
          </button>
        </div>
      ) : (
        <>
          <div
            className="rg-av__stage"
            style={{ width: viewport, height: viewport }}
            data-dragging={dragging || undefined}
            role="application"
            aria-label="Crop area. Arrow keys to move, plus and minus to zoom."
            tabIndex={disabled ? -1 : 0}
            onKeyDown={onKeyDown}
            onPointerDown={(e) => {
              if (disabled) return
              dragRef.current = true
              setDragging(true)
              try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* optional */ }
              dragFrom.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return
              setOffset(
                clampOffset(
                  {
                    x: dragFrom.current.ox + (e.clientX - dragFrom.current.x),
                    y: dragFrom.current.oy + (e.clientY - dragFrom.current.y),
                  },
                  zoom,
                ),
              )
            }}
            onPointerUp={(e) => {
              dragRef.current = false
              setDragging(false)
              try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* optional */ }
            }}
            onWheel={(e) => {
              if (disabled) return
              const next = Math.min(minZoom * 5, Math.max(minZoom, zoom * (e.deltaY > 0 ? 0.94 : 1.06)))
              setZoom(next)
              setOffset((o) => clampOffset(o, next))
            }}
          >
            {src ? (
              <img
                className="rg-av__img"
                src={src}
                alt=""
                draggable={false}
                style={{
                  width: img.naturalWidth * zoom,
                  height: img.naturalHeight * zoom,
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            ) : null}
            <span className="rg-av__ring" aria-hidden="true" />
          </div>

          <input
            className="rg-av__zoom"
            type="range"
            min={minZoom}
            max={minZoom * 5}
            step={minZoom / 60}
            value={zoom}
            disabled={disabled}
            aria-label="Zoom"
            onChange={(e) => {
              const next = Number(e.target.value)
              setZoom(next)
              setOffset((o) => clampOffset(o, next))
            }}
          />

          <div className="rg-av__actions">
            <button type="button" onClick={apply} disabled={disabled}>Use photo</button>
            <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled}>Replace</button>
            <button type="button" onClick={clear} disabled={disabled}>Remove</button>
          </div>
        </>
      )}

      {error ? (
        <p className="rg-av__error" role="status">{error}</p>
      ) : null}

      <input
        ref={inputRef}
        className="rg-sr"
        type="file"
        accept={accept}
        disabled={disabled}
        aria-label={`Choose ${label.toLowerCase()}`}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) load(f)
        }}
      />
    </div>
  )
}

export default AvatarCropper
