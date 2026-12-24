"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Tooltip } from "@/components/ui/tooltip"
import { readableInk } from "@/lib/contrast"

export const DEFAULT_ACCENT = "#c01c3c"

const PRESETS = [
  { name: "Garnet", hex: "#c01c3c" },
  { name: "Ember", hex: "#e23e55" },
  { name: "Coral", hex: "#f97316" },
  { name: "Amber", hex: "#eab308" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Sky", hex: "#38bdf8" },
  { name: "Violet", hex: "#8b5cf6" },
] as const

const STORAGE_KEY = "garnet-accent"
const HEX_RE = /^#[0-9a-fA-F]{6}$/

export function AccentPicker() {
  const [open, setOpen] = React.useState(false)
  const [accent, setAccent] = React.useState(DEFAULT_ACCENT)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && HEX_RE.test(saved)) {
        setAccent(saved.toLowerCase())
      }
    } catch {}
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const applyColor = React.useCallback((raw: string) => {
    const hex = raw.trim().toLowerCase()
    if (!HEX_RE.test(hex)) return
    setAccent(hex)
    const root = document.documentElement
    if (hex === DEFAULT_ACCENT) {
      root.style.removeProperty("--accent")
      root.style.removeProperty("--accent-ink")
    } else {
      root.style.setProperty("--accent", hex)
      /* Six of the seven presets fail AA with white label text - amber
         lands at 1.9:1. The ink is derived from the colour rather than
         assumed, so picking a light accent cannot make a filled button
         unreadable. */
      root.style.setProperty("--accent-ink", readableInk(hex))
    }
    try {
      if (hex === DEFAULT_ACCENT) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, hex)
      }
    } catch {}
  }, [])

  return (
    <div className="snav__accent-wrap" ref={wrapRef}>
      <Tooltip content="Accent color" side="bottom" disabled={open}>
        <button
          type="button"
          className="snav__accent"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Choose accent color"
        >
          <span className="snav__accent-dot" style={{ background: accent }} aria-hidden="true" />
        </button>
      </Tooltip>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Accent color picker"
            className="apick"
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 32 }}
          >
            <div className="apick__head">
              <span>Accent color</span>
              {accent !== DEFAULT_ACCENT && (
                <button
                  type="button"
                  className="apick__reset"
                  onClick={() => applyColor(DEFAULT_ACCENT)}
                >
                  Reset
                </button>
              )}
            </div>

            <div className="apick__swatches">
              {PRESETS.map((p) => {
                const active = accent === p.hex
                return (
                  <button
                    key={p.hex}
                    type="button"
                    className="apick__swatch"
                    data-active={active || undefined}
                    onClick={() => applyColor(p.hex)}
                    title={`${p.name} (${p.hex})`}
                    aria-label={`${p.name} ${p.hex}`}
                    style={{ background: p.hex }}
                  />
                )
              })}
            </div>

            <label className="apick__custom">
              <span className="apick__custom-preview" style={{ background: accent }} aria-hidden="true" />
              <input
                type="color"
                value={accent}
                onChange={(e) => applyColor(e.target.value)}
                aria-label="Custom accent hex color"
              />
              <span className="apick__custom-text">Custom</span>
              <code className="apick__hex">{accent.toUpperCase()}</code>
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
