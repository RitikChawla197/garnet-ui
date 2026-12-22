"use client"

import * as React from "react"
import "./tag-input.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface TagInputProps {
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  /** Cap the list. Reaching it disables entry rather than failing silently. */
  max?: number
  /** Return a message to reject the tag, or null to accept it. */
  validate?: (tag: string) => string | null
  allowDuplicates?: boolean
  disabled?: boolean
  /** Submitted as one comma-joined value. */
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

const SPLIT = /[,;\n\t]+/

export function TagInput({
  value,
  defaultValue,
  onChange,
  placeholder = "Add and press Enter",
  max,
  validate,
  allowDuplicates = false,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: TagInputProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const inputId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? [])
  const tags = controlled ? value : internal

  const [draft, setDraft] = React.useState("")
  // Backspace on an empty field arms the last chip before removing it, so a
  // stray keypress never silently destroys work.
  const [armed, setArmed] = React.useState(false)
  const [note, setNote] = React.useState("")

  const inputRef = React.useRef<HTMLInputElement>(null)
  const full = max !== undefined && tags.length >= max

  const commit = React.useCallback(
    (list: string[]) => {
      if (!controlled) setInternal(list)
      onChange?.(list)
    },
    [controlled, onChange],
  )

  /** Returns the reason it was rejected, or null when added. */
  const addOne = React.useCallback(
    (raw: string, current: string[]): { next: string[]; reason: string | null } => {
      const tag = raw.trim()
      if (!tag) return { next: current, reason: null }
      if (max !== undefined && current.length >= max) {
        return { next: current, reason: `Up to ${max} allowed.` }
      }
      if (!allowDuplicates && current.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        return { next: current, reason: `"${tag}" is already in the list.` }
      }
      const bad = validate?.(tag)
      if (bad) return { next: current, reason: bad }
      return { next: [...current, tag], reason: null }
    },
    [allowDuplicates, max, validate],
  )

  function addMany(input: string) {
    let next = tags
    const rejected: string[] = []
    for (const piece of input.split(SPLIT)) {
      const r = addOne(piece, next)
      next = r.next
      if (r.reason) rejected.push(r.reason)
    }
    if (next !== tags) commit(next)
    // One line, however many failed — a stack of errors for a paste of
    // fifty is noise, not feedback.
    setNote(
      rejected.length === 0
        ? ""
        : rejected.length === 1
          ? rejected[0]
          : `${rejected.length} entries skipped — duplicates or invalid.`,
    )
    return rejected.length
  }

  function remove(index: number) {
    const next = tags.filter((_, i) => i !== index)
    commit(next)
    setNote("")
    setArmed(false)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === ";") {
      e.preventDefault()
      if (!draft.trim()) return
      // addMany reports what it refused. `tags` and `note` here are this
      // render's values, so comparing against them would always be stale —
      // the earlier version of this read `tags.length` before and after a
      // call that cannot change it, and so never kept a rejected draft.
      const rejected = addMany(draft)
      if (rejected === 0) setDraft("")
      setArmed(false)
      return
    }

    if (e.key === "Tab" && draft.trim()) {
      // Tab commits but still moves on — it is a navigation key first.
      if (addMany(draft) === 0) setDraft("")
      return
    }

    if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      e.preventDefault()
      if (armed) remove(tags.length - 1)
      else setArmed(true)
      return
    }

    if (e.key === "Escape") {
      setDraft("")
      setArmed(false)
      setNote("")
      return
    }

    if (armed) setArmed(false)
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text")
    if (!SPLIT.test(text)) return
    // Only intercept multi-value pastes; a single value should behave like
    // ordinary typing so it can still be edited before committing.
    e.preventDefault()
    addMany(text)
    setDraft("")
  }

  return (
    <div className={["rg-tags", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div
        className="rg-tags__box"
        data-full={full || undefined}
        onMouseDown={(e) => {
          // Clicking the padding focuses the field; clicking a chip's remove
          // button must not be hijacked.
          if (e.target === e.currentTarget) {
            e.preventDefault()
            inputRef.current?.focus()
          }
        }}
      >
        <ul className="rg-tags__list">
          <AnimatePresence initial={false}>
            {tags.map((tag, i) => (
              <motion.li
                key={tag + i}
                className="rg-tags__chip"
                data-armed={armed && i === tags.length - 1 ? "" : undefined}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
                transition={{ type: "spring", stiffness: 520, damping: 34 }}
              >
                <span className="rg-tags__text">{tag}</span>
                <button
                  type="button"
                  className="rg-tags__x"
                  disabled={disabled}
                  aria-label={`Remove ${tag}`}
                  onClick={() => remove(i)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4" />
                  </svg>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <input
          ref={inputRef}
          id={inputId}
          className="rg-tags__input"
          type="text"
          autoComplete="off"
          value={draft}
          disabled={disabled || full}
          placeholder={full ? "" : tags.length ? "" : placeholder}
          aria-label={ariaLabel ?? "Add a tag"}
          aria-describedby={`${inputId}-note`}
          onChange={(e) => {
            setDraft(e.target.value)
            setArmed(false)
            if (note) setNote("")
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => {
            setArmed(false)
            // Committing on blur beats discarding, but a rejected value
            // stays put so the note beneath still refers to something.
            if (draft.trim() && addMany(draft) === 0) setDraft("")
          }}
        />
      </div>

      <p className="rg-tags__note" id={`${inputId}-note`} role="status" data-bad={note ? "" : undefined}>
        {note || (full ? `Limit reached — ${max} of ${max}.` : max ? `${tags.length} of ${max}` : "\u00a0")}
      </p>

      {name ? <input type="hidden" name={name} value={tags.join(",")} /> : null}
    </div>
  )
}

export default TagInput
