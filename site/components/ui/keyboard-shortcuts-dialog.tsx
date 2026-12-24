"use client"

import * as React from "react"
import { useKeyboardShortcut, isApplePlatform } from "@/hooks/use-keyboard-shortcut"
import "./keyboard-shortcuts-dialog.css"

export interface Shortcut {
  /** Written the way the hook takes them: "mod+k", "shift+?", "Escape". */
  keys: string
  label: string
}

export interface ShortcutGroup {
  title: string
  items: Shortcut[]
}

export interface KeyboardShortcutsDialogProps {
  groups?: ShortcutGroup[]
  /** The combo that opens this. Default "?". */
  openWith?: string
  title?: string
  className?: string
}

const GROUPS: ShortcutGroup[] = [
  {
    title: "General",
    items: [
      { keys: "mod+k", label: "Open the command palette" },
      { keys: "/", label: "Focus search" },
      { keys: "?", label: "Show this dialog" },
      { keys: "Escape", label: "Close whatever is open" },
    ],
  },
  {
    title: "Navigation",
    items: [
      { keys: "g h", label: "Go home" },
      { keys: "g c", label: "Go to components" },
      { keys: "mod+ArrowUp", label: "Jump to the top" },
    ],
  },
  {
    title: "Editing",
    items: [
      { keys: "mod+s", label: "Save" },
      { keys: "mod+shift+z", label: "Redo" },
      { keys: "mod+Enter", label: "Submit" },
    ],
  },
]

const NAMES: Record<string, string> = {
  arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→",
  enter: "↵", escape: "Esc", backspace: "⌫", delete: "Del",
  space: "Space", tab: "Tab",
}

/** "mod+shift+k" -> ["⌘", "⇧", "K"] on Apple, ["Ctrl", "Shift", "K"] elsewhere. */
function renderKeys(combo: string, apple: boolean): string[] {
  return combo.split(" ").flatMap((chunk, i, all) =>
    chunk
      .split("+")
      .map((raw) => {
        const k = raw.trim().toLowerCase()
        if (k === "mod") return apple ? "⌘" : "Ctrl"
        if (k === "shift") return apple ? "⇧" : "Shift"
        if (k === "alt" || k === "option") return apple ? "⌥" : "Alt"
        if (k === "ctrl" || k === "control") return apple ? "⌃" : "Ctrl"
        if (k === "meta" || k === "cmd") return apple ? "⌘" : "Win"
        return NAMES[k] ?? (raw.length === 1 ? raw.toUpperCase() : raw)
      })
      /* A space in the combo means a sequence - "g h" is g THEN h - so it
         gets a "then" between the chunks rather than a plus. */
      .concat(i < all.length - 1 ? ["then"] : []),
  )
}

export function KeyboardShortcutsDialog({
  groups = GROUPS,
  openWith = "?",
  title = "Keyboard shortcuts",
  className,
}: KeyboardShortcutsDialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const [open, setOpen] = React.useState(false)

  /* Platform is a client fact. The server renders the Windows spelling and
     this corrects it before paint - the dialog is closed at that point, so
     nothing is ever seen changing, and hydration still matches. */
  const [apple, setApple] = React.useState(false)
  React.useLayoutEffect(() => setApple(isApplePlatform()), [])

  const show = React.useCallback(() => {
    const d = ref.current
    if (!d || d.open) return
    /* showModal, not an open attribute or a div. This is what gets the
       focus trap, Escape, the inert background and top-layer stacking -
       four things a div-based modal has to reimplement, and the focus
       trap is the one almost everybody gets wrong. */
    d.showModal()
    setOpen(true)
  }, [])

  const hide = React.useCallback(() => {
    ref.current?.close()
  }, [])

  useKeyboardShortcut(openWith, show)

  return (
    <div className={["rg-ksd", className].filter(Boolean).join(" ")}>
      <button type="button" className="rg-ksd__trigger" onClick={show}>
        Keyboard shortcuts
        <kbd>{openWith === "?" ? "?" : openWith}</kbd>
      </button>

      <dialog
        ref={ref}
        className="rg-ksd__dialog"
        aria-labelledby="rg-ksd-title"
        /* close fires for Escape and for close() alike, so state stays in
           step however it was dismissed. */
        onClose={() => setOpen(false)}
        /* A backdrop click lands on the dialog element itself, never on
           its contents - that is how you tell the two apart without
           wrapping everything in another div. */
        onClick={(e) => {
          if (e.target === ref.current) hide()
        }}
      >
        <div className="rg-ksd__inner">
          <header>
            <h2 id="rg-ksd-title">{title}</h2>
            <button type="button" onClick={hide} aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          <div className="rg-ksd__groups">
            {groups.map((g) => (
              <section key={g.title}>
                <h3>{g.title}</h3>
                <dl>
                  {g.items.map((s) => (
                    <React.Fragment key={s.keys + s.label}>
                      <dt>{s.label}</dt>
                      <dd>
                        {renderKeys(s.keys, apple).map((k, i) =>
                          k === "then" ? (
                            <span key={i} className="rg-ksd__then">then</span>
                          ) : (
                            <kbd key={i}>{k}</kbd>
                          ),
                        )}
                      </dd>
                    </React.Fragment>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </dialog>

      <p className="rg-sr" aria-live="polite">
        {open ? "Keyboard shortcuts dialog opened" : ""}
      </p>
    </div>
  )
}
