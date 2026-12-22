"use client"

import * as React from "react"
import "./mention-textarea.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface MentionPerson {
  id: string
  name: string
  /** Without the trigger character. */
  handle: string
  meta?: string
}

export interface MentionTextareaProps {
  people: MentionPerson[]
  value?: string
  defaultValue?: string
  onChange?: (text: string, mentionedIds: string[]) => void
  trigger?: string
  placeholder?: string
  rows?: number
  maxLength?: number
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

/**
 * A textarea exposes selectionStart but not where that is on screen. The
 * only reliable way to find out is to mirror the textarea in a div with
 * identical typography, put the text up to the caret inside it, and
 * measure a marker span. Anchoring the popup to the box instead is what
 * makes most mention fields feel bolted on.
 */
const MIRRORED = [
  "boxSizing", "width", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
  "fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing",
  "lineHeight", "textTransform", "textIndent", "wordSpacing", "tabSize",
] as const

function caretPoint(el: HTMLTextAreaElement, index: number) {
  const cs = window.getComputedStyle(el)
  const div = document.createElement("div")
  const style = div.style
  style.position = "absolute"
  style.visibility = "hidden"
  style.whiteSpace = "pre-wrap"
  style.overflowWrap = "break-word"
  style.top = "0"
  style.left = "0"
  for (const prop of MIRRORED) {
    style[prop as unknown as number] = cs[prop as unknown as number]
  }
  div.textContent = el.value.slice(0, index)
  const marker = document.createElement("span")
  // A zero-width space keeps the span from collapsing to no box at all.
  marker.textContent = "\u200b"
  div.appendChild(marker)
  document.body.appendChild(div)
  const top = marker.offsetTop
  const left = marker.offsetLeft
  document.body.removeChild(div)
  return { top: top - el.scrollTop, left: left - el.scrollLeft, line: parseFloat(cs.lineHeight) || 18 }
}

export function MentionTextarea({
  people,
  value,
  defaultValue = "",
  onChange,
  trigger = "@",
  placeholder = "Write something. Use @ to mention someone.",
  rows = 4,
  maxLength,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: MentionTextareaProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue)
  const text = controlled ? value : internal

  const ref = React.useRef<HTMLTextAreaElement>(null)
  const [query, setQuery] = React.useState<{ at: number; term: string } | null>(null)
  const [active, setActive] = React.useState(0)
  const [pos, setPos] = React.useState({ top: 0, left: 0 })

  const matches = React.useMemo(() => {
    if (!query) return []
    const t = query.term.toLowerCase()
    return people
      .filter((p) => p.name.toLowerCase().includes(t) || p.handle.toLowerCase().includes(t))
      .slice(0, 6)
  }, [people, query])

  const open = query !== null && matches.length > 0

  const mentionedIds = React.useCallback(
    (body: string) =>
      people.filter((p) => new RegExp(`${trigger}${p.handle}\\b`).test(body)).map((p) => p.id),
    [people, trigger],
  )

  const push = React.useCallback(
    (next: string) => {
      if (!controlled) setInternal(next)
      onChange?.(next, mentionedIds(next))
    },
    [controlled, mentionedIds, onChange],
  )

  /** Find an open trigger immediately behind the caret, if there is one. */
  const scan = React.useCallback(
    (body: string, caret: number) => {
      const upto = body.slice(0, caret)
      const at = upto.lastIndexOf(trigger)
      if (at === -1) return null
      const before = at === 0 ? "" : upto[at - 1]
      // A trigger only counts at a word boundary, so an email address does
      // not open the menu.
      if (before && !/\s|[(\[{]/.test(before)) return null
      const term = upto.slice(at + trigger.length)
      // Whitespace ends the mention; so does an unreasonably long run.
      if (/\s/.test(term) || term.length > 24) return null
      return { at, term }
    },
    [trigger],
  )

  const refresh = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    const found = scan(el.value, el.selectionStart ?? 0)
    setQuery(found)
    setActive(0)
    if (found) {
      const p = caretPoint(el, found.at)
      setPos({ top: p.top + p.line + 4, left: p.left })
    }
  }, [scan])

  function insert(person: MentionPerson) {
    const el = ref.current
    if (!el || !query) return
    const caret = el.selectionStart ?? 0
    const next = `${text.slice(0, query.at)}${trigger}${person.handle} ${text.slice(caret)}`
    const cursor = query.at + trigger.length + person.handle.length + 1
    push(next)
    setQuery(null)
    // The value lands on the next render, so the caret has to be restored
    // after it, or it jumps to the end of the text.
    window.requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(cursor, cursor)
    })
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!open) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => (i + 1) % matches.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => (i - 1 + matches.length) % matches.length)
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault()
      insert(matches[active])
    } else if (e.key === "Escape") {
      e.preventDefault()
      setQuery(null)
    }
  }

  const listId = `${fieldId}-mentions`

  return (
    <div className={["rg-mt", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div className="rg-mt__wrap">
        <textarea
          ref={ref}
          id={fieldId}
          className="rg-mt__field"
          rows={rows}
          value={text}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          aria-label={ariaLabel ?? "Message"}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          role="combobox"
          onChange={(e) => {
            push(e.target.value)
            // Deferred: selectionStart is only correct once the value has
            // been applied to the element.
            window.requestAnimationFrame(refresh)
          }}
          onKeyDown={onKeyDown}
          onClick={refresh}
          onBlur={() => window.setTimeout(() => setQuery(null), 120)}
        />

        <AnimatePresence>
          {open ? (
            <motion.ul
              id={listId}
              className="rg-mt__menu"
              role="listbox"
              style={{ top: pos.top, left: pos.left }}
              initial={reduce ? false : { opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.13, ease: [0.22, 1, 0.36, 1] }}
            >
              {matches.map((p, i) => (
                <li
                  key={p.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className="rg-mt__opt"
                  data-active={i === active ? "" : undefined}
                  onMouseEnter={() => setActive(i)}
                  // mousedown, not click: the textarea's blur would close
                  // the menu before a click ever landed.
                  onMouseDown={(e) => {
                    e.preventDefault()
                    insert(p)
                  }}
                >
                  <span className="rg-mt__avatar" aria-hidden="true">
                    {p.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="rg-mt__who">
                    <span className="rg-mt__name">{p.name}</span>
                    <span className="rg-mt__handle">
                      {trigger}
                      {p.handle}
                      {p.meta ? ` · ${p.meta}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </div>

      <p className="rg-mt__foot">
        {maxLength ? (
          <span className="rg-mt__count" data-near={maxLength - text.length <= 20 ? "" : undefined}>
            {text.length} / {maxLength}
          </span>
        ) : (
          <span />
        )}
        <span className="rg-mt__tip">
          {open ? "↑↓ to choose · Enter to insert" : `Type ${trigger} to mention someone`}
        </span>
      </p>

      {name ? <input type="hidden" name={name} value={text} /> : null}
    </div>
  )
}

export default MentionTextarea
