"use client"

import * as React from "react"
import "./signature-pad.css"

export interface SignatureValue {
  empty: boolean
  /** PNG data URL, or null while empty. */
  dataUrl: string | null
  strokes: number
  /** Set when the signature was typed rather than drawn. */
  typedName?: string
}

export interface SignaturePadProps {
  onChange?: (value: SignatureValue) => void
  penColor?: string
  /** Painted behind the strokes on export. Transparent when omitted. */
  exportBackground?: string
  height?: number
  disabled?: boolean
  /**
   * Drawing cannot be done from a keyboard, so a typed alternative is
   * offered by default. Turning it off makes the control unusable for
   * anyone who cannot operate a pointer.
   */
  typedFallback?: boolean
  label?: string
  className?: string
}

interface Point { x: number; y: number; w: number }

export function SignaturePad({
  onChange,
  penColor = "#ededf0",
  exportBackground,
  height = 170,
  disabled = false,
  typedFallback = true,
  label = "Signature",
  className,
}: SignaturePadProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)

  // Strokes are kept as data, not just pixels: a resize redraws them, and
  // undo is a pop rather than a snapshot stack.
  const strokes = React.useRef<Point[][]>([])
  const active = React.useRef<Point[] | null>(null)

  const [count, setCount] = React.useState(0)
  const [mode, setMode] = React.useState<"draw" | "type">("draw")
  const [typed, setTyped] = React.useState("")

  const draw = React.useCallback(() => {
    const cv = canvasRef.current
    const ctx = cv?.getContext("2d")
    if (!cv || !ctx) return

    const dpr = window.devicePixelRatio || 1
    const w = cv.clientWidth
    const h = cv.clientHeight
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, cv.width, cv.height)
    ctx.scale(dpr, dpr)

    ctx.strokeStyle = penColor
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    for (const stroke of strokes.current) {
      if (stroke.length === 1) {
        const p = stroke[0]
        ctx.beginPath()
        ctx.fillStyle = penColor
        ctx.arc(p.x * w, p.y * h, p.w / 2, 0, Math.PI * 2)
        ctx.fill()
        continue
      }
      for (let i = 1; i < stroke.length; i++) {
        const a = stroke[i - 1]
        const b = stroke[i]
        ctx.beginPath()
        ctx.lineWidth = (a.w + b.w) / 2
        ctx.moveTo(a.x * w, a.y * h)
        // Midpoint smoothing — straight segments between raw pointer
        // samples look faceted at speed.
        ctx.quadraticCurveTo(
          a.x * w,
          a.y * h,
          ((a.x + b.x) / 2) * w,
          ((a.y + b.y) / 2) * h,
        )
        ctx.lineTo(b.x * w, b.y * h)
        ctx.stroke()
      }
    }
  }, [penColor])

  const resize = React.useCallback(() => {
    const cv = canvasRef.current
    if (!cv) return
    const dpr = window.devicePixelRatio || 1
    // Backing store in device pixels; without this the line is soft on
    // every retina screen, which is most of them.
    cv.width = Math.round(cv.clientWidth * dpr)
    cv.height = Math.round(cv.clientHeight * dpr)
    draw()
  }, [draw])

  React.useEffect(() => {
    resize()
    const el = wrapRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [resize])

  const emit = React.useCallback(
    (typedName?: string) => {
      if (typedName !== undefined) {
        onChange?.({
          empty: typedName.trim() === "",
          dataUrl: null,
          strokes: 0,
          typedName: typedName.trim() || undefined,
        })
        return
      }
      const cv = canvasRef.current
      const empty = strokes.current.length === 0
      if (!cv || empty) {
        onChange?.({ empty: true, dataUrl: null, strokes: 0 })
        return
      }
      let url: string | null = null
      if (exportBackground) {
        // Compose onto a background copy rather than painting the live
        // canvas, which would then have to be cleaned up before redraw.
        const out = document.createElement("canvas")
        out.width = cv.width
        out.height = cv.height
        const octx = out.getContext("2d")
        if (octx) {
          octx.fillStyle = exportBackground
          octx.fillRect(0, 0, out.width, out.height)
          octx.drawImage(cv, 0, 0)
          url = out.toDataURL("image/png")
        }
      } else {
        url = cv.toDataURL("image/png")
      }
      onChange?.({ empty: false, dataUrl: url, strokes: strokes.current.length })
    },
    [exportBackground, onChange],
  )

  function pointFrom(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const cv = e.currentTarget
    const r = cv.getBoundingClientRect()
    // Pressure is 0 for mice and 0.5 for many pens; treat those as neutral
    // rather than letting the line collapse to nothing.
    const p = e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : 0.5
    return {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
      w: 1.1 + p * 2.6,
    }
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled) return
    try {
      // Throws for a pointer id the element never saw; capture is a nicety
      // (it keeps the stroke alive past the edge), not a prerequisite.
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* draw without capture */
    }
    active.current = [pointFrom(e)]
    strokes.current = [...strokes.current, active.current]
    setCount(strokes.current.length)
    draw()
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!active.current || disabled) return
    active.current.push(pointFrom(e))
    draw()
  }

  function up(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!active.current) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* capture may already be gone */
    }
    active.current = null
    emit()
  }

  function undo() {
    strokes.current = strokes.current.slice(0, -1)
    setCount(strokes.current.length)
    draw()
    emit()
  }

  function clear() {
    strokes.current = []
    active.current = null
    setCount(0)
    draw()
    emit()
  }

  return (
    <div className={["rg-sgp", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div className="rg-sgp__head">
        <span className="rg-sgp__label">{label}</span>
        {typedFallback ? (
          <div className="rg-sgp__modes" role="group" aria-label="Signature method">
            {(["draw", "type"] as const).map((m) => (
              <button
                key={m}
                type="button"
                className="rg-sgp__mode"
                aria-pressed={mode === m}
                disabled={disabled}
                onClick={() => setMode(m)}
              >
                {m === "draw" ? "Draw" : "Type"}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {mode === "draw" ? (
        <>
          <div className="rg-sgp__pad" ref={wrapRef} style={{ height }}>
            <canvas
              ref={canvasRef}
              className="rg-sgp__canvas"
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onPointerLeave={up}
              // Without this the browser pans the page instead of drawing.
              style={{ touchAction: "none" }}
              aria-label={`${label} drawing area`}
              role="img"
            />
            {count === 0 ? (
              <span className="rg-sgp__ghost" aria-hidden="true">
                Sign here
              </span>
            ) : null}
            <span className="rg-sgp__rule" aria-hidden="true" />
          </div>

          <div className="rg-sgp__actions">
            <button type="button" className="rg-sgp__btn" onClick={undo} disabled={disabled || count === 0}>
              Undo
            </button>
            <button type="button" className="rg-sgp__btn" onClick={clear} disabled={disabled || count === 0}>
              Clear
            </button>
            <span className="rg-sgp__count">{count === 0 ? "Empty" : `${count} stroke${count === 1 ? "" : "s"}`}</span>
          </div>
        </>
      ) : (
        <div className="rg-sgp__typed">
          <input
            className="rg-sgp__type-input"
            type="text"
            autoComplete="name"
            placeholder="Type your full name"
            value={typed}
            disabled={disabled}
            aria-label={`${label}, typed`}
            onChange={(e) => {
              setTyped(e.target.value)
              emit(e.target.value)
            }}
          />
          <p className="rg-sgp__preview" aria-hidden="true">
            {typed || "Your name"}
          </p>
        </div>
      )}
    </div>
  )
}

export default SignaturePad
