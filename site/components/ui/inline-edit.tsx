"use client"

import * as React from "react"
import "./inline-edit.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface InlineEditProps {
  value: string
  /** Return or resolve to false to reject; the field reverts and says so. */
  onSave?: (next: string) => boolean | void | Promise<boolean | void>
  /** Return a message to block the save before it is attempted. */
  validate?: (next: string) => string | null
  placeholder?: string
  multiline?: boolean
  maxLength?: number
  disabled?: boolean
  /** Rendered when the value is empty. */
  emptyText?: string
  label?: string
  className?: string
}

type Phase = "idle" | "editing" | "saving" | "error"

export function InlineEdit({
  value,
  onSave,
  validate,
  placeholder = "Add text",
  multiline = false,
  maxLength,
  disabled = false,
  emptyText = "Empty",
  label = "Edit",
  className,
}: InlineEditProps) {
  const reduce = useReducedMotion()
  const id = React.useId()

  const [phase, setPhase] = React.useState<Phase>("idle")
  const [draft, setDraft] = React.useState(value)
  const [message, setMessage] = React.useState("")
  // The value shown while a save is in flight, so the UI can be optimistic
  // and still put the old text back if the save fails.
  const [optimistic, setOptimistic] = React.useState<string | null>(null)

  const fieldRef = React.useRef<HTMLTextAreaElement | HTMLInputElement>(null)
  const attempt = React.useRef(0)

  const shown = optimistic ?? value

  React.useEffect(() => {
    if (phase !== "editing") return
    const el = fieldRef.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [phase])

  // Autosize the textarea to its content, so editing does not change the
  // height of everything around it.
  React.useLayoutEffect(() => {
    const el = fieldRef.current
    if (!el || !multiline) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }, [draft, multiline, phase])

  function begin() {
    if (disabled || phase === "saving") return
    setDraft(value)
    setMessage("")
    setPhase("editing")
  }

  function cancel() {
    setPhase("idle")
    setMessage("")
  }

  async function commit() {
    const next = draft.trim()
    if (next === value) {
      setPhase("idle")
      return
    }

    const bad = validate?.(next)
    if (bad) {
      setMessage(bad)
      setPhase("error")
      return
    }

    const mine = ++attempt.current
    setOptimistic(next)
    setPhase("saving")

    let ok: boolean | void
    try {
      ok = await onSave?.(next)
    } catch {
      ok = false
    }

    if (mine !== attempt.current) return

    if (ok === false) {
      // Put the old text back rather than leaving a lie on screen.
      setOptimistic(null)
      setDraft(next)
      setMessage("Couldn't save. Your text is still here.")
      setPhase("error")
      return
    }

    setOptimistic(null)
    setPhase("idle")
    setMessage("")
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault()
      cancel()
    } else if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      commit()
    }
  }

  const editing = phase === "editing" || phase === "error"

  return (
    <div
      className={["rg-ie", className].filter(Boolean).join(" ")}
      data-phase={phase}
      data-disabled={disabled || undefined}
    >
      {editing ? (
        <div className="rg-ie__editor">
          {multiline ? (
            <textarea
              ref={fieldRef as React.RefObject<HTMLTextAreaElement>}
              id={id}
              className="rg-ie__field"
              rows={1}
              value={draft}
              maxLength={maxLength}
              placeholder={placeholder}
              aria-label={label}
              aria-invalid={phase === "error" || undefined}
              aria-describedby={message ? `${id}-msg` : undefined}
              onChange={(e) => {
                setDraft(e.target.value)
                if (phase === "error") setPhase("editing")
              }}
              onKeyDown={onKeyDown}
              onBlur={commit}
            />
          ) : (
            <input
              ref={fieldRef as React.RefObject<HTMLInputElement>}
              id={id}
              className="rg-ie__field"
              type="text"
              value={draft}
              maxLength={maxLength}
              placeholder={placeholder}
              aria-label={label}
              aria-invalid={phase === "error" || undefined}
              aria-describedby={message ? `${id}-msg` : undefined}
              onChange={(e) => {
                setDraft(e.target.value)
                if (phase === "error") setPhase("editing")
              }}
              onKeyDown={onKeyDown}
              onBlur={commit}
            />
          )}

          <span className="rg-ie__keys" aria-hidden="true">
            {multiline ? "⌘↵" : "↵"} save · Esc cancel
          </span>
        </div>
      ) : (
        <button
          type="button"
          className="rg-ie__display"
          disabled={disabled}
          aria-label={`${label}: ${shown || emptyText}`}
          onClick={begin}
        >
          <span className="rg-ie__text" data-empty={!shown || undefined}>
            {shown || emptyText}
          </span>

          <span className="rg-ie__pencil" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M11.1 2.6a1.6 1.6 0 0 1 2.3 2.3l-7.2 7.2-3 .7.7-3z" />
            </svg>
          </span>

          {phase === "saving" ? <span className="rg-ie__spinner" aria-hidden="true" /> : null}
        </button>
      )}

      <AnimatePresence initial={false}>
        {message ? (
          <motion.p
            id={`${id}-msg`}
            className="rg-ie__msg"
            role="status"
            initial={reduce ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16 }}
          >
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default InlineEdit
