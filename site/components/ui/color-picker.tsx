"use client"

import * as React from "react"
import "./color-picker.css"

export interface ColorPickerProps {
  /** Hex, with or without alpha: #be123c or #be123cff. */
  value?: string
  defaultValue?: string
  onChange?: (hex: string) => void
  /** Show the opacity track and emit 8-digit hex. */
  alpha?: boolean
  presets?: string[]
  disabled?: boolean
  name?: string
  className?: string
}

/* ------------------------------------------------------------ colour maths */

function hsvToRgb(h: number, s: number, v: number) {
  const S = s / 100
  const V = v / 100
  const c = V * S
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = V - c
  const [r, g, b] =
    h < 60 ? [c, x, 0] :
    h < 120 ? [x, c, 0] :
    h < 180 ? [0, c, x] :
    h < 240 ? [0, x, c] :
    h < 300 ? [x, 0, c] : [c, 0, x]
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]
}

function rgbToHsv(r: number, g: number, b: number) {
  const R = r / 255, G = g / 255, B = b / 255
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === R) h = 60 * (((G - B) / d) % 6)
    else if (max === G) h = 60 * ((B - R) / d + 2)
    else h = 60 * ((R - G) / d + 4)
  }
  if (h < 0) h += 360
  return { h, s: max === 0 ? 0 : (d / max) * 100, v: max * 100 }
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0")

function toHex(h: number, s: number, v: number, a: number, withAlpha: boolean) {
  const [r, g, b] = hsvToRgb(h, s, v)
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`
  return withAlpha ? `${base}${hex2(Math.round(a * 255))}` : base
}

/** Accepts #rgb, #rrggbb and #rrggbbaa. Returns null when unparseable. */
function parseHex(input: string) {
  const m = input.trim().replace(/^#/, "")
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$|^[0-9a-fA-F]{8}$/.test(m)) return null
  const full =
    m.length === 3 ? m.split("").map((c) => c + c).join("") : m
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1
  return { ...rgbToHsv(r, g, b), a }
}

/* ------------------------------------------------------------- the control */

export function ColorPicker({
  value,
  defaultValue = "#be123c",
  onChange,
  alpha = false,
  presets,
  disabled = false,
  name,
  className,
}: ColorPickerProps) {
  const seed = React.useMemo(
    () => parseHex(value ?? defaultValue) ?? { h: 348, s: 90, v: 75, a: 1 },
    // Seed only; `value` is tracked by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const [h, setH] = React.useState(seed.h)
  const [s, setS] = React.useState(seed.s)
  const [v, setV] = React.useState(seed.v)
  const [a, setA] = React.useState(seed.a)
  const [draft, setDraft] = React.useState<string | null>(null)

  const hex = toHex(h, s, v, a, alpha)

  // Follow a controlled value, but ignore the echo of our own emit.
  React.useEffect(() => {
    if (value === undefined) return
    if (value.toLowerCase() === hex.toLowerCase()) return
    const p = parseHex(value)
    if (!p) return
    setH(p.h); setS(p.s); setV(p.v); setA(p.a)
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  const emit = React.useCallback(
    (nh: number, ns: number, nv: number, na: number) => onChange?.(toHex(nh, ns, nv, na, alpha)),
    [alpha, onChange],
  )

  const areaRef = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)

  function pointTo(clientX: number, clientY: number) {
    const el = areaRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const ns = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))
    // Value runs bottom-up: the bright end is at the top, as everywhere else.
    const nv = Math.min(100, Math.max(0, 100 - ((clientY - r.top) / r.height) * 100))
    setS(ns); setV(nv)
    emit(h, ns, nv, a)
  }

  function areaDown(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled) return
    dragging.current = true
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* optional */ }
    pointTo(e.clientX, e.clientY)
  }

  function areaMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current || disabled) return
    pointTo(e.clientX, e.clientY)
  }

  function areaUp(e: React.PointerEvent<HTMLDivElement>) {
    dragging.current = false
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* optional */ }
  }

  /** Arrow keys on the field — the part most pickers leave mouse-only. */
  function areaKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    const step = e.shiftKey ? 10 : 1
    let ns = s
    let nv = v
    if (e.key === "ArrowLeft") ns = Math.max(0, s - step)
    else if (e.key === "ArrowRight") ns = Math.min(100, s + step)
    else if (e.key === "ArrowUp") nv = Math.min(100, v + step)
    else if (e.key === "ArrowDown") nv = Math.max(0, v - step)
    else if (e.key === "Home") ns = 0
    else if (e.key === "End") ns = 100
    else return
    e.preventDefault()
    setS(ns); setV(nv)
    emit(h, ns, nv, a)
  }

  function applyHex(text: string) {
    const p = parseHex(text)
    if (!p) return false
    setH(p.h); setS(p.s); setV(p.v)
    if (alpha) setA(p.a)
    emit(p.h, p.s, p.v, alpha ? p.a : a)
    return true
  }

  const [eyedropper, setEyedropper] = React.useState(false)
  React.useEffect(() => {
    // Feature-detected after mount: referencing window during render would
    // not match the server pass.
    setEyedropper(typeof window !== "undefined" && "EyeDropper" in window)
  }, [])

  async function pickFromScreen() {
    try {
      const Picker = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper
      const res = await new Picker().open()
      applyHex(res.sRGBHex)
    } catch {
      /* dismissed */
    }
  }

  const [rr, gg, bb] = hsvToRgb(h, s, v)
  const shown = draft ?? hex

  return (
    <div className={["rg-cp", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div
        ref={areaRef}
        className="rg-cp__area"
        style={{ ["--rg-cp-hue" as string]: `hsl(${h} 100% 50%)` }}
        tabIndex={disabled ? -1 : 0}
        role="application"
        aria-label={`Saturation ${Math.round(s)} percent, brightness ${Math.round(v)} percent. Arrow keys to adjust.`}
        onPointerDown={areaDown}
        onPointerMove={areaMove}
        onPointerUp={areaUp}
        onPointerCancel={areaUp}
        onKeyDown={areaKey}
      >
        <span
          className="rg-cp__thumb"
          style={{ left: `${s}%`, top: `${100 - v}%`, background: `rgb(${rr} ${gg} ${bb})` }}
          aria-hidden="true"
        />
      </div>

      <div className="rg-cp__tracks">
        <span className="rg-cp__swatch" aria-hidden="true">
          <span style={{ background: hex }} />
        </span>

        <div className="rg-cp__sliders">
          {/* Native ranges: real keyboard support and real semantics, for free. */}
          <input
            className="rg-cp__hue"
            type="range"
            min={0}
            max={360}
            step={1}
            value={Math.round(h)}
            disabled={disabled}
            aria-label="Hue"
            onChange={(e) => {
              const nh = Number(e.target.value)
              setH(nh)
              emit(nh, s, v, a)
            }}
          />
          {alpha ? (
            <input
              className="rg-cp__alpha"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(a * 100)}
              disabled={disabled}
              aria-label="Opacity"
              style={{ ["--rg-cp-solid" as string]: `rgb(${rr} ${gg} ${bb})` }}
              onChange={(e) => {
                const na = Number(e.target.value) / 100
                setA(na)
                emit(h, s, v, na)
              }}
            />
          ) : null}
        </div>
      </div>

      <div className="rg-cp__row">
        <input
          className="rg-cp__hex"
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={shown}
          disabled={disabled}
          aria-label="Hex colour"
          aria-invalid={draft !== null && parseHex(draft) === null ? true : undefined}
          onChange={(e) => {
            // Held as a draft while typing: "#be1" is a valid 3-digit hex
            // on the way to "#be123c", and committing it would fight you.
            setDraft(e.target.value)
          }}
          onBlur={() => {
            if (draft !== null) applyHex(draft)
            setDraft(null)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft !== null) {
              if (applyHex(draft)) setDraft(null)
            } else if (e.key === "Escape") {
              setDraft(null)
            }
          }}
        />

        <span className="rg-cp__rgb">
          {rr} {gg} {bb}
        </span>

        {eyedropper ? (
          <button
            type="button"
            className="rg-cp__eye"
            disabled={disabled}
            aria-label="Pick a colour from the screen"
            onClick={pickFromScreen}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M10.6 2.4a1.9 1.9 0 0 1 2.7 2.7l-1 1 .9.9-1.3 1.3-.9-.9-4.4 4.4-2.6.6.6-2.6 4.4-4.4-.9-.9 1.3-1.3.9.9z" />
            </svg>
          </button>
        ) : null}
      </div>

      {presets?.length ? (
        <ul className="rg-cp__presets" aria-label="Preset colours">
          {presets.map((p) => (
            <li key={p}>
              <button
                type="button"
                style={{ background: p }}
                disabled={disabled}
                aria-label={p}
                data-on={p.toLowerCase() === hex.slice(0, 7).toLowerCase() ? "" : undefined}
                onClick={() => applyHex(p)}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {name ? <input type="hidden" name={name} value={hex} /> : null}
    </div>
  )
}

export default ColorPicker
