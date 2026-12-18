"use client"

import * as React from "react"
import "./floating-toolbar-editor.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ToolbarAction = "bold" | "italic" | "code" | "strike" | "h2" | "quote" | "link"

export interface ToolbarItem {
  id: ToolbarAction
  label: string
  /** Short glyph shown on the button. */
  glyph: string
  /** Characters wrapped around the selection. */
  wrap?: [string, string]
  /** Characters placed at the start of the line instead. */
  prefix?: string
}

const DEFAULT_ITEMS: ToolbarItem[] = [
  { id: "bold", label: "Bold", glyph: "B", wrap: ["**", "**"] },
  { id: "italic", label: "Italic", glyph: "I", wrap: ["_", "_"] },
  { id: "code", label: "Code", glyph: "<>", wrap: ["`", "`"] },
  { id: "strike", label: "Strikethrough", glyph: "S", wrap: ["~~", "~~"] },
  { id: "h2", label: "Heading", glyph: "H2", prefix: "## " },
  { id: "quote", label: "Quote", glyph: "\u201C", prefix: "> " },
  { id: "link", label: "Link", glyph: "\u2197", wrap: ["[", "](url)"] },
]

export interface FloatingToolbarEditorProps {
  /** Markdown source. Omit onChange to keep it inside the component. */
  value?: string
  onChange?: (next: string) => void
  items?: ToolbarItem[]
  placeholder?: string
  /** Rows of visible text. Defaults to 10. */
  rows?: number
  className?: string
}

export function FloatingToolbarEditor({
  value,
  onChange,
  items = DEFAULT_ITEMS,
  placeholder = "Select some text to format it…",
  rows = 10,
  className = "",
}: FloatingToolbarEditorProps) {
  const reduced = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState(value ?? "")
  const text = onChange ? (value ?? "") : inner
  const setText = (next: string) => (onChange ? onChange(next) : setInner(next))

  const taRef = React.useRef<HTMLTextAreaElement | null>(null)
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const mirrorRef = React.useRef<HTMLDivElement | null>(null)

  const [sel, setSel] = React.useState<{ start: number; end: number } | null>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null)

  /**
   * A textarea exposes no rect for its selection, so the text is mirrored into
   * a hidden div with identical metrics and the caret span is measured there.
   */
  const locate = React.useCallback((start: number, end: number) => {
    const ta = taRef.current
    const mirror = mirrorRef.current
    const wrap = wrapRef.current
    if (!ta || !mirror || !wrap) return null

    mirror.textContent = ta.value.slice(0, start)
    const marker = document.createElement("span")
    marker.textContent = ta.value.slice(start, end) || "."
    mirror.appendChild(marker)

    const mRect = marker.getBoundingClientRect()
    const wRect = wrap.getBoundingClientRect()
    return {
      x: mRect.left - wRect.left + mRect.width / 2,
      y: mRect.top - wRect.top - ta.scrollTop,
    }
  }, [])

  const readSelection = React.useCallback(() => {
    const ta = taRef.current
    if (!ta) return
    const start = ta.selectionStart ?? 0
    const end = ta.selectionEnd ?? 0
    if (end <= start) {
      setSel(null)
      setPos(null)
      return
    }
    setSel({ start, end })
    setPos(locate(start, end))
  }, [locate])

  const apply = (item: ToolbarItem) => {
    const ta = taRef.current
    if (!ta || !sel) return
    const { start, end } = sel
    const before = text.slice(0, start)
    const chosen = text.slice(start, end)
    const after = text.slice(end)

    let next: string
    let caret: number

    if (item.prefix) {
      const lineStart = before.lastIndexOf("\n") + 1
      const head = text.slice(0, lineStart)
      const rest = text.slice(lineStart)
      next = rest.startsWith(item.prefix)
        ? head + rest.slice(item.prefix.length)
        : head + item.prefix + rest
      caret = end + (rest.startsWith(item.prefix) ? -item.prefix.length : item.prefix.length)
    } else if (item.wrap) {
      const [open, close] = item.wrap
      const already = before.endsWith(open) && after.startsWith(close)
      if (already) {
        next = before.slice(0, -open.length) + chosen + after.slice(close.length)
        caret = end - open.length
      } else {
        next = `${before}${open}${chosen}${close}${after}`
        caret = end + open.length + close.length
      }
    } else {
      return
    }

    setText(next)
    setSel(null)
    setPos(null)
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(caret, caret)
    })
  }

  const open = Boolean(sel && pos)

  return (
    <div className={`rg-fte ${className}`.trim()}>
      <div className="rg-fte__wrap" ref={wrapRef}>
        <textarea
          ref={taRef}
          className="rg-fte__input"
          rows={rows}
          value={text}
          placeholder={placeholder}
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
          onSelect={readSelection}
          onKeyUp={readSelection}
          onMouseUp={readSelection}
          onBlur={() => {
            // let a toolbar click land before the bar disappears
            window.setTimeout(() => {
              setSel(null)
              setPos(null)
            }, 140)
          }}
          aria-label="Markdown editor"
        />

        {/* hidden metric twin — never shown, only measured */}
        <div className="rg-fte__mirror" ref={mirrorRef} aria-hidden />

        <AnimatePresence initial={false}>
          {open && pos && (
            <motion.div
              className="rg-fte__bar"
              style={{ left: pos.x, top: pos.y }}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 520, damping: 34, mass: 0.6 }}
              onMouseDown={(e) => e.preventDefault()}
            >
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="rg-fte__act"
                  data-action={item.id}
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => apply(item)}
                >
                  {item.glyph}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="rg-fte__foot">
        <span className="rg-fte__count">{text.length} chars</span>
        <span className="rg-fte__hint">
          {sel ? `${sel.end - sel.start} selected` : "select text for the toolbar"}
        </span>
      </div>
    </div>
  )
}

export default FloatingToolbarEditor
