"use client"

import * as React from "react"
import "./shortcut-recorder.css"

export interface ShortcutRecorderProps {
  /** Normalised form, e.g. "Mod+Shift+K". */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null) => void
  /** Combinations already bound elsewhere; recording one is refused. */
  taken?: Record<string, string>
  /** Require at least one modifier. On by default — a bare letter is not a shortcut. */
  requireModifier?: boolean
  disabled?: boolean
  name?: string
  id?: string
  label?: string
  className?: string
}

const MODIFIER_KEYS = new Set(["Control", "Shift", "Alt", "Meta", "OS", "AltGraph", "CapsLock"])

/** Keys the browser will not let go of, whatever we do. */
const UNRECORDABLE = new Set(["Tab", "Escape", "Backspace", "Delete", "Enter"])

function normalise(e: React.KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null
  const parts: string[] = []
  // Meta and Control collapse to one token so a binding written on a Mac
  // still means the right thing on Windows.
  if (e.metaKey || e.ctrlKey) parts.push("Mod")
  if (e.altKey) parts.push("Alt")
  if (e.shiftKey) parts.push("Shift")
  let key = e.key
  if (key === " ") key = "Space"
  else if (key.length === 1) key = key.toUpperCase()
  parts.push(key)
  return parts.join("+")
}

function pretty(combo: string, mac: boolean) {
  return combo.split("+").map((part) => {
    if (part === "Mod") return mac ? "\u2318" : "Ctrl"
    if (part === "Alt") return mac ? "\u2325" : "Alt"
    if (part === "Shift") return mac ? "\u21e7" : "Shift"
    if (part === "ArrowUp") return "\u2191"
    if (part === "ArrowDown") return "\u2193"
    if (part === "ArrowLeft") return "\u2190"
    if (part === "ArrowRight") return "\u2192"
    return part
  })
}

export function ShortcutRecorder({
  value,
  defaultValue = null,
  onChange,
  taken,
  requireModifier = true,
  disabled = false,
  name,
  id,
  label = "Shortcut",
  className,
}: ShortcutRecorderProps) {
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<string | null>(defaultValue)
  const combo = controlled ? value : internal

  const [recording, setRecording] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [mac, setMac] = React.useState(false)

  React.useEffect(() => {
    // Platform sniffing has to happen after mount or the server and the
    // client disagree about what the keycaps say.
    const p = navigator.platform || navigator.userAgent
    setMac(/Mac|iPhone|iPad/.test(p))
  }, [])

  const commit = React.useCallback(
    (next: string | null) => {
      if (!controlled) setInternal(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!recording) {
      // Not recording: Enter and Space are the button's own activation.
      return
    }

    if (e.key === "Escape") {
      e.preventDefault()
      setRecording(false)
      setError(null)
      return
    }

    if (e.key === "Backspace" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      commit(null)
      setRecording(false)
      setError(null)
      return
    }

    // Everything else belongs to us while recording, including Tab and the
    // browser's own combinations — otherwise focus moves or a new tab opens
    // instead of the shortcut being captured.
    e.preventDefault()
    e.stopPropagation()

    if (MODIFIER_KEYS.has(e.key)) return

    if (UNRECORDABLE.has(e.key)) {
      setError(`${e.key} can't be used — the browser needs it.`)
      return
    }

    const next = normalise(e)
    if (!next) return

    const hasModifier = next.includes("Mod") || next.includes("Alt")
    if (requireModifier && !hasModifier) {
      setError("Add Ctrl, Cmd or Alt — a plain key isn't a shortcut.")
      return
    }

    const clash = taken?.[next]
    if (clash) {
      setError(`Already used by ${clash}.`)
      return
    }

    commit(next)
    setRecording(false)
    setError(null)
  }

  const keys = combo ? pretty(combo, mac) : []

  return (
    <div className={["rg-sc", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <span className="rg-sc__label" id={`${fieldId}-label`}>
        {label}
      </span>

      <button
        type="button"
        id={fieldId}
        className="rg-sc__field"
        data-recording={recording || undefined}
        disabled={disabled}
        aria-labelledby={`${fieldId}-label`}
        aria-describedby={`${fieldId}-help`}
        onClick={() => {
          setRecording((r) => !r)
          setError(null)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setRecording(false)
          setError(null)
        }}
      >
        {recording ? (
          <span className="rg-sc__prompt">
            <span className="rg-sc__pulse" aria-hidden="true" />
            Press a combination
          </span>
        ) : keys.length ? (
          <span className="rg-sc__keys">
            {keys.map((k, i) => (
              <kbd key={`${k}-${i}`}>{k}</kbd>
            ))}
          </span>
        ) : (
          <span className="rg-sc__empty">Not set</span>
        )}
      </button>

      <p className="rg-sc__help" id={`${fieldId}-help`} role="status" data-bad={error ? "" : undefined}>
        {error
          ? error
          : recording
            ? "Esc to cancel · Backspace to clear"
            : combo
              ? "Click to change"
              : "Click, then press the keys"}
      </p>

      {name ? <input type="hidden" name={name} value={combo ?? ""} /> : null}
    </div>
  )
}

export default ShortcutRecorder
